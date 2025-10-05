'use client';

import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { deleteCategoryAction } from '@/lib/categoryActions';

interface DeleteCategoryButtonProps {
  categoryId: number;
  categoryName: string;
  hasSubCategories: boolean;
  hasProducts: boolean;
}

export default function DeleteCategoryButton({ 
  categoryId, 
  categoryName, 
  hasSubCategories,
  hasProducts
}: DeleteCategoryButtonProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (hasSubCategories || hasProducts) {
      return;
    }

    if (!window.confirm(`Jeste li sigurni da želite obrisati kategoriju "${categoryName}"?`)) {
      return;
    }

    setIsDeleting(true);
    
    try {
      await deleteCategoryAction(categoryId);
    } catch (error: any) {
      alert(error.message || 'Greška pri brisanju kategorije');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <button
      onClick={handleDelete}
      disabled={isDeleting}
      className={`transition-colors ${
        hasSubCategories || hasProducts
          ? 'text-gray-400 cursor-not-allowed' 
          : 'text-red-600 hover:text-red-900'
      }`}
      title={
        hasSubCategories 
          ? 'Ne možete obrisati kategoriju koja ima potkategorije' 
          : hasProducts
            ? 'Ne možete obrisati kategoriju koja ima proizvode'
            : 'Obriši kategoriju'
      }
    >
      <Trash2 className="h-4 w-4" />
    </button>
  );
}