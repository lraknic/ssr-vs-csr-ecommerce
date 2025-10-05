using System.ComponentModel.DataAnnotations;

namespace ECommerce.Domain.Common
{
    public abstract class BaseEntity
    {
        [Required]
        public DateTime CreatedAt { get; set; }

        [Required]
        public DateTime UpdatedAt { get; set; }
    }

    public abstract class BaseEntity<TKey> : BaseEntity
    {
        [Key]
        public TKey Id { get; set; } = default!;
    }
}
