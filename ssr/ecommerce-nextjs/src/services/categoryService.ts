import { api } from './api';
import { Category, CreateCategoryDto, UpdateCategoryDto } from '@/types/category';
import { ENDPOINTS } from '@/utils/constants';

export const categoryService = {
  async getAllCategories(): Promise<Category[]> {
    try {
      return await api.get<Category[]>(ENDPOINTS.CATEGORIES);
    } catch (error) {
      console.error('Error fetching all categories:', error);
      return [];
    }
  },

  async getCategoryById(id: number): Promise<Category | null> {
    try {
      return await api.get<Category>(`${ENDPOINTS.CATEGORIES}/${id}`);
    } catch (error) {
      console.error('Error fetching category by ID:', error);
      return null;
    }
  },

  async getCategoryBySlug(slug: string): Promise<Category | null> {
    try {
      return await api.get<Category>(`${ENDPOINTS.CATEGORIES}/slug/${slug}`);
    } catch (error) {
      console.error('Error fetching category by slug:', error);
      return null;
    }
  },

  async createCategory(categoryData: CreateCategoryDto): Promise<Category> {
    return api.post<Category>(ENDPOINTS.CATEGORIES, categoryData, { requireAuth: true });
  },

  async updateCategory(id: number, categoryData: UpdateCategoryDto): Promise<Category> {
    return api.put<Category>(`${ENDPOINTS.CATEGORIES}/${id}`, categoryData, { requireAuth: true });
  },

  async deleteCategory(id: number): Promise<void> {
    await api.delete(`${ENDPOINTS.CATEGORIES}/${id}`, { requireAuth: true });
  }
};