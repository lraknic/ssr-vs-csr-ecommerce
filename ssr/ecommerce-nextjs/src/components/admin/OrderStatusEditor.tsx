'use client';

import { useState, useTransition } from 'react';
import { Edit } from 'lucide-react';
import { updateOrderStatusAction } from '@/lib/orderActions';
import { OrderStatus, ORDER_STATUS } from '@/utils/constants';
import { getStatusText, getStatusColor } from '@/utils/helpers';
import { Order } from '@/types/order';

interface OrderStatusEditorProps {
  order: Order;
}

export default function OrderStatusEditor({ order }: OrderStatusEditorProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [newStatus, setNewStatus] = useState<OrderStatus>(order.orderStatus);
  const [isPending, startTransition] = useTransition();

  const handleEdit = () => {
    setIsEditing(true);
    setNewStatus(order.orderStatus);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setNewStatus(order.orderStatus);
  };

  const handleSave = () => {
    startTransition(async () => {
      try {
        const result = await updateOrderStatusAction(order.id, newStatus);
        if (result.success) {
          setIsEditing(false);
        } else {
          alert(result.message);
        }
      } catch (error: any) {
        alert(error || 'Greška pri ažuriranju statusa narudžbe');
      }
    });
  };

  if (isEditing) {
    return (
      <div className="space-y-2">
        <select
          value={newStatus}
          onChange={(e) => setNewStatus(e.target.value as OrderStatus)}
          disabled={isPending}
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
            disabled={isPending}
            className="px-2 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700 disabled:opacity-50"
          >
            {isPending ? 'Spremanje...' : 'Spremi'}
          </button>
          <button
            onClick={handleCancel}
            disabled={isPending}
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
}