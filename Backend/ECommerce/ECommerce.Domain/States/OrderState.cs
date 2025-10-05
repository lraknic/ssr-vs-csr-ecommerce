using ECommerce.Domain.Enums;

namespace ECommerce.Domain.States
{
    public abstract class OrderState
    {
        public abstract OrderStatus Status { get; }
        public abstract bool CanTransitionTo(OrderStatus newStatus);
        public abstract bool CanBeCancelledByUser { get; }
        public abstract bool CanBeCancelledByAdmin { get; }
        public abstract bool CanBeModified { get; }
        public abstract bool CanBeRefunded { get; }
    }
}