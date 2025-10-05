using ECommerce.Domain.Enums;

namespace ECommerce.Domain.States
{
    public class PendingOrderState : OrderState
    {
        public override OrderStatus Status => OrderStatus.Pending;

        public override bool CanTransitionTo(OrderStatus newStatus)
        {
            return newStatus == OrderStatus.Confirmed ||
                   newStatus == OrderStatus.Cancelled;
        }

        public override bool CanBeCancelledByUser => true;
        public override bool CanBeCancelledByAdmin => true;
        public override bool CanBeModified => true;
        public override bool CanBeRefunded => false;
    }
}