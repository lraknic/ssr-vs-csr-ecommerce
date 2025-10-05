import { 
  Package, Clock, CheckCircle, Truck, Home, XCircle, RefreshCw
} from 'lucide-react';
import { ORDER_STATUS } from '@/utils/constants';

export const formatPrice = (price: number): string => {
  return price.toLocaleString('de-DE', { 
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }) + ' €';
};

export const formatDate = (dateString: string | Date): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('hr-HR');
};

export const formatTime = (dateString: string | Date): string => {
  const date = new Date(dateString);
  return date.toLocaleTimeString('hr-HR', {
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const formatDateTime = (dateString: string | Date): string => {
  return `${formatDate(dateString)} ${formatTime(dateString)}`;
};

export const getStatusIcon = (status: string) => {
  switch (status) {
    case ORDER_STATUS.PENDING:
      return <Clock className="h-5 w-5 text-yellow-600" />;
    case ORDER_STATUS.CONFIRMED:
      return <CheckCircle className="h-5 w-5 text-blue-600" />;
    case ORDER_STATUS.SHIPPED:
      return <Truck className="h-5 w-5 text-purple-600" />;
    case ORDER_STATUS.DELIVERED:
      return <Home className="h-5 w-5 text-green-600" />;
    case ORDER_STATUS.CANCELLED:
      return <XCircle className="h-5 w-5 text-red-600" />;
    case ORDER_STATUS.REFUNDED:
      return <RefreshCw className="h-5 w-5 text-orange-600" />;
    default:
      return <Package className="h-5 w-5 text-gray-600" />;
  }
};

export const getStatusText = (status: string) => {
  switch (status) {
    case ORDER_STATUS.PENDING:
      return 'Na čekanju';
    case ORDER_STATUS.CONFIRMED:
      return 'Potvrđena';
    case ORDER_STATUS.SHIPPED:
      return 'Poslana';
    case ORDER_STATUS.DELIVERED:
      return 'Dostavljena';
    case ORDER_STATUS.CANCELLED:
      return 'Otkazana';
    case ORDER_STATUS.REFUNDED:
      return 'Povrat';
    default:
      return status;
  }
};

export const getStatusColor = (status: string) => {
  switch (status) {
    case ORDER_STATUS.PENDING:
      return 'bg-yellow-100 text-yellow-800';
    case ORDER_STATUS.CONFIRMED:
      return 'bg-blue-100 text-blue-800';
    case ORDER_STATUS.SHIPPED:
      return 'bg-purple-100 text-purple-800';
    case ORDER_STATUS.DELIVERED:
      return 'bg-green-100 text-green-800';
    case ORDER_STATUS.CANCELLED:
      return 'bg-red-100 text-red-800';
    case ORDER_STATUS.REFUNDED:
      return 'bg-orange-100 text-orange-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

export const getPaymentMethodText = (method: string) => {
  switch (method) {
    case 'card':
      return 'Kreditna/debitna kartica';
    case 'paypal':
      return 'PayPal';
    case 'cash':
      return 'Plaćanje pouzećem';
    case 'bank':
      return 'Bankovni transfer';
    case 'crypto':
      return 'Kriptovalute';
    default:
      return method;
  }
};