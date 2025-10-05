using ECommerce.Domain.Enums;
using System.ComponentModel.DataAnnotations;

namespace ECommerce.Application.DTOs.Order
{
    public class UpdateOrderStatusDto
    {
        [Required]
        public OrderStatus OrderStatus { get; set; }
    }
}
