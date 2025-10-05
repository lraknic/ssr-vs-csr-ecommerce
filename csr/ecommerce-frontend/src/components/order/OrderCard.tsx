import { Link } from 'react-router-dom';
import { 
  Package, Calendar, ReceiptText
} from 'lucide-react';
import { Order } from '../../types/order';
import { ORDER_STATUS } from '../../utils/constants';
import { formatPrice, formatDateTime, getStatusIcon, getStatusText, getStatusColor } from '../../utils/helpers';
import CancelOrderButton from './CancelOrderButton.tsx';

interface OrderCardProps {
  order: Order;
  onOrderCancelled?: () => void;
}

const OrderCard = ({ order, onOrderCancelled }: OrderCardProps) => {
  const canCancelOrder = order.orderStatus === ORDER_STATUS.PENDING;

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition-shadow">
      <div className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center space-x-3">
            {getStatusIcon(order.orderStatus)}
            <div>
              <h3 className="font-semibold text-gray-900">
                Narudžba #{order.id}
              </h3>
              <p className="text-sm text-gray-600 flex items-center space-x-1">
                <Calendar className="h-3 w-3" />
                <span>{formatDateTime(order.orderDate)}</span>
              </p>
            </div>
          </div>
          
          <div className="text-right">
            <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.orderStatus)}`}>
              {getStatusText(order.orderStatus)}
            </span>
          </div>
        </div>

        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-2">
              <Package className="h-4 w-4 text-gray-400" />
              <span className="text-sm text-gray-600">
                {order.items.length} {order.items.length === 1 ? 'proizvod' : 'proizvoda'}
              </span>
            </div>
          </div>

          <div className="font-bold text-lg text-blue-600">
            {formatPrice(order.totalAmount)}
          </div>
        </div>

        <div className="flex justify-between items-center pt-4 border-t border-gray-100">
          <Link
            to={`/narudzbe/${order.id}`}
            className="flex items-center space-x-2 text-blue-600 hover:text-blue-800 transition-colors"
          >
            <ReceiptText className="h-4 w-4" />
            <span>Detalji narudžbe</span>
          </Link>

          {canCancelOrder && (
            <CancelOrderButton orderId={order.id} onOrderCancelled={onOrderCancelled} />
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderCard;