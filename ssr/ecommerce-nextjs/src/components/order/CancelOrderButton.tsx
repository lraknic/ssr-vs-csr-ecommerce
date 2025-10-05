'use client';

import { useState } from 'react';
import { cancelOrderAction } from '@/lib/userActions';

interface CancelOrderButtonProps {
  orderId: number;
}

export default function CancelOrderButton({ orderId }: CancelOrderButtonProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleCancelOrder = async () => {
    if (!confirm('Jeste li sigurni da želite otkazati ovu narudžbu?')) {
      return;
    }

    setIsLoading(true);
    try {
      await cancelOrderAction(orderId);
    } catch (error: any) {
      alert(error.message || 'Došlo je do greške pri otkazivanju narudžbe');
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
}