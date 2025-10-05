'use client';

import { useState } from 'react';
import { X, ChevronUp, ChevronDown } from 'lucide-react';
import { deleteFeaturedProductAction, reorderFeaturedProductsAction } from '@/lib/featuredProductActions';

interface FeaturedProductButtonsProps {
  featuredProductId: number;
  productName: string;
  index: number;
  totalCount: number;
  featuredProducts: Array<{
    id: number;
    displayOrder: number;
  }>;
}

export default function FeaturedProductButtons({ 
  featuredProductId, 
  productName,
  index,
  totalCount,
  featuredProducts
}: FeaturedProductButtonsProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [isMoving, setIsMoving] = useState(false);

  const handleRemoveFeaturedProduct = async () => {
    setIsDeleting(true);

    if (!window.confirm(`Jeste li sigurni da želite ukloniti "${productName}" iz istaknutih proizvoda?`)) {
      setIsDeleting(false);
      return;
    }

    try {
      await deleteFeaturedProductAction(featuredProductId);
    } catch (error: any) {
      console.error('Greška pri brisanju:', error);
      alert(error.response?.data?.message || 'Greška pri uklanjanju istaknutog proizvoda');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleMoveUp = async () => {
    if (index <= 0) return;

    setIsMoving(true);

    try {
      const currentFeaturedProduct = featuredProducts[index];
      const prevFeaturedProduct = featuredProducts[index - 1];
      
      const orderMap = {
        [currentFeaturedProduct.id]: prevFeaturedProduct.displayOrder,
        [prevFeaturedProduct.id]: currentFeaturedProduct.displayOrder
      };

      await reorderFeaturedProductsAction(orderMap);
    } catch (error: any) {
      console.error('Greška pri pomicanju:', error);
      alert(error.response?.data?.message || 'Greška pri promjeni redoslijeda');
    } finally {
      setIsMoving(false);
    }
  };

  const handleMoveDown = async () => {
    if (index >= totalCount - 1) return;

    setIsMoving(true);

    try {
      const currentFeaturedProduct = featuredProducts[index];
      const nextFeaturedProduct = featuredProducts[index + 1];
      
      const orderMap = {
        [currentFeaturedProduct.id]: nextFeaturedProduct.displayOrder,
        [nextFeaturedProduct.id]: currentFeaturedProduct.displayOrder
      };

      await reorderFeaturedProductsAction(orderMap);
    } catch (error: any) {
      console.error('Greška pri pomicanju:', error);
      alert(error.response?.data?.message || 'Greška pri promjeni redoslijeda');
    } finally {
      setIsMoving(false);
    }
  };

  return (
    <>
      <button
        onClick={handleMoveUp}
        disabled={index === 0 || isMoving}
        className="p-2 text-gray-400 hover:text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
        title="Premjesti gore"
      >
        <ChevronUp className="h-4 w-4" />
      </button>

      <button
        onClick={handleMoveDown}
        disabled={index === totalCount - 1 || isMoving}
        className="p-2 text-gray-400 hover:text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
        title="Premjesti dolje"
      >
        <ChevronDown className="h-4 w-4" />
      </button>

      <button
        onClick={handleRemoveFeaturedProduct}
        className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded transition-colors disabled:opacity-50"
        title="Ukloni iz istaknutih"
        disabled={isDeleting}
      >
        <X className="h-4 w-4" />
      </button>
    </>
  );
}