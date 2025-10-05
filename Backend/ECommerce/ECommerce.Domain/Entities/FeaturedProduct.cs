using ECommerce.Domain.Common;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ECommerce.Domain.Entities
{
    [Table("FeaturedProduct")]
    public class FeaturedProduct : BaseEntity<int>
    {
        [Required]
        [ForeignKey("Product")]
        public int ProductId { get; set; }

        [Required]
        public int DisplayOrder { get; set; }

        public virtual Product Product { get; set; } = null!;
    }
}
