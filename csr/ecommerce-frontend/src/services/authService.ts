import api from './api';
import { LoginDto, RegisterDto, AuthResponse } from '../types/auth';
import { User } from '../types/user';
import { ENDPOINTS } from '../utils/constants';

export const authService = {
  async login(loginData: LoginDto): Promise<AuthResponse> {
    try {
      const response = await api.post<AuthResponse>(ENDPOINTS.AUTH.LOGIN, loginData);
      
      if (response.data.isSuccess && response.data.token) {
        localStorage.setItem('authToken', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }
      
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 400 && error.response?.data) {
        return error.response.data;
      }
      
      return {
        isSuccess: false,
        message: "Došlo je do greške prilikom prijave",
      };
    }
  },

  async register(registerData: RegisterDto): Promise<AuthResponse> {
    try {
      const response = await api.post<AuthResponse>(ENDPOINTS.AUTH.REGISTER, registerData);
      
      if (response.data.isSuccess && response.data.token) {
        localStorage.setItem('authToken', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        window.dispatchEvent(new CustomEvent('authChanged'));
      }
      
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 400 && error.response?.data) {
        return error.response.data;
      }
      
      return {
        isSuccess: false,
        message: "Došlo je do greške prilikom registracije",
      };
    }
  },

  async getCurrentUser(): Promise<AuthResponse | null> {
    const response = await api.get<AuthResponse | null>(ENDPOINTS.AUTH.ME);
    return response.data;
  },

  logout(): void {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');

    window.dispatchEvent(new CustomEvent('authChanged'));
  },

  getToken(): string | null {
    return localStorage.getItem('authToken');
  },

  getUser(): User | null {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  isAuthenticated(): boolean {
    return !!this.getToken();
  }
};