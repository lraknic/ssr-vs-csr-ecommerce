namespace ECommerce.Application.DTOs.Product
{
    public class FeaturedProductDto
    {
        public int Id { get; set; }
        public int ProductId { get; set; }
        public int DisplayOrder { get; set; }
        public ProductDto Product { get; set; } = null!;
    }
}
