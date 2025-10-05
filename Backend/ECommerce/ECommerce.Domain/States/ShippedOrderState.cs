using ECommerce.Domain.Enums;

namespace ECommerce.Domain.States
{
    public class ShippedOrderState : OrderState
    {
        public override OrderStatus Status => OrderStatus.Shipped;

        public override bool CanTransitionTo(OrderStatus newStatus)
        {
            return newStatus == OrderStatus.Delivered ||
                   newStatus == OrderStatus.Refunded;
        }

        public override bool CanBeCancelledByUser => false;
        public override bool CanBeCancelledByAdmin => false;
        public override bool CanBeModified => false;
        public override bool CanBeRefunded => true;
    }
}