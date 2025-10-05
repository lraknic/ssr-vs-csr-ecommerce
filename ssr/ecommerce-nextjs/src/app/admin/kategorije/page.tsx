import { requireAdmin } from '@/lib/auth';
import Link from 'next/link';
import { Plus, Edit, FolderTree } from 'lucide-react';
import { Category } from '@/types/category';
import { categoryService } from '@/services/categoryService';
import DeleteCategoryButton from '@/components/admin/DeleteCategoryButton';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Upravljanje kategorijama',
  description: 'Dodajte, uredite ili obrišite kategorije.',
};

export default async function CategoriesPage() {
  await requireAdmin();

  let categories: Category[] = [];
  let error = '';

  try {
    categories = await categoryService.getAllCategories();
  } catch (err) {
    error = 'Greška pri učitavanju kategorija';
    console.error('Categories page error:', err);
  }

  const flattenCategories = (cats: Category[], level = 0): Array<{ category: Category; level: number }> => {
    const result: Array<{ category: Category; level: number }> = [];
    
    cats.forEach(cat => {
      result.push({ category: cat, level });
      if (cat.subCategories && cat.subCategories.length > 0) {
        result.push(...flattenCategories(cat.subCategories, level + 1));
      }
    });
    
    return result;
  };

  const allCategories = flattenCategories(categories.filter(cat => !cat.parentCategoryId));

  if (error) {
    return (
      <div className="p-6">
        <div className="text-center text-red-600">{error}</div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Upravljanje kategorijama</h2>
        <Link
          href="/admin/kategorije/dodaj"
          className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
          scroll={false}
        >
          <Plus className="h-4 w-4" />
          <span>Dodaj novu kategoriju</span>
        </Link>
      </div>

      <div className="bg-white rounded-lg border border-gray-400 p-0.5">
        <div className="px-6 py-4 border-b border-gray-400">
          <h3 className="text-lg font-semibold">Lista kategorija ({allCategories.length})</h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Naziv</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Slug</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Opis</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Potkategorije</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Br. proizvoda</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Akcije</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {allCategories.map(({ category, level }) => (
                <tr key={category.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2">
                      <div style={{ marginLeft: `${level * 20}px` }} className="flex items-center space-x-2">
                        <FolderTree className="h-4 w-4 text-blue-600" />
                        <span className="font-medium text-gray-900">{category.name}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600 font-mono">
                    {category.slug}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600 max-w-xs">
                    <div className="truncate">
                      {category.description || '-'}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {category.subCategories.length}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {category.productCount}
                  </td>
                  <td className="px-6 py-4 text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <Link
                        href={`/admin/kategorije/uredi/${category.id}`}
                        className="text-blue-600 hover:text-blue-900"
                        title="Uredi kategoriju"
                        scroll={false}
                      >
                        <Edit className="h-4 w-4" />
                      </Link>
                      <DeleteCategoryButton
                        categoryId={category.id}
                        categoryName={category.name}
                        hasSubCategories={category.subCategories.length > 0}
                        hasProducts={category.productCount > 0}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {allCategories.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <FolderTree className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>Nema kategorija za prikaz</p>
              <p className="text-sm mt-1">Dodajte prvu kategoriju</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}