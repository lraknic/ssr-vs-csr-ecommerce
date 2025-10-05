import { api } from './api';
import { FeaturedProduct, CreateFeaturedProductDto } from '@/types/product';
import { ENDPOINTS } from '@/utils/constants';

export const featuredProductService = {
  async getFeaturedProducts(): Promise<FeaturedProduct[]> {
    try {
      const response = await api.get<FeaturedProduct[]>(`${ENDPOINTS.PRODUCTS}/featured`);
      return response;
    } catch (error) {
      console.error('Greška pri dohvaćanju istaknutih proizvoda:', error);
      return [];
    }
  },

  async addFeaturedProduct(createDto: CreateFeaturedProductDto): Promise<FeaturedProduct> {
    const response = await api.post<FeaturedProduct>(`${ENDPOINTS.PRODUCTS}/featured`, createDto, { requireAuth: true });
    return response;
  },

  async removeFeaturedProduct(id: number): Promise<void> {
    await api.delete(`${ENDPOINTS.PRODUCTS}/featured/${id}`, { requireAuth: true });
  },

  async reorderFeaturedProducts(orderMap: { [featuredProductId: number]: number }): Promise<void> {
    await api.put(`${ENDPOINTS.PRODUCTS}/featured/reorder`, orderMap, { requireAuth: true });
  }
};