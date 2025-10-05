import { categoryService } from '@/services/categoryService';
import CategoryFormModal from '@/components/admin/CategoryFormModal';
import { Category } from '@/types/category';

export default async function AddCategoryModal() {
  let categories: Category[] = [];
  let error = false;

  try {
    categories = await categoryService.getAllCategories();
  } catch (err) {
    console.error('Failed to load categories in modal:', err);
    error = true;
  }

  return <CategoryFormModal mode="add" categories={categories} error={error} />;
}