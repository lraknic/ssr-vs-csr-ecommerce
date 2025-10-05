using ECommerce.Domain.Enums;

namespace ECommerce.Application.DTOs.Order
{
    public class OrderStatisticsDto
    {
        public int TotalOrders { get; set; }
        public Dictionary<OrderStatus, int> StatusCounts { get; set; } = new Dictionary<OrderStatus, int>();
    }
}
