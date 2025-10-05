import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Save, X } from 'lucide-react';
import { Category } from '../../types/category';
import { CreateCategoryDto } from '../../types/category';
import { categorySchema } from '../../utils/validation';

interface CategoryFormProps {
  category?: Category;
  categories: Category[];
  onSubmit: (data: CreateCategoryDto) => Promise<void>;
  onCancel: () => void;
  isLoading: boolean;
}

const CategoryForm = ({ category, categories, onSubmit, onCancel, isLoading }: CategoryFormProps) => {
  const flattenCategories = (cats: Category[], parentPath = '', category?: Category): Array<{ category: Category; path: string }> => {
    return cats.flatMap(cat => {
      if (category && (cat.id === category.id || isDescendantOf(cat, category))) {
        return [];
      }

      const currentPath = parentPath ? `${parentPath} > ${cat.name}` : cat.name;
      return [
        { category: cat, path: currentPath },
        ...flattenCategories(cat.subCategories || [], currentPath, category)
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

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<CreateCategoryDto>({
    resolver: yupResolver(categorySchema),
    defaultValues: {
      name: category?.name || '',
      description: category?.description || '',
      parentCategoryId: category?.parentCategoryId || undefined
    }
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Naziv kategorije *
        </label>
        <input
          type="text"
          {...register('name')}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Unesite naziv kategorije"
        />
        {errors.name && (
          <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Nadkategorija
        </label>
        <select
          {...register('parentCategoryId')}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Bez nadkategorije</option>
          {availableCategories.map(({ category, path }) => (
            <option key={category.id} value={category.id}>
              {path}
            </option>
          ))}
        </select>
        {errors.parentCategoryId && (
          <p className="mt-1 text-sm text-red-600">{errors.parentCategoryId.message}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Opis
        </label>
        <textarea
          {...register('description')}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Unesite opis kategorije (opcionalno)"
        />
        {errors.description && (
          <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
        )}
      </div>

      <div className="flex space-x-4 pt-4">
        <button
          type="submit"
          disabled={isLoading}
          className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          <Save className="h-4 w-4" />
          <span>{isLoading ? 'Spremanje...' : 'Spremi'}</span>
        </button>
        
        <button
          type="button"
          onClick={onCancel}
          className="flex items-center space-x-2 bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700"
        >
          <X className="h-4 w-4" />
          <span>Odustani</span>
        </button>
      </div>
    </form>
  );
};

export default CategoryForm;