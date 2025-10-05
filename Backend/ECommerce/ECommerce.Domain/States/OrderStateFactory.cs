using ECommerce.Domain.Enums;

namespace ECommerce.Domain.States
{
    public static class OrderStateFactory
    {
        public static OrderState CreateState(OrderStatus status)
        {
            return status switch
            {
                OrderStatus.Pending => new PendingOrderState(),
                OrderStatus.Confirmed => new ConfirmedOrderState(),
                OrderStatus.Shipped => new ShippedOrderState(),
                OrderStatus.Delivered => new DeliveredOrderState(),
                OrderStatus.Cancelled => new CancelledOrderState(),
                OrderStatus.Refunded => new RefundedOrderState(),
                _ => throw new ArgumentException($"Unknown order status: {status}")
            };
        }
    }
}