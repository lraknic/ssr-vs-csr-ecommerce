'use server';

import { revalidatePath } from 'next/cache';
import { userService } from '@/services/userService';
import { UserType } from '@/utils/constants';

export async function toggleUserStatusAction(userId: number, isDisabled: boolean) {
  'use server';
  
  try {
    if (isDisabled) {
      await userService.enableUser(userId);
    } else {
      await userService.disableUser(userId);
    }
    
    revalidatePath('/admin/korisnici');
    return { success: true, message: isDisabled ? 'Korisnik je uspješno aktiviran' : 'Korisnik je uspješno deaktiviran' };
  } catch (error: any) {
    console.error('Toggle user status error:', error);
    return { success: false, message: error.response?.data?.message || 'Greška pri mijenjanju statusa korisnika' };
  }
}

export async function changeUserTypeAction(userId: number, userType: UserType) {
  'use server';
  
  try {
    await userService.changeUserType(userId, { userType });
    
    revalidatePath('/admin/korisnici');
    return { success: true, message: 'Tip korisnika je uspješno ažuriran' };
  } catch (error: any) {
    console.error('Change user type error:', error);
    return { success: false, message: error.response?.data?.message || 'Greška pri ažuriranju tipa korisnika' };
  }
}