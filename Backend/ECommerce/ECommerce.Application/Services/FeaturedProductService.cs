using ECommerce.Application.Common.Interfaces;
using ECommerce.Application.DTOs.Product;
using ECommerce.Domain.Entities;

namespace ECommerce.Application.Services
{
    public class FeaturedProductService : IFeaturedProductService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IProductService _productService;

        public FeaturedProductService(IUnitOfWork unitOfWork, IProductService productService)
        {
            _unitOfWork = unitOfWork;
            _productService = productService;
        }

        public async Task<IEnumerable<FeaturedProductDto>> GetFeaturedProductsAsync()
        {
            var featuredProducts = await _unitOfWork.FeaturedProducts.GetAllAsync();
            var featuredProductDtos = new List<FeaturedProductDto>();

            foreach (var featuredProduct in featuredProducts.OrderBy(fp => fp.DisplayOrder))
            {
                var productDto = await _productService.GetProductByIdAsync(featuredProduct.ProductId, includeImages: false);
                if (productDto != null)
                {
                    featuredProductDtos.Add(new FeaturedProductDto
                    {
                        Id = featuredProduct.Id,
                        ProductId = featuredProduct.ProductId,
                        DisplayOrder = featuredProduct.DisplayOrder,
                        Product = productDto
                    });
                }
            }

            return featuredProductDtos;
        }

        public async Task<FeaturedProductDto> AddFeaturedProductAsync(CreateFeaturedProductDto createDto)
        {
            var product = await _unitOfWork.Products.GetByIdAsync(createDto.ProductId);
            if (product == null || product.IsDeleted)
            {
                throw new InvalidOperationException("Proizvod nije pronađen");
            }

            var existingFeatured = await _unitOfWork.FeaturedProducts.FirstOrDefaultAsync(fp => fp.ProductId == createDto.ProductId);
            if (existingFeatured != null)
            {
                throw new InvalidOperationException("Proizvod je već istaknut");
            }

            var displayOrderNumber = createDto.DisplayOrder.HasValue ? createDto.DisplayOrder.Value : 1;
            var displayOrder = await GetValidDisplayOrder(displayOrderNumber);

            var featuredProduct = new FeaturedProduct
            {
                ProductId = createDto.ProductId,
                DisplayOrder = displayOrder
            };

            await _unitOfWork.FeaturedProducts.AddAsync(featuredProduct);
            await _unitOfWork.SaveChangesAsync();

            var productDto = await _productService.GetProductByIdAsync(createDto.ProductId, includeImages: false);

            return new FeaturedProductDto
            {
                Id = featuredProduct.Id,
                ProductId = featuredProduct.ProductId,
                DisplayOrder = featuredProduct.DisplayOrder,
                Product = productDto!
            };
        }

        public async Task<bool> RemoveFeaturedProductAsync(int id)
        {
            var featuredProduct = await _unitOfWork.FeaturedProducts.GetByIdAsync(id);
            if (featuredProduct == null) return false;

            _unitOfWork.FeaturedProducts.Remove(featuredProduct);
            await _unitOfWork.SaveChangesAsync();
            return true;
        }

        public async Task<bool> ReorderFeaturedProductsAsync(Dictionary<int, int> orderMap)
        {
            var featuredProducts = await _unitOfWork.FeaturedProducts.GetAllAsync();
            var featuredProductsList = featuredProducts.ToList();

            var tempOrderOffset = 100;

            foreach (var featuredProduct in featuredProductsList)
            {
                if (orderMap.TryGetValue(featuredProduct.Id, out int newOrder))
                {
                    featuredProduct.DisplayOrder = tempOrderOffset + newOrder;
                    _unitOfWork.FeaturedProducts.Update(featuredProduct);
                }
            }

            await _unitOfWork.SaveChangesAsync();

            foreach (var featuredProduct in featuredProductsList)
            {
                if (orderMap.TryGetValue(featuredProduct.Id, out int newOrder))
                {
                    featuredProduct.DisplayOrder = newOrder;
                    _unitOfWork.FeaturedProducts.Update(featuredProduct);
                }
            }

            await _unitOfWork.SaveChangesAsync();
            return true;
        }

        private async Task<int> GetValidDisplayOrder(int requestedOrder, int? excludeFeaturedProductId = null)
        {
            var existingFeaturedProducts = await _unitOfWork.FeaturedProducts.FindAsync(fp =>
                excludeFeaturedProductId == null || fp.Id != excludeFeaturedProductId);

            var existingOrders = existingFeaturedProducts.Select(fp => fp.DisplayOrder).ToHashSet();

            if (!existingOrders.Contains(requestedOrder))
            {
                return requestedOrder;
            }

            var maxOrder = existingOrders.Any() ? existingOrders.Max() : 0;
            return maxOrder + 1;
        }
    }
}