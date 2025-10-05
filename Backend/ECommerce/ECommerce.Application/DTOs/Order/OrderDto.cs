using ECommerce.Domain.Enums;

namespace ECommerce.Application.DTOs.Order
{
    public class OrderDto
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public string UserName { get; set; } = string.Empty;
        public int DeliveryAddressId { get; set; }
        public DeliveryAddressDto DeliveryAddress { get; set; } = null!;
        public decimal TotalAmount { get; set; }
        public OrderStatus OrderStatus { get; set; }
        public string PaymentMethod { get; set; } = string.Empty;
        public DateTime OrderDate { get; set; }
        public string? Notes { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
        public IEnumerable<OrderItemDto> Items { get; set; } = new List<OrderItemDto>();
    }
}
