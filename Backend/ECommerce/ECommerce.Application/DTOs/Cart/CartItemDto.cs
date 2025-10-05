using ECommerce.Application.DTOs.Product;

namespace ECommerce.Application.DTOs.Cart
{
    public class CartItemDto
    {
        public int Id { get; set; }
        public ProductDto Product { get; set; }
        public int Quantity { get; set; }
        public decimal TotalPrice { get; set; }
    }
}
