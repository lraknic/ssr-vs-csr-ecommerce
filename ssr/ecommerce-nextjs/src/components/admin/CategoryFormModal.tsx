'use client';

import { useRouter } from 'next/navigation';
import { useActionState } from 'react';
import { X, Save } from 'lucide-react';
import { createCategoryAction, updateCategoryAction, CategoryState } from '@/lib/categoryActions';
import { Category } from '@/types/category';

interface CategoryFormModalProps {
  mode: 'add' | 'edit';
  category?: Category;
  categories: Category[];
  error?: boolean;
}

export default function CategoryFormModal({ mode, category, categories, error }: CategoryFormModalProps) {
  const router = useRouter();

  const initialState: CategoryState = {
    success: false,
    message: '',
  };

  const [state, formAction] = useActionState(
    mode === 'add' ? createCategoryAction : updateCategoryAction,
    initialState
  );

  const handleClose = () => {
    router.back();
  };

  const flattenCategories = (cats: Category[], parentPath = '', categoryToExclude?: Category): Array<{ category: Category; path: string }> => {
    return cats.flatMap(cat => {
      if (categoryToExclude && (cat.id === categoryToExclude.id || isDescendantOf(cat, categoryToExclude))) {
        return [];
      }

      const currentPath = parentPath ? `${parentPath} > ${cat.name}` : cat.name;
      return [
        { category: cat, path: currentPath },
        ...flattenCategories(cat.subCategories || [], currentPath, categoryToExclude)
      ];
    });
  };

  const isDescendantOf = (cat: Category, ancestor: Category): boolean => {
    const checkInSubcategories = (subCats: Category[]): boolean => {
      return subCats.some(subCat => 
        subCat.id === cat.id || checkInSubcategories(subCat.subCategories || [])
      );
    };
    
    return checkInSubcategories(ancestor.subCategories || []);
  };

  const availableCategories = flattenCategories(categories, '', category);

  const modalTitle = mode === 'add' ? 'Dodaj novu kategoriju' : 'Uredi kategoriju';

  if (error || (mode === 'edit' && !category)) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
          <p className="text-red-600">
            {mode === 'edit' ? 'Greška pri učitavanju kategorije' : 'Greška pri učitavanju'}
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
            {mode === 'edit' && category && (
              <input type="hidden" name="categoryId" value={category.id} />
            )}
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Naziv kategorije *
              </label>
              <input
                type="text"
                name="name"
                defaultValue={mode === 'edit' ? category?.name : ''}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Unesite naziv kategorije"
                maxLength={100}
              />
              {state.errors?.name && (
                <p className="mt-1 text-sm text-red-600">{state.errors.name}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nadkategorija
              </label>
              <select
                name="parentCategoryId"
                defaultValue={mode === 'edit' ? category?.parentCategoryId || '' : ''}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Bez nadkategorije</option>
                {availableCategories.map(({ category: cat, path }) => (
                  <option key={cat.id} value={cat.id}>
                    {path}
                  </option>
                ))}
              </select>
              {state.errors?.parentCategoryId && (
                <p className="mt-1 text-sm text-red-600">{state.errors.parentCategoryId}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Opis
              </label>
              <textarea
                name="description"
                rows={3}
                defaultValue={mode === 'edit' ? category?.description || '' : ''}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Unesite opis kategorije (opcionalno)"
                maxLength={500}
              />
              {state.errors?.description && (
                <p className="mt-1 text-sm text-red-600">{state.errors.description}</p>
              )}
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