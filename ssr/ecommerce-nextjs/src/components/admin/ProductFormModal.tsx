'use client';

import { useRouter } from 'next/navigation';
import { useActionState } from 'react';
import { X, Save } from 'lucide-react';
import { createProductAction, updateProductAction, ProductState } from '@/lib/productActions';
import { Product } from '@/types/product';
import { Category } from '@/types/category';

interface ProductFormModalProps {
  mode: 'add' | 'edit';
  product?: Product | null;
  categories: Category[];
  error?: boolean;
}

export default function ProductFormModal({ mode, product, categories, error }: ProductFormModalProps) {
  const router = useRouter();

  const initialState: ProductState = {
    success: false,
    message: '',
  };

  const [state, formAction] = useActionState(
    mode === 'add' ? createProductAction : updateProductAction,
    initialState
  );

  const handleClose = () => {
    router.back();
  };

  const flattenCategories = (cats: Category[], parentPath = ''): Array<{ category: Category; path: string }> => {
    return cats.flatMap(cat => {
      const currentPath = parentPath ? `${parentPath} > ${cat.name}` : cat.name;
      return [
        { category: cat, path: currentPath },
        ...flattenCategories(cat.subCategories || [], currentPath)
      ];
    });
  };

  const allCategories = flattenCategories(categories.filter(cat => !cat.parentCategoryId));

  const modalTitle = mode === 'add' ? 'Dodaj novi proizvod' : 'Uredi proizvod';

  if (error || (mode === 'edit' && !product)) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
          <p className="text-red-600">
            {mode === 'edit' ? 'Greška pri učitavanju proizvoda' : 'Greška pri učitavanju'}
          </p>
          <button
            onClick={handleClose}
            className="mt-4 px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
          >
            Zatvori
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-screen overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">{modalTitle}</h3>
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {state.message && (
            <div className={`mb-4 px-4 py-3 rounded ${
              state.success 
                ? 'bg-green-50 border border-green-200 text-green-700'
                : 'bg-red-50 border border-red-200 text-red-700'
            }`}>
              {state.message}
            </div>
          )}

          <form action={formAction} className="space-y-4">
            {mode === 'edit' && product && (
              <input type="hidden" name="productId" value={product.id} />
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Kategorija *
                </label>
                <select
                  name="categoryId"
                  defaultValue={mode === 'edit' ? product?.categoryId : ''}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Odaberi kategoriju</option>
                  {allCategories.map(({ category, path }) => (
                    <option key={category.id} value={category.id}>
                      {path}
                    </option>
                  ))}
                </select>
                {state.errors?.categoryId && (
                  <p className="mt-1 text-sm text-red-600">{state.errors.categoryId}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Naziv proizvoda *
                </label>
                <input
                  type="text"
                  name="name"
                  defaultValue={mode === 'edit' ? product?.name : ''}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Unesi naziv proizvoda"
                />
                {state.errors?.name && (
                  <p className="mt-1 text-sm text-red-600">{state.errors.name}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Cijena *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  name="price"
                  defaultValue={mode === 'edit' ? product?.price : ''}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0.00"
                />
                {state.errors?.price && (
                  <p className="mt-1 text-sm text-red-600">{state.errors.price}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Marka
                </label>
                <input
                  type="text"
                  name="brand"
                  defaultValue={mode === 'edit' ? product?.brand || '' : ''}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Unesi marku"
                />
                {state.errors?.brand && (
                  <p className="mt-1 text-sm text-red-600">{state.errors.brand}</p>
                )}
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Količina na skladištu *
                </label>
                <input
                  type="number"
                  min="0"
                  name="stockQuantity"
                  defaultValue={mode === 'edit' ? product?.stockQuantity : ''}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0"
                />
                {state.errors?.stockQuantity && (
                  <p className="mt-1 text-sm text-red-600">{state.errors.stockQuantity}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Opis
              </label>
              <textarea
                name="description"
                rows={3}
                defaultValue={mode === 'edit' ? product?.description || '' : ''}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Unesi opis proizvoda"
              />
              {state.errors?.description && (
                <p className="mt-1 text-sm text-red-600">{state.errors.description}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Specifikacije
              </label>
              <textarea
                name="specifications"
                rows={3}
                defaultValue={mode === 'edit' ? product?.specifications || '' : ''}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Unesi specifikacije proizvoda"
              />
              {state.errors?.specifications && (
                <p className="mt-1 text-sm text-red-600">{state.errors.specifications}</p>
              )}
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                name="isAvailable"
                defaultChecked={mode === 'edit' ? product?.isAvailable ?? true : true}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label className="ml-2 text-sm text-gray-700">
                Proizvod je dostupan
              </label>
            </div>

            <div className="flex space-x-4 pt-4">
              <button
                type="submit"
                className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
              >
                <Save className="h-4 w-4" />
                <span>Spremi</span>
              </button>
              
              <button
                type="button"
                onClick={handleClose}
                className="flex items-center space-x-2 bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700"
              >
                <X className="h-4 w-4" />
                <span>Odustani</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}