using ECommerce.Domain.Common;
using ECommerce.Domain.Enums;
using ECommerce.Domain.States;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ECommerce.Domain.Entities
{
    [Table("Order")]
    public class Order : BaseEntity<int>
    {
        [Required]
        [ForeignKey("User")]
        public int UserId { get; set; }

        [Required]
        [ForeignKey("DeliveryAddress")]
        public int DeliveryAddressId { get; set; }

        [Required]
        [Column(TypeName = "decimal(18,2)")]
        public decimal TotalAmount { get; set; }

        [Required]
        public OrderStatus OrderStatus { get; set; }

        [Required]
        [MaxLength(50)]
        public string PaymentMethod { get; set; } = string.Empty;

        [Required]
        public DateTime OrderDate { get; set; }

        [MaxLength(1000)]
        public string? Notes { get; set; }

        public virtual User User { get; set; } = null!;
        public virtual DeliveryAddress DeliveryAddress { get; set; } = null!;
        public virtual ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();

        [NotMapped]
        public OrderState State => OrderStateFactory.CreateState(OrderStatus);

        public bool CanTransitionTo(OrderStatus newStatus)
        {
            return State.CanTransitionTo(newStatus);
        }

        public void TransitionTo(OrderStatus newStatus)
        {
            if (!CanTransitionTo(newStatus))
            {
                throw new InvalidOperationException($"Cannot transition from {OrderStatus} to {newStatus}");
            }
            OrderStatus = newStatus;
        }

        public bool CanBeCancelledByUser()
        {
            return State.CanBeCancelledByUser;
        }

        public bool CanBeCancelledByAdmin()
        {
            return State.CanBeCancelledByAdmin;
        }

        public bool CanBeModified()
        {
            return State.CanBeModified;
        }

        public bool CanBeRefunded()
        {
            return State.CanBeRefunded;
        }
    }
}
