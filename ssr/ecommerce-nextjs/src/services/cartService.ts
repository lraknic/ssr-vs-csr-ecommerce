import { api } from './api';
import { Cart, AddToCart } from '@/types/cart';
import { ENDPOINTS } from '@/utils/constants';

export const cartService = {
  async getCart(userId: number): Promise<Cart | null> {
    try {
      return await api.get<Cart>(`${ENDPOINTS.CART}/${userId}`, { requireAuth: true });
    } catch (error) {
      console.error('Error fetching cart:', error);
      return null;
    }
  },

  async addItemToCart(userId: number, addToCart: AddToCart): Promise<Cart> {
    return api.post<Cart>(`${ENDPOINTS.CART}/${userId}/items`, addToCart, { requireAuth: true });
  },

  async updateCartItem(userId: number, productId: number, quantity: number): Promise<Cart> {
    return api.put<Cart>(`${ENDPOINTS.CART}/${userId}/items/${productId}?quantity=${quantity}`, undefined, { requireAuth: true });
  },

  async removeItemFromCart(userId: number, productId: number): Promise<void> {
    await api.delete(`${ENDPOINTS.CART}/${userId}/items/${productId}`, { requireAuth: true });
  },

  async clearCart(userId: number): Promise<void> {
    await api.delete(`${ENDPOINTS.CART}/${userId}`, { requireAuth: true });
  },

  async getCartTotal(userId: number): Promise<number> {
    try {
      return await api.get<number>(`${ENDPOINTS.CART}/${userId}/total`, { requireAuth: true });
    } catch (error) {
      console.error('Error fetching cart total:', error);
      return 0;
    }
  }
};