import { useState } from 'react';
import { Edit } from 'lucide-react';
import { Order } from '../../types/order';
import { OrderStatus, ORDER_STATUS } from '../../utils/constants';
import { getStatusText, getStatusColor } from '../../utils/helpers';
import { orderService } from '../../services/orderService';

interface OrderStatusEditorProps {
  order: Order;
  onStatusUpdated: () => void;
}

const OrderStatusEditor = ({ order, onStatusUpdated }: OrderStatusEditorProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [newStatus, setNewStatus] = useState<OrderStatus>(order.orderStatus);
  const [isLoading, setIsLoading] = useState(false);

  const handleEdit = () => {
    setIsEditing(true);
    setNewStatus(order.orderStatus);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setNewStatus(order.orderStatus);
  };

  const handleSave = async () => {
    setIsLoading(true);
    try {
      await orderService.updateOrderStatus(order.id, { orderStatus: newStatus });
      setIsEditing(false);
      onStatusUpdated();
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Greška pri ažuriranju statusa narudžbe';
      alert(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  if (isEditing) {
    return (
      <div className="space-y-2">
        <select
          value={newStatus}
          onChange={(e) => setNewStatus(e.target.value as OrderStatus)}
          disabled={isLoading}
          className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
        >
          <option value={ORDER_STATUS.PENDING}>Na čekanju</option>
          <option value={ORDER_STATUS.CONFIRMED}>Potvrđena</option>
          <option value={ORDER_STATUS.SHIPPED}>Poslana</option>
          <option value={ORDER_STATUS.DELIVERED}>Dostavljena</option>
          <option value={ORDER_STATUS.CANCELLED}>Otkazana</option>
          <option value={ORDER_STATUS.REFUNDED}>Povrat</option>
        </select>
        <div className="flex items-center space-x-2">
          <button
            onClick={handleSave}
            disabled={isLoading}
            className="px-2 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700 disabled:opacity-50"
          >
            {isLoading ? 'Spremanje...' : 'Spremi'}
          </button>
          <button
            onClick={handleCancel}
            disabled={isLoading}
            className="px-2 py-1 bg-gray-600 text-white rounded text-xs hover:bg-gray-700 disabled:opacity-50"
          >
            Odustani
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center space-x-2">
      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(order.orderStatus)}`}>
        {getStatusText(order.orderStatus)}
      </span>
      <button
        onClick={handleEdit}
        className="text-blue-600 hover:text-blue-900"
        title="Promijeni status"
      >
        <Edit className="h-4 w-4" />
      </button>
    </div>
  );
};

export default OrderStatusEditor;