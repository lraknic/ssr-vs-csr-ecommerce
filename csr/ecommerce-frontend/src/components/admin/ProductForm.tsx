import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Save, X } from 'lucide-react';
import { Product } from '../../types/product';
import { Category } from '../../types/category';
import { CreateProductDto } from '../../types/product';
import { productSchema } from '../../utils/validation';

interface ProductFormProps {
  product?: Product;
  categories: Category[];
  onSubmit: (data: CreateProductDto) => Promise<void>;
  onCancel: () => void;
  isLoading: boolean;
}

const ProductForm = ({ product, categories, onSubmit, onCancel, isLoading }: ProductFormProps) => {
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

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<CreateProductDto>({
    resolver: yupResolver(productSchema),
    defaultValues: {
      categoryId: product?.categoryId || 0,
      name: product?.name || '',
      description: product?.description || '',
      price: product?.price || 0,
      brand: product?.brand || '',
      specifications: product?.specifications || '',
      stockQuantity: product?.stockQuantity || 0,
      isAvailable: product?.isAvailable ?? true
    }
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Kategorija *
          </label>
          <select
            {...register('categoryId')}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Odaberi kategoriju</option>
            {allCategories.map(({ category, path }) => (
              <option key={category.id} value={category.id}>
                {path}
              </option>
            ))}
          </select>
          {errors.categoryId && (
            <p className="mt-1 text-sm text-red-600">{errors.categoryId.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Naziv proizvoda *
          </label>
          <input
            type="text"
            {...register('name')}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Unesi naziv proizvoda"
          />
          {errors.name && (
            <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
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
            {...register('price')}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="0.00"
          />
          {errors.price && (
            <p className="mt-1 text-sm text-red-600">{errors.price.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Marka
          </label>
          <input
            type="text"
            {...register('brand')}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Unesi marku"
          />
          {errors.brand && (
            <p className="mt-1 text-sm text-red-600">{errors.brand.message}</p>
          )}
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Količina na skladištu *
          </label>
          <input
            type="number"
            min="0"
            {...register('stockQuantity')}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="0"
          />
          {errors.stockQuantity && (
            <p className="mt-1 text-sm text-red-600">{errors.stockQuantity.message}</p>
          )}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Opis
        </label>
        <textarea
          {...register('description')}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Unesi opis proizvoda"
        />
        {errors.description && (
          <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Specifikacije
        </label>
        <textarea
          {...register('specifications')}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Unesi specifikacije proizvoda"
        />
        {errors.specifications && (
          <p className="mt-1 text-sm text-red-600">{errors.specifications.message}</p>
        )}
      </div>

      <div className="flex items-center">
        <input
          type="checkbox"
          {...register('isAvailable')}
          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
        />
        <label className="ml-2 text-sm text-gray-700">
          Proizvod je dostupan
        </label>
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

export default ProductForm;