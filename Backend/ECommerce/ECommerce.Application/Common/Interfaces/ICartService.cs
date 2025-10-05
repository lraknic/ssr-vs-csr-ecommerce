using ECommerce.Application.DTOs.Cart;
using ECommerce.Domain.Entities;

namespace ECommerce.Application.Common.Interfaces
{
    public interface ICartService
    {
        Task<CartDto?> GetCartByUserIdAsync(int userId);
        Task<CartDto> AddItemToCartAsync(int userId, AddToCartDto addToCartDto);
        Task<CartDto?> UpdateCartItemAsync(int userId, int productId, int quantity);
        Task<bool> RemoveItemFromCartAsync(int userId, int productId);
        Task<bool> ClearCartAsync(int userId);
        Task<decimal> GetCartTotalAsync(int userId);
        Task SynchronizeCartStockAsync(IEnumerable<Product> products);
    }
}
