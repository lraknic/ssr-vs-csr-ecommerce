'use server';

import { revalidatePath } from 'next/cache';
import { featuredProductService } from '@/services/featuredProductService';
import { productService } from '@/services/productService';
import { CreateFeaturedProductDto, FeaturedProduct, Product } from '@/types/product';

export interface FeaturedProductState {
  success: boolean;
  message: string;
  errors?: Record<string, string>;
}

export async function getFeaturedProducts(): Promise<FeaturedProduct[]> {
  try {
    return await featuredProductService.getFeaturedProducts();
  } catch (error) {
    console.error('Featured products fetch error:', error);
    return [];
  }
}

export async function searchProducts(searchTerm: string): Promise<Product[]> {
  try {
    const result = await productService.getProducts({
      isFeatured: false,
      searchTerm: searchTerm,
      page: 1,
      pageSize: 20,
      sortBy: 'CreatedAt',
      sortDirection: 'Descending'
    });
    return result.items;
  } catch (error) {
    console.error('Product search error:', error);
    return [];
  }
}

export async function createFeaturedProductAction(
  prevState: FeaturedProductState,
  formData: FormData
): Promise<FeaturedProductState> {
  const data = {
    productId: parseInt(formData.get('productId') as string) || 0,
    displayOrder: parseInt(formData.get('displayOrder') as string) || 1,
  };

  if (data.productId === 0) {
    return {
      success: false,
      message: 'Molimo odaberite proizvod',
      errors: { productId: 'Proizvod je obavezan' }
    };
  }

  try {
    await featuredProductService.addFeaturedProduct(data);
    revalidatePath('/admin/istaknuti-proizvodi');
    revalidatePath('/');
    
    return {
      success: true,
      message: 'Istaknuti proizvod je uspješno dodan',
    };
  } catch (error: any) {
    console.error('Featured product create error:', error);
    
    return {
      success: false,
      message: error.response?.data?.message || 'Greška pri dodavanju istaknutog proizvoda',
    };
  }
}

export async function deleteFeaturedProductAction(featuredProductId: number): Promise<void> {
  'use server';
  
  try {
    await featuredProductService.removeFeaturedProduct(featuredProductId);
    revalidatePath('/admin/istaknuti-proizvodi');
    revalidatePath('/');
  } catch (error: any) {
    console.error('Delete featured product error:', error);
    throw new Error(error.response?.data?.message || 'Greška pri brisanju istaknutog proizvoda');
  }
}

export async function reorderFeaturedProductsAction(
  orderMap: { [featuredProductId: number]: number }
): Promise<void> {
  'use server';
  
  try {
    await featuredProductService.reorderFeaturedProducts(orderMap);
    revalidatePath('/admin/istaknuti-proizvodi');
    revalidatePath('/');
  } catch (error: any) {
    console.error('Reorder featured products error:', error);
    throw new Error(error.response?.data?.message || 'Greška pri mijenjanju redoslijeda istaknutih proizvoda');
  }
}

export async function createFeaturedProduct(createDto: CreateFeaturedProductDto): Promise<void> {
  const formData = new FormData();
  formData.append('productId', createDto.productId.toString());
  formData.append('displayOrder', (createDto.displayOrder ?? 1).toString());
  
  const result = await createFeaturedProductAction({ success: false, message: '' }, formData);
  
  if (!result.success) {
    throw new Error(result.message);
  }
}