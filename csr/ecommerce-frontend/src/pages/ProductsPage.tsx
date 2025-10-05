import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Product, ProductFilter } from '../types/product';
import { PagedResult } from '../types/pagedResult';
import { productService } from '../services/productService';
import ProductList from '../components/products/ProductList';
import ProductFilterComponent from '../components/products/ProductFilter';
import ProductSort from '../components/products/ProductSort';
import PageSizeSelector from '../components/common/PageSizeSelector';
import Pagination from '../components/common/Pagination';

const ProductsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [productsData, setProductsData] = useState<PagedResult<Product>>({
    items: [],
    totalCount: 0,
    page: 1,
    pageSize: 12,
    totalPages: 0,
    hasPreviousPage: false,
    hasNextPage: false
  });
  const [brands, setBrands] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');

  const getFilterFromUrl = (): ProductFilter => {
    return {
      categoryId: searchParams.get('categoryId') ? parseInt(searchParams.get('categoryId')!) : undefined,
      minPrice: searchParams.get('minPrice') ? parseFloat(searchParams.get('minPrice')!) : undefined,
      maxPrice: searchParams.get('maxPrice') ? parseFloat(searchParams.get('maxPrice')!) : undefined,
      brand: searchParams.get('brand') || undefined,
      isAvailable: searchParams.get('isAvailable') ? searchParams.get('isAvailable') === 'true' : undefined,
      isFeatured: searchParams.get('isFeatured') ? searchParams.get('isFeatured') === 'true' : undefined,
      searchTerm: searchParams.get('pretraga') || undefined,
      sortBy: (searchParams.get('sortBy') as any) || 'CreatedAt',
      sortDirection: (searchParams.get('sortDirection') as any) || 'Descending',
      page: searchParams.get('page') ? parseInt(searchParams.get('page')!) : 1,
      pageSize: searchParams.get('pageSize') ? parseInt(searchParams.get('pageSize')!) : 12
    };
  };

  const [filter, setFilter] = useState<ProductFilter>(getFilterFromUrl());

  const updateUrl = (newFilter: ProductFilter) => {
    const newSearchParams = new URLSearchParams();
    
    if (newFilter.categoryId) newSearchParams.set('categoryId', newFilter.categoryId.toString());
    if (newFilter.minPrice) newSearchParams.set('minPrice', newFilter.minPrice.toString());
    if (newFilter.maxPrice) newSearchParams.set('maxPrice', newFilter.maxPrice.toString());
    if (newFilter.brand) newSearchParams.set('brand', newFilter.brand);
    if (newFilter.isAvailable !== undefined) newSearchParams.set('isAvailable', newFilter.isAvailable.toString());
    if (newFilter.isFeatured !== undefined) newSearchParams.set('isFeatured', newFilter.isFeatured.toString());
    if (newFilter.searchTerm) newSearchParams.set('pretraga', newFilter.searchTerm);
    if (newFilter.sortBy) newSearchParams.set('sortBy', newFilter.sortBy);
    if (newFilter.sortDirection) newSearchParams.set('sortDirection', newFilter.sortDirection);
    if (newFilter.page && newFilter.page > 1) newSearchParams.set('page', newFilter.page.toString());
    if (newFilter.pageSize && newFilter.pageSize !== 12) newSearchParams.set('pageSize', newFilter.pageSize.toString());

    setSearchParams(newSearchParams);
  };

  useEffect(() => {
    const urlFilter = getFilterFromUrl();
    setFilter(urlFilter);
  }, [searchParams]);

  useEffect(() => {
    const fetchBrands = async () => {
      try {
        const brandsData = await productService.getBrands(filter);
        setBrands(brandsData);
      } catch (err) {
        console.error('Greška pri učitavanju marki:', err);
      }
    };

    fetchBrands();
  }, [filter.categoryId, filter.minPrice, filter.maxPrice, filter.isAvailable, filter.searchTerm]);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      setError('');

      try {
        const productsResponse = await productService.getProducts(filter);
        setProductsData(productsResponse);
      } catch (err) {
        setError('Greška pri učitavanju proizvoda');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [filter]);

  const handleFilterChange = (newFilter: ProductFilter) => {
    const updatedFilter = { ...newFilter, page: 1 };
    setFilter(updatedFilter);
    updateUrl(updatedFilter);
  };

  const handleSortChange = (sortBy: any, sortDirection: any) => {
    const updatedFilter = {
      ...filter,
      sortBy,
      sortDirection,
      page: 1
    };
    setFilter(updatedFilter);
    updateUrl(updatedFilter);
  };

  const handlePageChange = (page: number) => {
    const updatedFilter = {
      ...filter,
      page
    };
    setFilter(updatedFilter);
    updateUrl(updatedFilter);
  };

  const handlePageSizeChange = (pageSize: number) => {
    const updatedFilter = {
      ...filter,
      pageSize,
      page: 1
    };
    setFilter(updatedFilter);
    updateUrl(updatedFilter);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">
          {filter.searchTerm ? `Rezultati pretrage za "${filter.searchTerm}"` : 'Svi proizvodi'}
        </h1>
        
        {filter.searchTerm && (
          <p className="text-gray-600 mt-2">
            Pronađeno {productsData.totalCount} proizvoda
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1">
          <ProductFilterComponent
            filter={filter}
            onFilterChange={handleFilterChange}
            brands={brands}
          />
        </div>

        <div className="lg:col-span-3">
          <div className="flex items-center gap-4 mb-6">
            <ProductSort
              sortBy={filter.sortBy || 'CreatedAt'}
              sortDirection={filter.sortDirection || 'Descending'}
              onSortChange={handleSortChange}
            />
            
            <PageSizeSelector
              pageSize={filter.pageSize || 12}
              onPageSizeChange={handlePageSizeChange}
            />
          </div>
          
          {loading ? (
            <div className="text-center py-8">Učitavanje...</div>
          ) : (
            <ProductList
              products={productsData.items} 
              loading={loading}
              error={error}
            />
          )}

          <Pagination
            currentPage={productsData.page}
            totalPages={productsData.totalPages}
            totalCount={productsData.totalCount}
            pageSize={productsData.pageSize}
            onPageChange={handlePageChange}
          />
        </div>
      </div>
    </div>
  );
};

export default ProductsPage;