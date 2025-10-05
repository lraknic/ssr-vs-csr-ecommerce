export interface Product {
  id: number;
  categoryId: number;
  categoryName: string;
  categorySlug: string;
  name: string;
  slug: string;
  description?: string;
  price: number;
  brand?: string;
  specifications?: string;
  stockQuantity: number;
  isAvailable: boolean;
  createdAt: string;
  updatedAt: string;
  images: ProductImage[];
  primaryImageUrl?: string;
}

export interface ProductImage {
  id: number;
  imageUrl: string;
  altText?: string;
  displayOrder: number;
}

export const ProductSortBy = {
  Name: 'Name',
  Price: 'Price',
  CreatedAt: 'CreatedAt',
  Brand: 'Brand',
  StockQuantity: 'StockQuantity',
} as const;

export type ProductSortBy = keyof typeof ProductSortBy;

export const SortDirection = {
  Ascending: 'Ascending',
  Descending: 'Descending',
} as const;

export type SortDirection = keyof typeof SortDirection;

export interface ProductFilter {
  categoryId?: number;
  minPrice?: number;
  maxPrice?: number;
  brand?: string;
  isAvailable?: boolean;
  isFeatured?: boolean;
  searchTerm?: string;
  sortBy?: ProductSortBy;
  sortDirection?: SortDirection;
  page?: number;
  pageSize?: number;
}

export interface CreateProductDto {
  categoryId: number;
  name: string;
  description?: string;
  price: number;
  brand?: string;
  specifications?: string;
  stockQuantity: number;
  isAvailable: boolean;
}

export interface UpdateProductDto {
  categoryId: number;
  name: string;
  description?: string;
  price: number;
  brand?: string;
  specifications?: string;
  stockQuantity: number;
  isAvailable: boolean;
}

export interface FeaturedProduct {
  id: number;
  productId: number;
  displayOrder: number;
  product: Product;
}

export interface CreateFeaturedProductDto {
  productId: number;
  displayOrder?: number;
}