using ECommerce.Domain.Enums;

namespace ECommerce.Domain.States
{
    public class ConfirmedOrderState : OrderState
    {
        public override OrderStatus Status => OrderStatus.Confirmed;

        public override bool CanTransitionTo(OrderStatus newStatus)
        {
            return newStatus == OrderStatus.Shipped ||
                   newStatus == OrderStatus.Cancelled ||
                   newStatus == OrderStatus.Refunded;
        }

        public override bool CanBeCancelledByUser => false;
        public override bool CanBeCancelledByAdmin => true;
        public override bool CanBeModified => false;
        public override bool CanBeRefunded => true;
    }
}