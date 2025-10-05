export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  parentCategoryId?: number;
  parentCategoryName?: string;
  createdAt: string;
  updatedAt: string;
  productCount: number;
  subCategories: Category[];
}

export interface CreateCategoryDto {
  name: string;
  description?: string;
  parentCategoryId?: number;
}

export interface UpdateCategoryDto {
  name: string;
  description?: string;
  parentCategoryId?: number;
}