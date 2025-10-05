import { api } from './api';
import { LoginDto, RegisterDto, AuthResponse } from '@/types/auth';
import { ENDPOINTS } from '@/utils/constants';

export const authService = {
  async login(loginData: LoginDto): Promise<AuthResponse> {
    try {
      const response = await api.post<AuthResponse>(ENDPOINTS.AUTH.LOGIN, loginData, { noCache: true });
      return response;
    } catch (error: any) {
      console.error('Login error:', error);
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
      const response = await api.post<AuthResponse>(ENDPOINTS.AUTH.REGISTER, registerData, { noCache: true });
      return response;
    } catch (error: any) {
      console.error('Register error:', error);
      return {
        isSuccess: false,
        message: "Došlo je do greške prilikom registracije",
      };
    }
  },

  async getCurrentUser(): Promise<AuthResponse | null> {
    try {
      const response = await api.get<AuthResponse | null>(ENDPOINTS.AUTH.ME, { requireAuth: true, noCache: true });
      return response;
    } catch (error: any) {
      console.error('Get current user error:', error);
      return {
        isSuccess: false,
        message: "Neuspješno dohvaćanje korisničkih podataka",
      };
    }
  }
};