using ECommerce.Application.Common.Interfaces;
using ECommerce.Application.DTOs.Product;
using ECommerce.Domain.Entities;

namespace ECommerce.Application.Services
{
    public class ProductImageService : IProductImageService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IFileService _fileService;

        public ProductImageService(IUnitOfWork unitOfWork, IFileService fileService)
        {
            _unitOfWork = unitOfWork;
            _fileService = fileService;
        }

        public async Task<IEnumerable<ProductImageDto>> GetProductImagesAsync(int productId)
        {
            var images = await _unitOfWork.ProductImages.FindAsync(pi => pi.ProductId == productId);
            return images.OrderBy(i => i.DisplayOrder).Select(MapToDto);
        }

        public async Task<ProductImageDto?> GetProductImageByIdAsync(int imageId)
        {
            var image = await _unitOfWork.ProductImages.GetByIdAsync(imageId);
            return image == null ? null : MapToDto(image);
        }

        public async Task<ProductImageDto> AddProductImageAsync(int productId, string imageUrl, CreateProductImageDto createDto)
        {
            var product = await _unitOfWork.Products.GetByIdAsync(productId);
            if (product == null)
            {
                throw new InvalidOperationException("Product not found");
            }

            var existingImages = await _unitOfWork.ProductImages.FindAsync(pi => pi.ProductId == productId);
            var displayOrder = await GetValidDisplayOrder(productId, createDto.DisplayOrder);

            var productImage = new ProductImage
            {
                ProductId = productId,
                ImageUrl = imageUrl,
                AltText = createDto.AltText,
                DisplayOrder = displayOrder
            };

            await _unitOfWork.ProductImages.AddAsync(productImage);
            await _unitOfWork.SaveChangesAsync();

            return MapToDto(productImage);
        }

        public async Task<ProductImageDto?> UpdateProductImageAsync(int imageId, UpdateProductImageDto updateDto)
        {
            var image = await _unitOfWork.ProductImages.GetByIdAsync(imageId);
            if (image == null) return null;

            var displayOrder = await GetValidDisplayOrder(image.ProductId, updateDto.DisplayOrder, imageId);

            image.AltText = updateDto.AltText;
            image.DisplayOrder = displayOrder;

            _unitOfWork.ProductImages.Update(image);
            await _unitOfWork.SaveChangesAsync();

            return MapToDto(image);
        }

        public async Task<bool> DeleteProductImageAsync(int imageId)
        {
            var image = await _unitOfWork.ProductImages.GetByIdAsync(imageId);
            if (image == null) return false;

            var fileName = ExtractFileNameFromUrl(image.ImageUrl);

            if (!string.IsNullOrEmpty(fileName))
            {
                await _fileService.DeleteFileAsync(fileName);
            }

            _unitOfWork.ProductImages.Remove(image);
            await _unitOfWork.SaveChangesAsync();

            return true;
        }

        public async Task<bool> ReorderImagesAsync(int productId, Dictionary<int, int> imageOrderMap)
        {
            var images = await _unitOfWork.ProductImages.FindAsync(pi => pi.ProductId == productId);
            var imageList = images.ToList();

            var tempOrderOffset = 100;

            foreach (var image in imageList)
            {
                if (imageOrderMap.TryGetValue(image.Id, out int newOrder))
                {
                    image.DisplayOrder = tempOrderOffset + newOrder;
                    _unitOfWork.ProductImages.Update(image);
                }
            }

            await _unitOfWork.SaveChangesAsync();

            foreach (var image in imageList)
            {
                if (imageOrderMap.TryGetValue(image.Id, out int newOrder))
                {
                    image.DisplayOrder = newOrder;
                    _unitOfWork.ProductImages.Update(image);
                }
            }

            await _unitOfWork.SaveChangesAsync();
            return true;
        }

        private async Task<int> GetValidDisplayOrder(int productId, int requestedOrder, int? excludeImageId = null)
        {
            var existingImages = await _unitOfWork.ProductImages.FindAsync(pi =>
                pi.ProductId == productId &&
                (excludeImageId == null || pi.Id != excludeImageId));

            var existingOrders = existingImages.Select(i => i.DisplayOrder).ToHashSet();

            if (!existingOrders.Contains(requestedOrder))
            {
                return requestedOrder;
            }

            var maxOrder = existingOrders.Any() ? existingOrders.Max() : 0;
            return maxOrder + 1;
        }

        private string ExtractFileNameFromUrl(string imageUrl)
        {
            if (string.IsNullOrEmpty(imageUrl))
                return string.Empty;

            try
            {
                var fileName = Path.GetFileName(imageUrl);
                return fileName;
            }
            catch
            {
                return string.Empty;
            }
        }

        private static ProductImageDto MapToDto(ProductImage image)
        {
            return new ProductImageDto
            {
                Id = image.Id,
                ImageUrl = image.ImageUrl,
                AltText = image.AltText,
                DisplayOrder = image.DisplayOrder
            };
        }
    }
}