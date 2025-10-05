import api from './api';
import { Product, ProductFilter, CreateProductDto, UpdateProductDto } from '../types/product';
import { PagedResult } from '../types/pagedResult';
import { ENDPOINTS } from '../utils/constants';

export const productService = {
  async getProducts(filter: ProductFilter = {}): Promise<PagedResult<Product>> {
    const params = new URLSearchParams();
    
    if (filter.categoryId) params.append('CategoryId', filter.categoryId.toString());
    if (filter.minPrice !== undefined) params.append('MinPrice', filter.minPrice.toString());
    if (filter.maxPrice !== undefined) params.append('MaxPrice', filter.maxPrice.toString());
    if (filter.brand) params.append('Brand', filter.brand);
    if (filter.isAvailable !== undefined) params.append('IsAvailable', filter.isAvailable.toString());
    if (filter.searchTerm) params.append('SearchTerm', filter.searchTerm);
    if (filter.sortBy !== undefined) params.append('SortBy', filter.sortBy.toString());
    if (filter.sortDirection !== undefined) params.append('SortDirection', filter.sortDirection.toString());
    if (filter.page) params.append('Page', filter.page.toString());
    if (filter.pageSize) params.append('PageSize', filter.pageSize.toString());

    try {
      const response = await api.get<PagedResult<Product>>(ENDPOINTS.PRODUCTS, {
        params: filter
      });
      return response.data;
    } catch (error) {
      console.error('Greška pri dohvaćanju proizvoda:', error);
      return {
        items: [],
        totalCount: 0,
        page: 1,
        pageSize: 10,
        totalPages: 0,
        hasPreviousPage: false,
        hasNextPage: false,
      };
    }
  },

  async getProductById(id: number): Promise<Product | null> {
    try {
      const response = await api.get<Product>(`${ENDPOINTS.PRODUCTS}/${id}`);
      return response.data;
    } catch (error) {
      console.error('Greška pri dohvaćanju proizvoda:', error);
      return null;
    }
  },

  async getProductBySlug(slug: string): Promise<Product | null> {
    const response = await api.get<Product>(`${ENDPOINTS.PRODUCTS}/slug/${slug}`);
    return response.data;
  },

  async getBrands(filter: ProductFilter = {}): Promise<string[]> {
    const params = new URLSearchParams();
    
    if (filter.categoryId) params.append('CategoryId', filter.categoryId.toString());
    if (filter.minPrice !== undefined) params.append('MinPrice', filter.minPrice.toString());
    if (filter.maxPrice !== undefined) params.append('MaxPrice', filter.maxPrice.toString());
    if (filter.isAvailable !== undefined) params.append('IsAvailable', filter.isAvailable.toString());

    const response = await api.get(`/products/brands?${params.toString()}`);
    return response.data;
  },

  async createProduct(productData: CreateProductDto): Promise<Product> {
    const response = await api.post<Product>(ENDPOINTS.PRODUCTS, productData);
    return response.data;
  },

  async updateProduct(id: number, productData: UpdateProductDto): Promise<Product> {
    const response = await api.put<Product>(`${ENDPOINTS.PRODUCTS}/${id}`, productData);
    return response.data;
  },

  async deleteProduct(id: number): Promise<void> {
    await api.delete(`${ENDPOINTS.PRODUCTS}/${id}`);
  }
};