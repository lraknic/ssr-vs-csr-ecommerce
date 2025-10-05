'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { cartService } from '@/services/cartService';
import { getUser } from '@/lib/auth';

export async function addToCartAction(formData: FormData) {
  'use server';
  
  const user = await getUser();
  
  if (!user) {
    redirect('/prijava');
  }

  const productId = parseInt(formData.get('productId') as string);
  const quantity = parseInt(formData.get('quantity') as string);

  if (!productId || !quantity || quantity < 1) {
    return;
  }

  try {
    await cartService.addItemToCart(user.id, {
      productId,
      quantity
    });

    revalidatePath('/');
    revalidatePath('/kosarica');
  } catch (error) {
    console.error('Error adding to cart:', error);
  }
}

export async function updateCartItemAction(formData: FormData) {
  'use server';
  
  const user = await getUser();
  
  if (!user) {
    redirect('/prijava');
  }

  const productId = parseInt(formData.get('productId') as string);
  const quantity = parseInt(formData.get('quantity') as string);

  if (!productId || quantity < 0) {
    return;
  }

  try {
    if (quantity === 0) {
      await cartService.removeItemFromCart(user.id, productId);
    } else {
      await cartService.updateCartItem(user.id, productId, quantity);
    }

    revalidatePath('/kosarica');
  } catch (error) {
    console.error('Error updating cart item:', error);
  }
}

export async function removeFromCartAction(formData: FormData) {
  'use server';
  
  const user = await getUser();
  
  if (!user) {
    redirect('/prijava');
  }

  const productId = parseInt(formData.get('productId') as string);

  if (!productId) {
    return;
  }

  try {
    await cartService.removeItemFromCart(user.id, productId);
    revalidatePath('/kosarica');
  } catch (error) {
    console.error('Error removing from cart:', error);
  }
}

export async function clearCartAction() {
  'use server';
  
  const user = await getUser();
  
  if (!user) {
    redirect('/prijava');
  }

  try {
    await cartService.clearCart(user.id);
    revalidatePath('/kosarica');
  } catch (error) {
    console.error('Error clearing cart:', error);
  }
}

export async function getCartCount(): Promise<number> {
  const user = await getUser();
  
  if (!user) {
    return 0;
  }

  try {
    const cart = await cartService.getCart(user.id);
    const itemCount = cart?.items.reduce((total, item) => total + item.quantity, 0) || 0;
    
    return itemCount;
  } catch (error) {
    console.error('Error fetching cart count:', error);
    return 0;
  }
}

export async function getCart() {
  const user = await getUser();
  
  if (!user) {
    return null;
  }

  try {
    return await cartService.getCart(user.id);
  } catch (error) {
    console.error('Error fetching cart:', error);
    return null;
  }
}