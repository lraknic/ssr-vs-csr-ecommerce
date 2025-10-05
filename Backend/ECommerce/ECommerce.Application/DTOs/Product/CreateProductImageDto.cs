using System.ComponentModel.DataAnnotations;

namespace ECommerce.Application.DTOs.Product
{
    public class CreateProductImageDto
    {
        [MaxLength(255)]
        public string? AltText { get; set; }

        [Required]
        [Range(1, int.MaxValue)]
        public int DisplayOrder { get; set; }
    }
}
