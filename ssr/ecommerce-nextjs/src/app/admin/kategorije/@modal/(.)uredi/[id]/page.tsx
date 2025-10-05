import { categoryService } from '@/services/categoryService';
import CategoryFormModal from '@/components/admin/CategoryFormModal';
import { Category } from '@/types/category';

interface EditCategoryModalProps {
  params: Promise<{ id: string }>;
}

export default async function EditCategoryModal({ params }: EditCategoryModalProps) {
  const { id } = await params;
  const categoryId = parseInt(id);

  let category: Category | undefined = undefined;
  let categories: Category[] = [];
  let error = false;

  try {
    const [categoryData, categoriesData] = await Promise.all([
      categoryService.getCategoryById(categoryId),
      categoryService.getAllCategories()
    ]);
    
    category = categoryData || undefined;
    categories = categoriesData;
    
    if (!category) {
      error = true;
    }
  } catch (err) {
    console.error('Failed to load category data in modal:', err);
    error = true;
  }

  return (
    <CategoryFormModal 
      mode="edit" 
      category={category} 
      categories={categories} 
      error={error} 
    />
  );
}