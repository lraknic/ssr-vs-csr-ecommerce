import api from './api';
import { Cart, AddToCart } from '../types/cart';
import { ENDPOINTS } from '../utils/constants';

export const cartService = {
  async getCart(userId: number): Promise<Cart> {
    const response = await api.get<Cart>(`${ENDPOINTS.CART}/${userId}`);
    return response.data;
  },

  async addItemToCart(userId: number, addToCart: AddToCart): Promise<Cart> {
    const response = await api.post<Cart>(`${ENDPOINTS.CART}/${userId}/items`, addToCart);    
    return response.data;
  },

  async updateCartItem(userId: number, productId: number, quantity: number): Promise<Cart> {
    const response = await api.put<Cart>(`${ENDPOINTS.CART}/${userId}/items/${productId}?quantity=${quantity}`);
    return response.data;
  },

  async removeItemFromCart(userId: number, productId: number): Promise<boolean> {
    const response = await api.delete(`${ENDPOINTS.CART}/${userId}/items/${productId}`);
    return response.status === 204;
  },

  async clearCart(userId: number): Promise<boolean> {
    const response = await api.delete(`${ENDPOINTS.CART}/${userId}`);
    return response.status === 204;
  },

  async getCartTotal(userId: number): Promise<number> {
    const response = await api.get<number>(`${ENDPOINTS.CART}/${userId}/total`);
    return response.data;
  }
};