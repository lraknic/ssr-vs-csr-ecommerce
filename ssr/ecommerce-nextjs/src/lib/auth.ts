import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { User } from '@/types/user';
import { authService } from '@/services/authService';
import { LoginDto, RegisterDto } from '../types/auth';
import { USER_TYPE } from '@/utils/constants';

export async function getUser(): Promise<User | null> {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get('authToken');
  
  if (!sessionToken) {
    return null;
  }

  try {
    const response = await authService.getCurrentUser();
    
    if (response && response.isSuccess && response.user) {
      return response.user;
    } else {
      return null;
    }
  } catch (error) {
    console.error('Failed to get user:', error);
    return null;
  }
}

export const isAuthenticated = async (): Promise<boolean> => {
  return !!(await getUser());
}

export async function login(loginData: LoginDto): Promise<{ success: boolean; error?: string }> {
  'use server';
  
  const response = await authService.login(loginData);
  
  if (response.isSuccess && response.token) {
    const cookieStore = await cookies();
    
    cookieStore.set('authToken', response.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24,
      path: '/',
    });
    
    return { success: true };
  }
  
  return { 
    success: false, 
    error: response.message || 'Neispravni podaci za prijavu' 
  };
}

export async function register(registerData: RegisterDto): Promise<{ success: boolean; error?: string }> {
  'use server';
  
  const response = await authService.register(registerData);
  
  if (response.isSuccess && response.token) {
    const cookieStore = await cookies();
    
    cookieStore.set('authToken', response.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24,
      path: '/',
    });
    
    return { success: true };
  }
  
  return { 
    success: false, 
    error: response.message || 'Registracija neuspješna' 
  };
}

export async function logout() {
  'use server';
  
  const cookieStore = await cookies();
  cookieStore.delete('authToken');
  
  redirect('/');
}

export async function requireAuth(): Promise<User> {
  const user = await getUser();
  
  if (!user) {
    redirect('/prijava');
  }
  
  return user;
}

export async function requireAdmin(): Promise<User> {
  const user = await requireAuth();
  
  if (user.userType !== USER_TYPE.ADMIN) {
    redirect('/');
  }
  
  return user;
}