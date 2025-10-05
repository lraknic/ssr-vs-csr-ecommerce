'use server';

import { revalidatePath } from 'next/cache';
import { categoryService } from '@/services/categoryService';
import { categorySchema } from '@/utils/validation';

export interface CategoryState {
  success: boolean;
  message: string;
  errors?: Record<string, string>;
}

export async function createCategoryAction(
  prevState: CategoryState,
  formData: FormData
): Promise<CategoryState> {
  const data = {
    name: formData.get('name') as string,
    description: formData.get('description') as string || undefined,
    parentCategoryId: formData.get('parentCategoryId') 
      ? parseInt(formData.get('parentCategoryId') as string) 
      : undefined,
  };

  try {
    const validatedData = await categorySchema.validate(data, { abortEarly: false });
    await categoryService.createCategory(validatedData);
    revalidatePath('/admin/kategorije');
    
    return {
      success: true,
      message: 'Kategorija je uspješno dodana',
    };
  } catch (error: any) {
    console.error('Category create error:', error);
    
    if (error.name === 'ValidationError') {
      const validationErrors: Record<string, string> = {};
      error.errors?.forEach((err: string) => {
        if (err.includes('Naziv')) validationErrors.name = err;
        else if (err.includes('Opis')) validationErrors.description = err;
        else if (err.includes('nadkategoriju')) validationErrors.parentCategoryId = err;
      });
      
      return {
        success: false,
        message: 'Molimo ispravite greške u formi',
        errors: validationErrors,
      };
    }
    
    return {
      success: false,
      message: error.response?.data?.message || 'Greška pri dodavanju kategorije',
    };
  }
}

export async function updateCategoryAction(
  prevState: CategoryState,
  formData: FormData
): Promise<CategoryState> {
  const categoryId = parseInt(formData.get('categoryId') as string);
  
  const data = {
    name: formData.get('name') as string,
    description: formData.get('description') as string || undefined,
    parentCategoryId: formData.get('parentCategoryId') 
      ? parseInt(formData.get('parentCategoryId') as string) 
      : undefined,
  };

  try {
    const validatedData = await categorySchema.validate(data, { abortEarly: false });
    await categoryService.updateCategory(categoryId, validatedData);
    revalidatePath('/admin/kategorije');
    
    return {
      success: true,
      message: 'Kategorija je uspješno ažurirana',
    };
  } catch (error: any) {
    console.error('Category update error:', error);
    
    if (error.name === 'ValidationError') {
      const validationErrors: Record<string, string> = {};
      error.errors?.forEach((err: string) => {
        if (err.includes('Naziv')) validationErrors.name = err;
        else if (err.includes('Opis')) validationErrors.description = err;
        else if (err.includes('nadkategoriju')) validationErrors.parentCategoryId = err;
      });
      
      return {
        success: false,
        message: 'Molimo ispravite greške u formi',
        errors: validationErrors,
      };
    }
    
    return {
      success: false,
      message: error.response?.data?.message || 'Greška pri ažuriranju kategorije',
    };
  }
}

export async function deleteCategoryAction(categoryId: number): Promise<void> {
  'use server';
  
  try {
    await categoryService.deleteCategory(categoryId);
    revalidatePath('/admin/kategorije');
  } catch (error: any) {
    console.error('Delete category error:', error);
    throw new Error(error.response?.data?.message || 'Greška pri brisanju kategorije');
  }
}