using ECommerce.Application.DTOs.Common;
using ECommerce.Application.DTOs.Order;

namespace ECommerce.Application.Common.Interfaces
{
    public interface IOrderService
    {
        Task<OrderDto> CreateOrderFromCartAsync(int userId, CreateOrderDto createOrderDto);
        Task<OrderDto?> GetOrderByIdAsync(int orderId, int userId);
        Task<OrderDto?> GetOrderByIdForAdminAsync(int orderId);
        Task<IEnumerable<OrderDto>> GetUserOrdersAsync(int userId);
        Task<PagedResult<OrderDto>> GetOrdersAsync(OrderFilterDto filter);
        Task<OrderStatisticsDto> GetOrderStatisticsAsync(string? searchTerm = null);
        Task<ServiceResult> UpdateOrderStatusAsync(int orderId, UpdateOrderStatusDto updateStatusDto);
        Task<ServiceResult> CancelOrderAsync(int orderId, int userId);
    }
}
