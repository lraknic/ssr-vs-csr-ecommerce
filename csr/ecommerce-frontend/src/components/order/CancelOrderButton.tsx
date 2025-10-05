import { useState } from 'react';
import { orderService } from '../../services/orderService';

interface CancelOrderButtonProps {
  orderId: number;
  onOrderCancelled?: () => void;
}

const CancelOrderButton = ({ orderId, onOrderCancelled }: CancelOrderButtonProps) => {
  const [isLoading, setIsLoading] = useState(false);

  const handleCancelOrder = async () => {
    if (!window.confirm('Jeste li sigurni da želite otkazati ovu narudžbu?')) {
      return;
    }

    setIsLoading(true);
    try {
      const success = await orderService.cancelOrder(orderId);
      
      if (success) {
        if (onOrderCancelled) {
          onOrderCancelled();
        } else {
          window.location.reload();
        }
      } else {
        alert('Narudžbu nije moguće otkazati');
      }
    } catch (error: any) {
      console.error('Greška pri otkazivanju narudžbe:', error);
      alert('Došlo je do greške pri otkazivanju narudžbe');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      onClick={handleCancelOrder}
      disabled={isLoading}
      className="text-red-600 hover:text-red-800 text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {isLoading ? 'Otkazujem...' : 'Otkaži narudžbu'}
    </button>
  );
};

export default CancelOrderButton;