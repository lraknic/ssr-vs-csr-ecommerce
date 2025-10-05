using ECommerce.Application.Common;
using ECommerce.Application.Common.Interfaces;
using ECommerce.Application.DTOs.Category;
using ECommerce.Domain.Entities;

namespace ECommerce.Application.Services
{
    public class CategoryService : ICategoryService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly ISlugService _slugService;

        public CategoryService(IUnitOfWork unitOfWork, ISlugService slugService)
        {
            _unitOfWork = unitOfWork;
            _slugService = slugService;
        }

        public async Task<IEnumerable<CategoryDto>> GetAllCategoriesAsync()
        {
            var allCategories = await _unitOfWork.Categories.FindAsync(c => !c.IsDeleted);
            var topLevelCategories = allCategories.Where(c => c.ParentCategoryId == null);

            var categoryDtos = new List<CategoryDto>();
            foreach (var category in topLevelCategories)
            {
                categoryDtos.Add(await MapToDtoWithSubCategoriesAsync(category, allCategories));
            }

            return categoryDtos;
        }

        public async Task<CategoryDto?> GetCategoryByIdAsync(int id)
        {
            var category = await _unitOfWork.Categories.FirstOrDefaultAsync(c => c.Id == id && !c.IsDeleted);
            if (category == null) return null;

            var subcategories = await _unitOfWork.Categories
                .FindAsync(c => c.ParentCategoryId == category.Id && !c.IsDeleted);

            var categoryDto = MapToDto(category);
            categoryDto.SubCategories = subcategories.Select(MapToDto).ToList();

            return categoryDto;
        }

        public async Task<CategoryDto?> GetCategoryBySlugAsync(string slug)
        {
            var category = await _unitOfWork.Categories
                .FirstOrDefaultAsync(c => c.Slug == slug && !c.IsDeleted);

            if (category == null) return null;

            var subcategories = await _unitOfWork.Categories
                .FindAsync(c => c.ParentCategoryId == category.Id && !c.IsDeleted);

            var categoryDto = MapToDto(category);
            categoryDto.SubCategories = subcategories.Select(MapToDto).ToList();

            return categoryDto;
        }

        public async Task<IEnumerable<CategoryDto>> GetSubCategoriesAsync(int parentCategoryId)
        {
            var subCategories = await _unitOfWork.Categories.FindAsync(c => c.ParentCategoryId == parentCategoryId && !c.IsDeleted);
            return subCategories.Select(MapToDto);
        }

        public async Task<ServiceResult<CategoryDto>> CreateCategoryAsync(CreateCategoryDto createCategoryDto)
        {
            if (createCategoryDto.ParentCategoryId.HasValue)
            {
                var parentCategory = await _unitOfWork.Categories.FirstOrDefaultAsync(c =>
                    c.Id == createCategoryDto.ParentCategoryId.Value && !c.IsDeleted);

                if (parentCategory == null)
                {
                    return ServiceResult<CategoryDto>.Failure("Nadkategorija nije pronađena");
                }
            }

            var category = new Category
            {
                Name = createCategoryDto.Name,
                Description = createCategoryDto.Description,
                ParentCategoryId = createCategoryDto.ParentCategoryId,
                IsDeleted = false
            };

            var baseSlug = _slugService.GenerateSlug(createCategoryDto.Name);
            category.Slug = await _slugService.EnsureUniqueSlugAsync<Category>(baseSlug);

            await _unitOfWork.Categories.AddAsync(category);
            await _unitOfWork.SaveChangesAsync();

            var categoryDto = MapToDto(category);
            return ServiceResult<CategoryDto>.Success(categoryDto, "Kategorija je uspješno kreirana");
        }

        public async Task<CategoryDto?> UpdateCategoryAsync(int id, UpdateCategoryDto updateCategoryDto)
        {
            var category = await _unitOfWork.Categories.FirstOrDefaultAsync(c => c.Id == id && !c.IsDeleted);
            if (category == null) return null;

            var oldName = category.Name;

            category.Name = updateCategoryDto.Name;
            category.Description = updateCategoryDto.Description;
            category.ParentCategoryId = updateCategoryDto.ParentCategoryId;

            if (oldName != updateCategoryDto.Name)
            {
                var baseSlug = _slugService.GenerateSlug(updateCategoryDto.Name);
                category.Slug = await _slugService.EnsureUniqueSlugAsync<Category>(baseSlug, id);
            }

            _unitOfWork.Categories.Update(category);
            await _unitOfWork.SaveChangesAsync();

            return MapToDto(category);
        }

        public async Task<ServiceResult> DeleteCategoryAsync(int id)
        {
            var category = await _unitOfWork.Categories.FirstOrDefaultAsync(c => c.Id == id && !c.IsDeleted);
            if (category == null)
            {
                return ServiceResult.Failure("Kategorija nije pronađena");
            }

            var activeSubcategoryCount = await _unitOfWork.Categories.CountAsync(c =>
                c.ParentCategoryId == id && !c.IsDeleted);

            if (activeSubcategoryCount > 0)
            {
                return ServiceResult.Failure("Ne možete obrisati kategoriju koja ima aktivne potkategorije");
            }

            var activeProductCount = await _unitOfWork.Products.CountAsync(p =>
                p.CategoryId == id && !p.IsDeleted);

            if (activeProductCount > 0)
            {
                return ServiceResult.Failure("Ne možete obrisati kategoriju koja sadrži aktivne proizvode");
            }

            category.IsDeleted = true;
            _unitOfWork.Categories.Update(category);
            await _unitOfWork.SaveChangesAsync();

            return ServiceResult.Success("Kategorija je uspješno obrisana");
        }

        private static CategoryDto MapToDto(Category category)
        {
            return new CategoryDto
            {
                Id = category.Id,
                Name = category.Name,
                Slug = category.Slug,
                Description = category.Description,
                ParentCategoryId = category.ParentCategoryId,
                ParentCategoryName = category.ParentCategory?.Name,
                CreatedAt = category.CreatedAt,
                UpdatedAt = category.UpdatedAt,
                ProductCount = 0,
                SubCategories = category.SubCategories.Where(sc => !sc.IsDeleted).Select(MapToDto)
            };
        }

        private async Task<CategoryDto> MapToDtoWithSubCategoriesAsync(Category category, IEnumerable<Category> allCategories)
        {
            var subCategories = allCategories.Where(c => c.ParentCategoryId == category.Id && !c.IsDeleted);

            var productCount = await _unitOfWork.Products.CountAsync(p => p.CategoryId == category.Id && !p.IsDeleted);

            var subCategoryDtos = new List<CategoryDto>();
            foreach (var subCategory in subCategories)
            {
                subCategoryDtos.Add(await MapToDtoWithSubCategoriesAsync(subCategory, allCategories));
            }

            return new CategoryDto
            {
                Id = category.Id,
                Name = category.Name,
                Slug = category.Slug,
                Description = category.Description,
                ParentCategoryId = category.ParentCategoryId,
                ParentCategoryName = category.ParentCategory?.Name,
                CreatedAt = category.CreatedAt,
                UpdatedAt = category.UpdatedAt,
                ProductCount = productCount,
                SubCategories = subCategoryDtos
            };
        }
    }
}