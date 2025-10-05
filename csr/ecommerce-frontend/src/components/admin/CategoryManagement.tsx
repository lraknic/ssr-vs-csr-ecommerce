import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, FolderTree, X } from 'lucide-react';
import { Category } from '../../types/category';
import { categoryService } from '../../services/categoryService';
import CategoryForm from './CategoryForm';

const CategoryManagement = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);
  const [formLoading, setFormLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    setLoading(true);
    try {
      const categoriesData = await categoryService.getAllCategories();
      setCategories(categoriesData);
    } catch (error) {
      console.error('Greška pri učitavanju kategorija:', error);
      setError('Greška pri učitavanju kategorija');
    } finally {
      setLoading(false);
    }
  };

  const handleAddNew = () => {
    setEditingCategory(null);
    setShowModal(true);
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setShowModal(true);
  };

  const handleCancel = () => {
    setEditingCategory(null);
    setShowModal(false);
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (data: any) => {
    setFormLoading(true);
    setError('');
    setSuccess('');

    try {
      if (editingCategory) {
        await categoryService.updateCategory(editingCategory.id, data);
        setSuccess('Kategorija je uspješno ažurirana');
      } else {
        await categoryService.createCategory(data);
        setSuccess('Kategorija je uspješno dodana');
      }

      handleCancel();
      await loadCategories();
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 
                          error.response?.data || 
                          'Greška pri spremanju kategorije';
      setError(errorMessage);
    } finally {
      setFormLoading(false);
    }
  };

  const isDeleteDisabled = (category: Category) => {
    if (category.subCategories.length > 0 || category.productCount > 0)
      return true;
    else
      return false;
  };

  const handleDelete = async (category: Category) => {
    if (!window.confirm(`Jeste li sigurni da želite obrisati kategoriju "${category.name}"?`)) {
      return;
    }

    try {
      await categoryService.deleteCategory(category.id);
      setSuccess('Kategorija je uspješno obrisana');
      await loadCategories();
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 
                          error.response?.data || 
                          'Greška pri brisanju kategorije';
      setError(errorMessage);
    }
  };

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

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center">Učitavanje kategorija...</div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Upravljanje kategorijama</h2>
        <button
          onClick={handleAddNew}
          className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          <span>Dodaj novu kategoriju</span>
        </button>
      </div>

      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
          {success}
        </div>
      )}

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
                      <button
                        onClick={() => handleEdit(category)}
                        className="text-blue-600 hover:text-blue-900"
                        title="Uredi kategoriju"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(category)}
                        disabled={isDeleteDisabled(category)}
                        className={`transition-colors ${
                          category.subCategories.length > 0 || category.productCount > 0
                            ? 'text-gray-400 cursor-not-allowed' 
                            : 'text-red-600 hover:text-red-900'
                        }`}
                        title={
                          category.subCategories.length > 0 
                            ? 'Ne možete obrisati kategoriju koja ima potkategorije' 
                            : category.productCount > 0
                              ? 'Ne možete obrisati kategoriju koja ima proizvode'
                              : 'Obriši kategoriju'
                        }
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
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

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-lg w-full max-h-screen overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">
                  {editingCategory ? 'Uredi kategoriju' : 'Dodaj novu kategoriju'}
                </h3>
                <button
                  onClick={handleCancel}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
              
              <CategoryForm
                category={editingCategory || undefined}
                categories={categories}
                onSubmit={handleSubmit}
                onCancel={handleCancel}
                isLoading={formLoading}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CategoryManagement;