'use client';

import { useTransition } from 'react';
import { Trash2 } from 'lucide-react';
import { deleteProductAction } from '@/lib/productActions';

interface DeleteProductButtonProps {
  productId: number;
  productName: string;
}

export default function DeleteProductButton({ productId, productName }: DeleteProductButtonProps) {
  const [isPending, startTransition] = useTransition();

  const handleDelete = () => {
    if (!window.confirm(`Jeste li sigurni da želite obrisati proizvod "${productName}"?`)) {
      return;
    }

    startTransition(async () => {
      try {
        await deleteProductAction(productId);
      } catch (error: any) {
        alert(error.message || 'Greška pri brisanju proizvoda');
      }
    });
  };

  return (
    <button
      onClick={handleDelete}
      disabled={isPending}
      className="text-red-600 hover:text-red-900 disabled:opacity-50"
      title="Obriši proizvod"
    >
      <Trash2 className="h-4 w-4" />
    </button>
  );
}