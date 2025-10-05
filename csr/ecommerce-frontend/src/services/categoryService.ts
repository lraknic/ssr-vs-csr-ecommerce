import api from './api';
import { Category, CreateCategoryDto, UpdateCategoryDto } from '../types/category';
import { ENDPOINTS } from '../utils/constants';

export const categoryService = {
  async getAllCategories(): Promise<Category[]> {
    const response = await api.get<Category[]>(ENDPOINTS.CATEGORIES);
    return response.data;
  },

  async getCategoryById(id: number): Promise<Category | null> {
    const response = await api.get<Category>(`${ENDPOINTS.CATEGORIES}/${id}`);
    return response.data;
  },

  async getCategoryBySlug(slug: string): Promise<Category | null> {
    const response = await api.get<Category>(`${ENDPOINTS.CATEGORIES}/slug/${slug}`);
    return response.data;
  },

  async createCategory(categoryData: CreateCategoryDto): Promise<Category> {
    const response = await api.post<Category>(ENDPOINTS.CATEGORIES, categoryData);
    return response.data;
  },

  async updateCategory(id: number, categoryData: UpdateCategoryDto): Promise<Category> {
    const response = await api.put<Category>(`${ENDPOINTS.CATEGORIES}/${id}`, categoryData);
    return response.data;
  },

  async deleteCategory(id: number): Promise<void> {
    await api.delete(`${ENDPOINTS.CATEGORIES}/${id}`);
  }
};