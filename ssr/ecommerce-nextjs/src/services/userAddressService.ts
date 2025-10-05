import { api } from './api';
import { UserAddress, CreateUserAddressDto, UpdateUserAddressDto } from '@/types/user';
import { ENDPOINTS } from '@/utils/constants';

export const userAddressService = {
  async getUserAddresses(): Promise<UserAddress[]> {
    const response = await api.get<UserAddress[]>(ENDPOINTS.ADDRESSES, { requireAuth: true });
    return response;
  },

  async getAddressById(id: number): Promise<UserAddress> {
    const response = await api.get<UserAddress>(`${ENDPOINTS.ADDRESSES}/${id}`, { requireAuth: true });
    return response;
  },

  async getDefaultAddress(): Promise<UserAddress> {
    const response = await api.get<UserAddress>(`${ENDPOINTS.ADDRESSES}/default`, { requireAuth: true });
    return response;
  },

  async createAddress(addressData: CreateUserAddressDto): Promise<UserAddress> {
    const response = await api.post<UserAddress>(ENDPOINTS.ADDRESSES, addressData, { requireAuth: true });
    return response;
  },

  async updateAddress(id: number, addressData: UpdateUserAddressDto): Promise<UserAddress> {
    const response = await api.put<UserAddress>(`${ENDPOINTS.ADDRESSES}/${id}`, addressData, { requireAuth: true });
    return response;
  },

  async deleteAddress(id: number): Promise<void> {
    await api.delete(`${ENDPOINTS.ADDRESSES}/${id}`, { requireAuth: true });
  },

  async setDefaultAddress(id: number): Promise<void> {
    await api.put(`${ENDPOINTS.ADDRESSES}/${id}/set-default`, {}, { requireAuth: true });
  }
};