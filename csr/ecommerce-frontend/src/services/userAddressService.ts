import api from './api';
import { UserAddress, CreateUserAddressDto, UpdateUserAddressDto } from '../types/user';
import { ENDPOINTS } from '../utils/constants';

export const userAddressService = {
  async getUserAddresses(): Promise<UserAddress[]> {
    const response = await api.get<UserAddress[]>(ENDPOINTS.ADDRESSES);
    return response.data;
  },

  async getAddressById(id: number): Promise<UserAddress> {
    const response = await api.get<UserAddress>(`${ENDPOINTS.ADDRESSES}/${id}`);
    return response.data;
  },

  async getDefaultAddress(): Promise<UserAddress> {
    const response = await api.get<UserAddress>(`${ENDPOINTS.ADDRESSES}/default`);
    return response.data;
  },

  async createAddress(addressData: CreateUserAddressDto): Promise<UserAddress> {
    const response = await api.post<UserAddress>(ENDPOINTS.ADDRESSES, addressData);
    return response.data;
  },

  async updateAddress(id: number, addressData: UpdateUserAddressDto): Promise<UserAddress> {
    const response = await api.put<UserAddress>(`${ENDPOINTS.ADDRESSES}/${id}`, addressData);
    return response.data;
  },

  async deleteAddress(id: number): Promise<void> {
    await api.delete(`${ENDPOINTS.ADDRESSES}/${id}`);
  },

  async setDefaultAddress(id: number): Promise<void> {
    await api.put(`${ENDPOINTS.ADDRESSES}/${id}/set-default`);
  }
};