'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { orderService } from '@/services/orderService';
import { userAddressService } from '@/services/userAddressService';
import { getUser } from '@/lib/auth';
import { OrderStatus } from '@/utils/constants';

export async function createOrderAction(formData: FormData) {
  'use server';
  
  const user = await getUser();
  
  if (!user) {
    redirect('/prijava');
  }

  const deliveryAddressId = parseInt(formData.get('deliveryAddressId') as string);
  const paymentMethod = formData.get('paymentMethod') as string;
  const notes = formData.get('notes') as string || undefined;

  if (!deliveryAddressId || !paymentMethod) {
    return;
  }

  try {
    await orderService.createOrder({
      deliveryAddressId,
      paymentMethod,
      notes
    });

    revalidatePath('/kosarica');
  } catch (error) {
    console.error('Error creating order:', error);
    return;
  }

  redirect('/narudzba-uspjesna');
}

export async function updateOrderStatusAction(
  orderId: number, 
  newStatus: OrderStatus
): Promise<{ success: boolean; message: string }> {
  'use server';
  
  try {
    await orderService.updateOrderStatus(orderId, { orderStatus: newStatus });
    revalidatePath('/admin/narudzbe');
    
    return {
      success: true,
      message: 'Status narudžbe je uspješno ažuriran'
    };
  } catch (error: any) {
    console.error('Update order status error:', error);
    return { success: false, message: error.response?.data?.message || 'Greška pri ažuriranju statusa narudžbe' };
  }
}

export async function getUserAddresses() {
  const user = await getUser();
  
  if (!user) {
    return [];
  }

  try {
    return await userAddressService.getUserAddresses();
  } catch (error) {
    console.error('Error fetching user addresses:', error);
    return [];
  }
}