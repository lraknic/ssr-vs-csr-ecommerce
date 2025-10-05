import api from './api';
import { ProductImage } from '../types/product';
import { ENDPOINTS } from '../utils/constants';

export const productImageService = {
  async getProductImages(productId: number): Promise<ProductImage[]> {
    try {
      const response = await api.get<ProductImage[]>(`${ENDPOINTS.PRODUCTS}/${productId}/images`);
      return response.data;
    } catch (error) {
      console.error('Greška pri dohvaćanju slika proizvoda:', error);
      return [];
    }
  },

  async getProductImageById(productId: number, imageId: number): Promise<ProductImage | null> {
    try {
      const response = await api.get<ProductImage>(`${ENDPOINTS.PRODUCTS}/${productId}/images/${imageId}`);
      return response.data;
    } catch (error) {
      console.error('Greška pri dohvaćanju slike proizvoda:', error);
      return null;
    }
  },

  async deleteProductImage(productId: number, imageId: number): Promise<void> {
    await api.delete(`${ENDPOINTS.PRODUCTS}/${productId}/images/${imageId}`);
  },

  async reorderImages(productId: number, imageOrderMap: { [imageId: number]: number }): Promise<void> {
    await api.put(`${ENDPOINTS.PRODUCTS}/${productId}/images/reorder`, imageOrderMap);
  },

  async uploadMultipleImages(
    productId: number,
    images: File[],
    altTexts?: string[],
    startDisplayOrder: number = 1
  ): Promise<ProductImage[]> {
    const formData = new FormData();
    
    images.forEach((image) => {
      formData.append('images', image);
    });

    if (altTexts) {
      altTexts.forEach((altText) => {
        formData.append('altTexts', altText);
      });
    }

    formData.append('startDisplayOrder', startDisplayOrder.toString());

    const response = await api.post<ProductImage[]>(
      `${ENDPOINTS.PRODUCTS}/${productId}/images/upload-multiple`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  }
};