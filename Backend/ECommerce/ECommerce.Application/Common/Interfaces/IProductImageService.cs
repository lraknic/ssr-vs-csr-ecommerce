using ECommerce.Application.DTOs.Product;

namespace ECommerce.Application.Common.Interfaces
{
    public interface IProductImageService
    {
        Task<IEnumerable<ProductImageDto>> GetProductImagesAsync(int productId);
        Task<ProductImageDto?> GetProductImageByIdAsync(int imageId);
        Task<ProductImageDto> AddProductImageAsync(int productId, string imageUrl, CreateProductImageDto createDto);
        Task<ProductImageDto?> UpdateProductImageAsync(int imageId, UpdateProductImageDto updateDto);
        Task<bool> DeleteProductImageAsync(int imageId);
        Task<bool> ReorderImagesAsync(int productId, Dictionary<int, int> imageOrderMap);
    }
}
