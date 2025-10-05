import { categoryService } from '@/services/categoryService';
import ProductFormModal from '@/components/admin/ProductFormModal';
import { Category } from '@/types/category';

export default async function AddProductModal() {
  let categories: Category[] = [];
  let error = false;

  try {
    categories = await categoryService.getAllCategories();
  } catch (err) {
    console.error('Failed to load categories in modal:', err);
    error = true;
  }

  return <ProductFormModal mode="add" categories={categories} error={error} />;
}