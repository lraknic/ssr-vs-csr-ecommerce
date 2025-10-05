'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { userService } from '@/services/userService';
import { userAddressService } from '@/services/userAddressService';
import { orderService } from '@/services/orderService';
import { updateProfileSchema, addressSchema, changePasswordSchema } from '@/utils/validation';

export interface UpdateProfileState {
  success: boolean;
  message: string;
  errors?: Record<string, string>;
}

export interface AddressState {
  success: boolean;
  message: string;
  errors?: Record<string, string>;
}

export interface PasswordState {
  success: boolean;
  message: string;
  errors?: Record<string, string>;
}

export async function updateProfileAction(
  prevState: UpdateProfileState,
  formData: FormData
): Promise<UpdateProfileState> {
  const data = {
    firstName: formData.get('firstName') as string,
    lastName: formData.get('lastName') as string, 
    email: formData.get('email') as string,
    phone: formData.get('phone') as string || undefined,
  };

  try {
    const validatedData = await updateProfileSchema.validate(data, { abortEarly: false });
    await userService.updateProfile(validatedData);
    revalidatePath('/profil');
    
    return {
      success: true,
      message: 'Profil je uspješno ažuriran',
    };
  } catch (error: any) {
    console.error('Profile update error:', error);
    
    if (error.name === 'ValidationError') {
      const validationErrors: Record<string, string> = {};
      error.errors?.forEach((err: string) => {
        if (err.includes('Ime')) validationErrors.firstName = err;
        else if (err.includes('Prezime')) validationErrors.lastName = err;
        else if (err.includes('Email')) validationErrors.email = err;
        else if (err.includes('telefona')) validationErrors.phone = err;
      });
      
      return {
        success: false,
        message: 'Molimo ispravite greške u formi',
        errors: validationErrors,
      };
    }
    
    return {
      success: false,
      message: error.response?.data?.message || 'Greška pri ažuriranju profila',
    };
  }
}

export async function createAddressAction(
  prevState: AddressState,
  formData: FormData
): Promise<AddressState> {
  const data = {
    firstName: formData.get('firstName') as string,
    lastName: formData.get('lastName') as string,
    addressLine1: formData.get('addressLine1') as string,
    addressLine2: formData.get('addressLine2') as string || undefined,
    city: formData.get('city') as string,
    postalCode: formData.get('postalCode') as string,
    country: formData.get('country') as string,
    isDefault: formData.get('isDefault') === 'on',
    phone: formData.get('phone') as string
  };

  try {
    const validatedData = await addressSchema.validate(data, { abortEarly: false });
    await userAddressService.createAddress(validatedData);
    revalidatePath('/profil');
    
    return {
      success: true,
      message: 'Adresa je uspješno dodana',
    };
  } catch (error: any) {
    console.error('Address create error:', error);
    
    if (error.name === 'ValidationError') {
      const validationErrors: Record<string, string> = {};
      error.errors?.forEach((err: string) => {
        if (err.includes('Ime')) validationErrors.firstName = err;
        else if (err.includes('Prezime')) validationErrors.lastName = err;
        else if (err.includes('telefona')) validationErrors.phone = err;
        else if (err.includes('Adresa') && !err.includes('Dodatna')) validationErrors.addressLine1 = err;
        else if (err.includes('Dodatna')) validationErrors.addressLine2 = err;
        else if (err.includes('Grad')) validationErrors.city = err;
        else if (err.includes('Poštanski')) validationErrors.postalCode = err;
        else if (err.includes('Država')) validationErrors.country = err;
      });
      
      return {
        success: false,
        message: 'Molimo ispravite greške u formi',
        errors: validationErrors,
      };
    }
    
    return {
      success: false,
      message: error.response?.data?.message || 'Greška pri dodavanju adrese',
    };
  }
}

export async function updateAddressAction(
  prevState: AddressState,
  formData: FormData
): Promise<AddressState> {
  const addressId = parseInt(formData.get('addressId') as string);
  
  const data = {
    firstName: formData.get('firstName') as string,
    lastName: formData.get('lastName') as string,
    addressLine1: formData.get('addressLine1') as string,
    addressLine2: formData.get('addressLine2') as string || undefined,
    city: formData.get('city') as string,
    postalCode: formData.get('postalCode') as string,
    country: formData.get('country') as string,
    isDefault: formData.get('isDefault') === 'on',
    phone: formData.get('phone') as string
  };

  try {
    const validatedData = await addressSchema.validate(data, { abortEarly: false });
    await userAddressService.updateAddress(addressId, validatedData);
    revalidatePath('/profil');
    
    return {
      success: true,
      message: 'Adresa je uspješno ažurirana',
    };
  } catch (error: any) {
    console.error('Address update error:', error);
    
    if (error.name === 'ValidationError') {
      const validationErrors: Record<string, string> = {};
      error.errors?.forEach((err: string) => {
        if (err.includes('Ime')) validationErrors.firstName = err;
        else if (err.includes('Prezime')) validationErrors.lastName = err;
        else if (err.includes('telefona')) validationErrors.phone = err;
        else if (err.includes('Adresa') && !err.includes('Dodatna')) validationErrors.addressLine1 = err;
        else if (err.includes('Dodatna')) validationErrors.addressLine2 = err;
        else if (err.includes('Grad')) validationErrors.city = err;
        else if (err.includes('Poštanski')) validationErrors.postalCode = err;
        else if (err.includes('Država')) validationErrors.country = err;
      });
      
      return {
        success: false,
        message: 'Molimo ispravite greške u formi',
        errors: validationErrors,
      };
    }
    
    return {
      success: false,
      message: error.response?.data?.message || 'Greška pri ažuriranju adrese',
    };
  }
}

export async function changePasswordAction(
  prevState: PasswordState,
  formData: FormData
): Promise<PasswordState> {
  const data = {
    currentPassword: formData.get('currentPassword') as string,
    newPassword: formData.get('newPassword') as string,
    confirmNewPassword: formData.get('confirmNewPassword') as string,
  };

  try {
    const validatedData = await changePasswordSchema.validate(data, { abortEarly: false });
    await userService.changePassword(validatedData);
    
    return {
      success: true,
      message: 'Lozinka je uspješno promijenjena',
    };
  } catch (error: any) {
    console.error('Password change error:', error);
    
    if (error.name === 'ValidationError') {
      const validationErrors: Record<string, string> = {};
      error.errors?.forEach((err: string) => {
        if (err.includes('Trenutna')) validationErrors.currentPassword = err;
        else if (err.includes('Nova') && !err.includes('Potvrda')) validationErrors.newPassword = err;
        else if (err.includes('Potvrda') || err.includes('poklapaju')) validationErrors.confirmNewPassword = err;
      });
      
      return {
        success: false,
        message: 'Molimo ispravite greške u formi',
        errors: validationErrors,
      };
    }
    
    return {
      success: false,
      message: error.response?.data?.message || 'Greška pri promjeni lozinke',
    };
  }
}

export async function deleteAccountAction(): Promise<void> {
  'use server';
  
  try {
    const success = await userService.deleteAccount();
    
    if (success) {
      const cookieStore = await cookies();
      cookieStore.delete('authToken');
      
      redirect('/');
    } else {
      throw new Error('Failed to delete account');
    }
  } catch (error: any) {
    console.error('Delete account error:', error);
    throw new Error(error.response?.data?.message || 'Greška pri brisanju računa');
  }
}

export async function setDefaultAddressAction(addressId: number): Promise<void> {
  'use server';
  
  try {
    await userAddressService.setDefaultAddress(addressId);
    revalidatePath('/profil');
  } catch (error: any) {
    console.error('Set default address error:', error);
    throw new Error(error.response?.data?.message || 'Greška pri postavljanju zadane adrese');
  }
}

export async function deleteAddressAction(addressId: number): Promise<void> {
  'use server';
  
  try {
    await userAddressService.deleteAddress(addressId);
    revalidatePath('/profil');
  } catch (error: any) {
    console.error('Delete address error:', error);
    throw new Error(error.response?.data?.message || 'Greška pri brisanju adrese');
  }
}

export async function cancelOrderAction(orderId: number): Promise<void> {
  'use server';
  
  try {
    const message = await orderService.cancelOrder(orderId);
    
    if (!message) {
      throw new Error('Narudžbu nije moguće otkazati');
    }
    
    revalidatePath('/narudzbe');
    revalidatePath(`/narudzbe/${orderId}`);
  } catch (error: any) {
    console.error('Cancel order error:', error);
    throw new Error(error.response?.data?.message || 'Greška pri otkazivanju narudžbe');
  }
}