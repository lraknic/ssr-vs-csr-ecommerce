import { productService } from '@/services/productService';
import { PagedResult } from '@/types/pagedResult';
import { Product, ProductFilter } from '@/types/product';
import ProductList from '@/components/products/ProductList';
import ProductFilterComponent from '@/components/products/ProductFilter';
import ProductSort from '@/components/products/ProductSort';
import PageSizeSelector from '@/components/common/PageSizeSelector';
import Pagination from '@/components/common/Pagination';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Svi proizvodi',
  description: 'Pregledajte naš potpuni katalog informatičkih proizvoda.',
};

interface ProductsPageProps {
  searchParams: Promise<{
    pretraga?: string;
    page?: string;
    pageSize?: string;
    sortBy?: string;
    sortDirection?: string;
    minPrice?: string;
    maxPrice?: string;
    brand?: string;
    isAvailable?: string;
  }>;
}

async function ProductsPage({ searchParams }: ProductsPageProps) {
  const searchParamsData = await searchParams;
  
  const currentParams = new URLSearchParams(searchParamsData);
  const baseUrl = '/proizvodi';

  const searchTerm = searchParamsData.pretraga || '';

  const filter: ProductFilter = {
    sortBy: (searchParamsData.sortBy as any) || 'CreatedAt',
    sortDirection: (searchParamsData.sortDirection as any) || 'Descending',
    page: parseInt(searchParamsData.page || '1'),
    pageSize: parseInt(searchParamsData.pageSize || '12'),
    searchTerm: searchTerm
  };

  if (searchParamsData.minPrice) filter.minPrice = parseFloat(searchParamsData.minPrice);
  if (searchParamsData.maxPrice) filter.maxPrice = parseFloat(searchParamsData.maxPrice);
  if (searchParamsData.brand) filter.brand = searchParamsData.brand;
  if (searchParamsData.isAvailable) filter.isAvailable = searchParamsData.isAvailable === 'true';

  let productsData: PagedResult<Product> = {
    items: [],
    totalCount: 0,
    page: 1,
    pageSize: 12,
    totalPages: 0,
    hasPreviousPage: false,
    hasNextPage: false
  };
  let brands: string[] = [];
  let error = '';

  try {
    [productsData, brands] = await Promise.all([
      productService.getProducts(filter),
      productService.getBrands(filter)
    ]);
  } catch (err) {
    error = 'Greška pri učitavanju proizvoda';
    console.error('Products page error:', err);
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center text-red-600">{error}</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">
          {searchTerm ? `Rezultati pretrage za "${searchTerm}"` : 'Svi proizvodi'}
        </h1>
        
        {searchTerm && (
          <p className="text-gray-600 mt-2">
            Pronađeno {productsData.totalCount} proizvoda
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1">
          <ProductFilterComponent
            filter={filter}
            brands={brands}
            baseUrl={baseUrl}
          />
        </div>

        <div className="lg:col-span-3">
          <div className="flex items-center gap-4 mb-6">
            <ProductSort
              sortBy={filter.sortBy || 'CreatedAt'}
              sortDirection={filter.sortDirection || 'Descending'}
              baseUrl={baseUrl}
              currentParams={currentParams}
            />
            
            <PageSizeSelector
              pageSize={filter.pageSize || 12}
              baseUrl={baseUrl}
              currentParams={currentParams}
            />
          </div>
          
          <ProductList
            products={productsData.items}
            loading={false}
            error=""
          />

          <Pagination
            currentPage={productsData.page}
            totalPages={productsData.totalPages}
            totalCount={productsData.totalCount}
            pageSize={productsData.pageSize}
            baseUrl={baseUrl}
            currentParams={currentParams}
            itemType="proizvoda"
          />
        </div>
      </div>
    </div>
  );
}

export default ProductsPage;