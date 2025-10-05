'use client';

import { useRouter } from 'next/navigation';
import Image from 'next/image'
import { 
  Package, CreditCard, MapPin, Calendar, User, X
} from 'lucide-react';
import { Order } from '@/types/order';
import { formatPrice, formatDateTime, getStatusIcon, getStatusText, getStatusColor, getPaymentMethodText } from '@/utils/helpers';

interface OrderDetailsProps {
  order: Order;
  showUserInfo?: boolean;
  isModal?: boolean;
}

export default function OrderDetails({ order, showUserInfo = false, isModal = false }: OrderDetailsProps) {
  const router = useRouter();

  const handleClose = () => {
    router.back();
  };

  return (
    <div className="space-y-6">
      {isModal && (
        <div className="flex justify-between items-center mb-8">
          <h3 className="text-lg font-semibold">Detalji narudžbe</h3>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>
      )}

      <div className="flex justify-between items-start">
        <div className="flex items-center space-x-3">
          {getStatusIcon(order.orderStatus)}
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Narudžba #{order.id}
            </h1>
            <p className="text-sm text-gray-600 flex items-center space-x-1">
              <Calendar className="h-3 w-3" />
              <span>{formatDateTime(order.orderDate)}</span>
            </p>
          </div>
        </div>
        
        <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.orderStatus)}`}>
          {getStatusText(order.orderStatus)}
        </span>
      </div>

      {showUserInfo && (
        <div>
          <h3 className="font-semibold text-gray-900 mb-3 flex items-center space-x-2">
            <User className="h-4 w-4" />
            <span>Informacije o korisniku</span>
          </h3>
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="font-medium text-gray-900">{order.userName}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <h3 className="font-semibold text-gray-900 mb-3 flex items-center space-x-2">
            <MapPin className="h-4 w-4" />
            <span>Adresa dostave</span>
          </h3>
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="font-medium text-gray-900">
              {order.deliveryAddress.firstName} {order.deliveryAddress.lastName}
            </p>
            <p className="text-gray-600 mt-1">{order.deliveryAddress.addressLine1}</p>
            {order.deliveryAddress.addressLine2 && (
              <p className="text-gray-600">{order.deliveryAddress.addressLine2}</p>
            )}
            <p className="text-gray-600">
              {order.deliveryAddress.city}, {order.deliveryAddress.postalCode}
            </p>
            <p className="text-gray-600">{order.deliveryAddress.country}</p>
            <p className="text-gray-600">{order.deliveryAddress.phone}</p>
          </div>
        </div>

        <div>
          <h3 className="font-semibold text-gray-900 mb-3 flex items-center space-x-2">
            <CreditCard className="h-4 w-4" />
            <span>Način plaćanja</span>
          </h3>
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-gray-900">{getPaymentMethodText(order.paymentMethod)}</p>
          </div>
        </div>
      </div>

      {order.notes && (
        <div>
          <h3 className="font-semibold text-gray-900 mb-3">Napomene</h3>
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-gray-900">{order.notes}</p>
          </div>
        </div>
      )}

      <div>
        <h3 className="font-semibold text-gray-900 mb-3 flex items-center space-x-2">
          <Package className="h-4 w-4" />
          <span>Proizvodi</span>
        </h3>
        <div className="bg-white border border-gray-200 rounded-lg">
          <div className="divide-y divide-gray-100">
            {order.items.map((item) => (
              <div key={item.id} className="p-4">
                <div className="flex items-center space-x-4">
                  {item.primaryImageUrl ? (
                    <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-white border border-gray-200">
                      <Image
                        src={item.primaryImageUrl}
                        alt={item.productName}
                        width={500}
                        height={300}
                        className="w-full h-full object-contain"
                      />
                    </div>
                  ) : (
                    <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Package className="h-6 w-6 text-gray-400" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900">
                      {item.productName}
                    </p>
                    <p className="text-sm text-gray-600">
                      {item.quantity} x {formatPrice(item.unitPrice)}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="font-bold text-gray-900">
                      {formatPrice(item.totalPrice)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-gray-200 pt-6">
        <div className="flex justify-end">
          <div className="bg-blue-50 p-6 rounded-lg">
            <div className="flex items-center space-x-4">
              <span className="text-lg font-semibold text-gray-900">Ukupno:</span>
              <span className="text-2xl font-bold text-blue-600">
                {formatPrice(order.totalAmount)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}