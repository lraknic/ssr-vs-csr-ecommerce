using ECommerce.Domain.Enums;

namespace ECommerce.Domain.States
{
    public class RefundedOrderState : OrderState
    {
        public override OrderStatus Status => OrderStatus.Refunded;

        public override bool CanTransitionTo(OrderStatus newStatus)
        {
            return false;
        }

        public override bool CanBeCancelledByUser => false;
        public override bool CanBeCancelledByAdmin => false;
        public override bool CanBeModified => false;
        public override bool CanBeRefunded => false;
    }
}