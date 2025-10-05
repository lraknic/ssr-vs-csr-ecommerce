'use server';

import { revalidatePath } from 'next/cache';
import { productService } from '@/services/productService';
import { productImageService } from '@/services/productImageService';
import { productSchema } from '@/utils/validation';

export interface ProductState {
  success: boolean;
  message: string;
  errors?: Record<string, string>;
}

export interface ImageUploadState {
  success: boolean;
  message: string;
  errors?: Record<string, string>;
}

export async function createProductAction(
  prevState: ProductState,
  formData: FormData
): Promise<ProductState> {
  const data = {
    categoryId: parseInt(formData.get('categoryId') as string) || 0,
    name: formData.get('name') as string,
    description: formData.get('description') as string || undefined,
    price: parseFloat(formData.get('price') as string) || 0,
    brand: formData.get('brand') as string || undefined,
    specifications: formData.get('specifications') as string || undefined,
    stockQuantity: parseInt(formData.get('stockQuantity') as string) || 0,
    isAvailable: formData.get('isAvailable') === 'on',
  };

  try {
    const validatedData = await productSchema.validate(data, { abortEarly: false });
    await productService.createProduct(validatedData);
    revalidatePath('/admin/proizvodi');
    
    return {
      success: true,
      message: 'Proizvod je uspješno dodan',
    };
  } catch (error: any) {
    console.error('Product create error:', error);
    
    if (error.name === 'ValidationError') {
      const validationErrors: Record<string, string> = {};
      error.errors?.forEach((err: string) => {
        if (err.includes('Kategorija')) validationErrors.categoryId = err;
        else if (err.includes('Naziv')) validationErrors.name = err;
        else if (err.includes('Opis')) validationErrors.description = err;
        else if (err.includes('Cijena')) validationErrors.price = err;
        else if (err.includes('Marka')) validationErrors.brand = err;
        else if (err.includes('Specifikacije')) validationErrors.specifications = err;
        else if (err.includes('Količina')) validationErrors.stockQuantity = err;
      });
      
      return {
        success: false,
        message: 'Molimo ispravite greške u formi',
        errors: validationErrors,
      };
    }
    
    return {
      success: false,
      message: error.response?.data?.message || 'Greška pri dodavanju proizvoda',
    };
  }
}

export async function updateProductAction(
  prevState: ProductState,
  formData: FormData
): Promise<ProductState> {
  const productId = parseInt(formData.get('productId') as string);
  
  const data = {
    categoryId: parseInt(formData.get('categoryId') as string) || 0,
    name: formData.get('name') as string,
    description: formData.get('description') as string || undefined,
    price: parseFloat(formData.get('price') as string) || 0,
    brand: formData.get('brand') as string || undefined,
    specifications: formData.get('specifications') as string || undefined,
    stockQuantity: parseInt(formData.get('stockQuantity') as string) || 0,
    isAvailable: formData.get('isAvailable') === 'on',
  };

  try {
    const validatedData = await productSchema.validate(data, { abortEarly: false });
    await productService.updateProduct(productId, validatedData);
    revalidatePath('/admin/proizvodi');
    
    return {
      success: true,
      message: 'Proizvod je uspješno ažuriran',
    };
  } catch (error: any) {
    console.error('Product update error:', error);
    
    if (error.name === 'ValidationError') {
      const validationErrors: Record<string, string> = {};
      error.errors?.forEach((err: string) => {
        if (err.includes('Kategorija')) validationErrors.categoryId = err;
        else if (err.includes('Naziv')) validationErrors.name = err;
        else if (err.includes('Opis')) validationErrors.description = err;
        else if (err.includes('Cijena')) validationErrors.price = err;
        else if (err.includes('Marka')) validationErrors.brand = err;
        else if (err.includes('Specifikacije')) validationErrors.specifications = err;
        else if (err.includes('Količina')) validationErrors.stockQuantity = err;
      });
      
      return {
        success: false,
        message: 'Molimo ispravite greške u formi',
        errors: validationErrors,
      };
    }
    
    return {
      success: false,
      message: error.response?.data?.message || 'Greška pri ažuriranju proizvoda',
    };
  }
}

export async function deleteProductAction(productId: number): Promise<void> {
  'use server';
  
  try {
    await productService.deleteProduct(productId);
    revalidatePath('/admin/proizvodi');
  } catch (error: any) {
    console.error('Delete product error:', error);
    throw new Error(error.response?.data?.message || 'Greška pri brisanju proizvoda');
  }
}

export async function uploadProductImagesAction(
  prevState: ImageUploadState,
  formData: FormData
): Promise<ImageUploadState> {
  const productId = parseInt(formData.get('productId') as string);
  const files = formData.getAll('images') as File[];
  const altTexts = formData.getAll('altTexts') as string[];
  const startDisplayOrder = parseInt(formData.get('startDisplayOrder') as string) || 1;

  if (!files || files.length === 0) {
    return {
      success: false,
      message: 'Nema odabranih slika za upload',
    };
  }

  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
  const maxSize = 5 * 1024 * 1024;

  for (const file of files) {
    if (!allowedTypes.includes(file.type.toLowerCase())) {
      return {
        success: false,
        message: `Neispravna vrsta datoteke za ${file.name}. Dozvoljeni su samo JPEG, PNG, GIF i WebP formati.`,
      };
    }
    
    if (file.size > maxSize) {
      return {
        success: false,
        message: `Datoteka ${file.name} je prevelika. Maksimalna veličina je 5MB.`,
      };
    }
  }

  try {
    await productImageService.uploadMultipleImages(
      productId,
      files,
      altTexts.length > 0 ? altTexts : undefined,
      startDisplayOrder
    );
    
    revalidatePath('/admin/proizvodi');
    
    return {
      success: true,
      message: `Uspješno dodano ${files.length} slika`,
    };
  } catch (error: any) {
    console.error('Image upload error:', error);
    
    return {
      success: false,
      message: error.response?.data?.message || 'Greška pri uploadu slika',
    };
  }
}

export async function deleteProductImageAction(productId: number, imageId: number): Promise<void> {
  'use server';
  
  try {
    await productImageService.deleteProductImage(productId, imageId);
    revalidatePath('/admin/proizvodi');
  } catch (error: any) {
    console.error('Delete product image error:', error);
    throw new Error(error.response?.data?.message || 'Greška pri brisanju slike');
  }
}

export async function reorderProductImagesAction(
  productId: number,
  imageOrderMap: { [imageId: number]: number }
): Promise<void> {
  'use server';
  
  try {
    await productImageService.reorderImages(productId, imageOrderMap);
    revalidatePath('/admin/proizvodi');
  } catch (error: any) {
    console.error('Reorder images error:', error);
    throw new Error(error.response?.data?.message || 'Greška pri mijenjanju redoslijeda slika');
  }
}