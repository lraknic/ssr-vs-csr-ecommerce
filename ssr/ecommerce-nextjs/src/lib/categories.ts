import { categoryService } from '@/services/categoryService';
import { Category } from '@/types/category';

export async function getCategories(): Promise<Category[]> {
  try {
    return await categoryService.getAllCategories();
  } catch (error) {
    console.error('Failed to fetch categories:', error);
    return [];
  }
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  try {
    return await categoryService.getCategoryBySlug(slug);
  } catch (error) {
    console.error('Failed to fetch category by slug:', error);
    return null;
  }
}