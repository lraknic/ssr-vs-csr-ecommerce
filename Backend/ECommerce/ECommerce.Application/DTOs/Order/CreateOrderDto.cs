using System.ComponentModel.DataAnnotations;

namespace ECommerce.Application.DTOs.Order
{
    public class CreateOrderDto
    {
        [Required]
        public int DeliveryAddressId { get; set; }

        [Required]
        [MaxLength(50)]
        public string PaymentMethod { get; set; } = string.Empty;

        public string? Notes { get; set; }
    }
}
