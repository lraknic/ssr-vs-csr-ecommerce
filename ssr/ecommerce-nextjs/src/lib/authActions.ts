'use server';

import { redirect } from 'next/navigation';
import { login, register } from '@/lib/auth';
import { loginSchema, registerSchema } from '@/utils/validation';
import { LoginDto, RegisterDto } from '@/types/auth';

export interface LoginState {
  success: boolean;
  message: string;
  errors?: Record<string, string>;
}

export interface RegisterState {
  success: boolean;
  message: string;
  errors?: Record<string, string>;
}

export async function loginAction(
  prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const data = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  };

  try {
    const validatedData = await loginSchema.validate(data, { abortEarly: false });
    const result = await login(validatedData);
    
    if (result.success) {
      redirect('/');
    } else {
      return {
        success: false,
        message: result.error || 'Neispravni podaci za prijavu',
      };
    }
  } catch (error: any) {
    if (error.digest?.includes('NEXT_REDIRECT')) {
      throw error;
    }
    
    console.error('Login error:', error);
    
    if (error.name === 'ValidationError') {
      const validationErrors: Record<string, string> = {};
      error.errors?.forEach((err: string) => {
        if (err.includes('Email') || err.includes('email')) validationErrors.email = err;
        else if (err.includes('Lozinka') || err.includes('password')) validationErrors.password = err;
      });
      
      return {
        success: false,
        message: 'Molimo ispravite greške u formi',
        errors: validationErrors,
      };
    }
    
    return {
      success: false,
      message: 'Neispravni podaci za prijavu',
    };
  }
}

export async function registerAction(
  prevState: RegisterState,
  formData: FormData
): Promise<RegisterState> {
  const data = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
    confirmPassword: formData.get('confirmPassword') as string,
    firstName: formData.get('firstName') as string,
    lastName: formData.get('lastName') as string,
    phone: formData.get('phone') as string || undefined,
  };

  try {
    const validatedData = await registerSchema.validate(data, { abortEarly: false });
    const result = await register(validatedData);
    
    if (result.success) {
      redirect('/');
    } else {
      return {
        success: false,
        message: result.error || 'Registracija neuspješna',
      };
    }
  } catch (error: any) {
    if (error.digest?.includes('NEXT_REDIRECT')) {
      throw error;
    }
    
    console.error('Register error:', error);
    
    if (error.name === 'ValidationError') {
      const validationErrors: Record<string, string> = {};
      error.errors?.forEach((err: string) => {
        if (err.includes('Email') || err.includes('email')) validationErrors.email = err;
        else if (err.includes('Lozinka') || err.includes('password')) validationErrors.password = err;
        else if (err.includes('Ime') || err.includes('firstName')) validationErrors.firstName = err;
        else if (err.includes('Prezime') || err.includes('lastName')) validationErrors.lastName = err;
        else if (err.includes('Telefon') || err.includes('phone')) validationErrors.phone = err;
        else if (err.includes('Lozinke se ne poklapaju') || err.includes('confirmPassword')) validationErrors.confirmPassword = err;
      });
      
      return {
        success: false,
        message: 'Molimo ispravite greške u formi',
        errors: validationErrors,
      };
    }
    
    return {
      success: false,
      message: 'Registracija neuspješna',
    };
  }
}