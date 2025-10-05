using System.ComponentModel.DataAnnotations;

namespace ECommerce.Application.DTOs.Product
{
    public class CreateFeaturedProductDto
    {
        [Required]
        public int ProductId { get; set; }

        [Range(1, int.MaxValue)]
        public int? DisplayOrder { get; set; }
    }
}
