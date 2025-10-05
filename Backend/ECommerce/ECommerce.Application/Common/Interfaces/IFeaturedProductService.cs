using ECommerce.Application.DTOs.Product;

namespace ECommerce.Application.Common.Interfaces
{
    public interface IFeaturedProductService
    {
        Task<IEnumerable<FeaturedProductDto>> GetFeaturedProductsAsync();
        Task<FeaturedProductDto> AddFeaturedProductAsync(CreateFeaturedProductDto createDto);
        Task<bool> RemoveFeaturedProductAsync(int id);
        Task<bool> ReorderFeaturedProductsAsync(Dictionary<int, int> orderMap);
    }
}
