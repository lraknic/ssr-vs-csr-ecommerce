using ECommerce.Application.Common.Interfaces;
using ECommerce.Application.DTOs.Common;
using ECommerce.Application.DTOs.Product;
using ECommerce.Domain.Entities;

namespace ECommerce.Application.Services
{
    public class ProductService : IProductService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly ISlugService _slugService;
        private readonly ICategoryService _categoryService;

        public ProductService(IUnitOfWork unitOfWork, ISlugService slugService, ICategoryService categoryService)
        {
            _unitOfWork = unitOfWork;
            _slugService = slugService;
            _categoryService = categoryService;
        }

        private async Task<IQueryable<Product>> ApplyFiltersAsync(ProductFilterDto filter, bool includeDeleted = false)
        {
            var products = await _unitOfWork.Products.GetAllAsync();
            var query = products.AsQueryable();

            if (!includeDeleted)
            {
                query = query.Where(p => !p.IsDeleted);
            }

            if (filter.CategoryId.HasValue)
            {
                var categoryIds = await GetCategoryIdsIncludingSubcategoriesAsync(filter.CategoryId.Value);
                query = query.Where(p => categoryIds.Contains(p.CategoryId));
            }

            if (filter.MinPrice.HasValue)
            {
                query = query.Where(p => p.Price >= filter.MinPrice.Value);
            }

            if (filter.MaxPrice.HasValue)
            {
                query = query.Where(p => p.Price <= filter.MaxPrice.Value);
            }

            if (!string.IsNullOrWhiteSpace(filter.Brand))
            {
                query = query.Where(p => p.Brand != null && p.Brand.Contains(filter.Brand, StringComparison.OrdinalIgnoreCase));
            }

            if (filter.IsAvailable.HasValue)
            {
                if (filter.IsAvailable.Value)
                {
                    query = query.Where(p => p.IsAvailable && p.StockQuantity > 0);
                }
                else
                {
                    query = query.Where(p => !p.IsAvailable || p.StockQuantity == 0);
                }
            }

            if (filter.isFeatured.HasValue)
            {
                var featuredProducts = await _unitOfWork.FeaturedProducts.GetAllAsync();
                var featuredProductIds = featuredProducts.Select(fp => fp.ProductId).ToList();

                if (filter.isFeatured.Value)
                {
                    query = query.Where(p => featuredProductIds.Contains(p.Id));
                }
                else
                {
                    query = query.Where(p => !featuredProductIds.Contains(p.Id));
                }
            }

            if (!string.IsNullOrWhiteSpace(filter.SearchTerm))
            {
                query = query.Where(p =>
                    p.Name.Contains(filter.SearchTerm, StringComparison.OrdinalIgnoreCase) ||
                    (p.Description != null && p.Description.Contains(filter.SearchTerm, StringComparison.OrdinalIgnoreCase)) ||
                    (p.Brand != null && p.Brand.Contains(filter.SearchTerm, StringComparison.OrdinalIgnoreCase)));
            }

            return query;
        }

        public async Task<PagedResult<ProductDto>> GetProductsAsync(ProductFilterDto filter)
        {
            var query = await ApplyFiltersAsync(filter);

            query = filter.SortBy switch
            {
                ProductSortBy.Price => filter.SortDirection == SortDirection.Ascending
                    ? query.OrderBy(p => p.Price)
                    : query.OrderByDescending(p => p.Price),
                ProductSortBy.CreatedAt => filter.SortDirection == SortDirection.Ascending
                    ? query.OrderBy(p => p.CreatedAt)
                    : query.OrderByDescending(p => p.CreatedAt),
                ProductSortBy.StockQuantity => filter.SortDirection == SortDirection.Ascending
                    ? query.OrderBy(p => p.StockQuantity)
                    : query.OrderByDescending(p => p.StockQuantity),
                _ => filter.SortDirection == SortDirection.Ascending
                    ? query.OrderBy(p => p.Name)
                    : query.OrderByDescending(p => p.Name)
            };

            var totalCount = query.Count();

            var pagedProducts = query
                .Skip((filter.Page - 1) * filter.PageSize)
                .Take(filter.PageSize)
                .ToList();

            var productDtos = new List<ProductDto>();
            foreach (var product in pagedProducts)
            {
                productDtos.Add(await MapToDtoAsync(product, includeImages: false));
            }

            return new PagedResult<ProductDto>
            {
                Items = productDtos,
                TotalCount = totalCount,
                Page = filter.Page,
                PageSize = filter.PageSize
            };
        }

        private async Task<List<int>> GetCategoryIdsIncludingSubcategoriesAsync(int categoryId)
        {
            var categoryIds = new List<int> { categoryId };

            var subcategories = await _categoryService.GetSubCategoriesAsync(categoryId);

            foreach (var subcategory in subcategories)
            {
                var nestedCategoryIds = await GetCategoryIdsIncludingSubcategoriesAsync(subcategory.Id);
                categoryIds.AddRange(nestedCategoryIds.Where(id => !categoryIds.Contains(id)));
            }

            return categoryIds;
        }

        public async Task<ProductDto?> GetProductByIdAsync(int id, bool includeImages = true)
        {
            var product = await _unitOfWork.Products.GetByIdAsync(id);

            if (product == null || product.IsDeleted)
                return null;

            return await MapToDtoAsync(product, includeImages);
        }

        public async Task<ProductDto?> GetProductBySlugAsync(string slug)
        {
            var product = await _unitOfWork.Products.FirstOrDefaultAsync(p => p.Slug == slug && !p.IsDeleted);

            if (product == null) return null;

            return await MapToDtoAsync(product, includeImages: true);
        }

        public async Task<ProductDto> CreateProductAsync(CreateProductDto createProductDto)
        {
            var product = new Product
            {
                CategoryId = createProductDto.CategoryId,
                Name = createProductDto.Name,
                Description = createProductDto.Description,
                Price = createProductDto.Price,
                Brand = createProductDto.Brand,
                Specifications = createProductDto.Specifications,
                StockQuantity = createProductDto.StockQuantity,
                IsAvailable = createProductDto.IsAvailable
            };

            var baseSlug = _slugService.GenerateSlug(createProductDto.Name);

            product.Slug = await _slugService.EnsureUniqueSlugAsync<Product>(baseSlug);

            await _unitOfWork.Products.AddAsync(product);
            await _unitOfWork.SaveChangesAsync();

            return await MapToDtoAsync(product, includeImages: true);
        }

        public async Task<ProductDto?> UpdateProductAsync(int id, UpdateProductDto updateProductDto)
        {
            var product = await _unitOfWork.Products.GetByIdAsync(id);
            if (product == null || product.IsDeleted) return null;

            var oldName = product.Name;
            var oldStockQuantity = product.StockQuantity;

            product.CategoryId = updateProductDto.CategoryId;
            product.Name = updateProductDto.Name;
            product.Description = updateProductDto.Description;
            product.Price = updateProductDto.Price;
            product.Brand = updateProductDto.Brand;
            product.Specifications = updateProductDto.Specifications;
            product.StockQuantity = updateProductDto.StockQuantity;
            product.IsAvailable = updateProductDto.IsAvailable;

            if (oldName != updateProductDto.Name)
            {
                var baseSlug = _slugService.GenerateSlug(updateProductDto.Name);

                product.Slug = await _slugService.EnsureUniqueSlugAsync<Product>(baseSlug, id);
            }

            _unitOfWork.Products.Update(product);
            await _unitOfWork.SaveChangesAsync();

            if (oldStockQuantity > updateProductDto.StockQuantity)
            {
                var cartService = new CartService(_unitOfWork, this);
                await cartService.SynchronizeCartStockAsync([product]);
            }

            return await MapToDtoAsync(product, includeImages: true);
        }

        public async Task<bool> DeleteProductAsync(int id)
        {
            var product = await _unitOfWork.Products.GetByIdAsync(id);
            if (product == null || product.IsDeleted) return false;

            product.IsDeleted = true;

            var cartItems = await _unitOfWork.CartItems.FindAsync(ci => ci.ProductId == id);
            if (cartItems.Any())
            {
                _unitOfWork.CartItems.RemoveRange(cartItems);
            }

            var featuredProducts = await _unitOfWork.FeaturedProducts.FindAsync(fp => fp.ProductId == id);
            if (featuredProducts.Any())
            {
                _unitOfWork.FeaturedProducts.RemoveRange(featuredProducts);
            }

            _unitOfWork.Products.Update(product);
            await _unitOfWork.SaveChangesAsync();
            return true;
        }

        public async Task<IEnumerable<string>> GetBrandsAsync(ProductFilterDto filter)
        {
            filter.Brand = null;
            filter.PageSize = int.MaxValue;

            var query = await ApplyFiltersAsync(filter);

            return query
                .Where(p => !string.IsNullOrWhiteSpace(p.Brand))
                .Select(p => p.Brand!)
                .Distinct()
                .OrderBy(b => b)
                .ToList();
        }

        private async Task<ProductDto> MapToDtoAsync(Product product, bool includeImages = false)
        {
            var images = await _unitOfWork.ProductImages.FindAsync(pi => pi.ProductId == product.Id);
            var orderedImages = images.OrderBy(i => i.DisplayOrder).ToList();

            var primaryImageUrl = orderedImages.FirstOrDefault()?.ImageUrl;

            string categoryName = string.Empty;
            string categorySlug = string.Empty;

            if (product.Category != null)
            {
                categoryName = product.Category.Name;
                categorySlug = product.Category.Slug;
            }
            else
            {
                var category = await _unitOfWork.Categories.GetByIdAsync(product.CategoryId);
                if (category != null)
                {
                    categoryName = category.Name;
                    categorySlug = category.Slug;
                }
            }

            var productDto = new ProductDto
            {
                Id = product.Id,
                CategoryId = product.CategoryId,
                CategoryName = categoryName,
                CategorySlug = categorySlug,
                Name = product.Name,
                Slug = product.Slug,
                Description = product.Description,
                Price = product.Price,
                Brand = product.Brand,
                Specifications = product.Specifications,
                StockQuantity = product.StockQuantity,
                IsAvailable = product.IsAvailable,
                CreatedAt = product.CreatedAt,
                UpdatedAt = product.UpdatedAt,
                PrimaryImageUrl = primaryImageUrl
            };

            if (includeImages)
            {
                var imageDtos = orderedImages.Select(img => new ProductImageDto
                {
                    Id = img.Id,
                    ImageUrl = img.ImageUrl,
                    AltText = img.AltText,
                    DisplayOrder = img.DisplayOrder
                });

                productDto.Images = imageDtos;
            }

            return productDto;
        }
    }
}