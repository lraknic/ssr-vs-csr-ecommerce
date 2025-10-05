import { useState, useEffect } from 'react';
import { Navigate, useParams, Link } from 'react-router-dom';
import { Category } from '../types/category';
import { Product, ProductFilter } from '../types/product';
import { PagedResult } from '../types/pagedResult';
import { categoryService } from '../services/categoryService';
import { productService } from '../services/productService';
import Breadcrumb from '../components/navigation/Breadcrumb';
import ProductList from '../components/products/ProductList';
import ProductFilterComponent from '../components/products/ProductFilter';
import ProductSort from '../components/products/ProductSort';
import PageSizeSelector from '../components/common/PageSizeSelector';
import Pagination from '../components/common/Pagination';

const CategoryPage = () => {
  const { categorySlug } = useParams<{ categorySlug: string }>();
  const [currentCategory, setCurrentCategory] = useState<Category | null>(null);
  const [categoryHierarchy, setCategoryHierarchy] = useState<Category[]>([]);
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
  const [productsLoading, setProductsLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [productsError, setProductsError] = useState<string>('');
  const [notFound, setNotFound] = useState(false);

  const [filter, setFilter] = useState<ProductFilter>({
    sortBy: 'CreatedAt',
    sortDirection: 'Descending',
    page: 1,
    pageSize: 12
  });

  useEffect(() => {
    const fetchCategory = async () => {
      if (!categorySlug) return;

      setLoading(true);
      setError('');
      setNotFound(false);

      try {
        const categories = await categoryService.getAllCategories();

        const foundCategory = findCategoryBySlug(categories, categorySlug);
        
        if (!foundCategory) {
          setNotFound(true);
          setLoading(false);
          return;
        }

        setCurrentCategory(foundCategory);

        setFilter(prev => ({
          ...prev,
          categoryId: foundCategory.id,
          page: 1
        }));

        const hierarchy = buildCategoryHierarchy(categories, foundCategory);
        setCategoryHierarchy(hierarchy);

      } catch (err) {
        setError('Greška pri učitavanju kategorije');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchCategory();
  }, [categorySlug]);

  useEffect(() => {
    const fetchBrands = async () => {
      if (!filter.categoryId) return;

      try {
        const brandsData = await productService.getBrands(filter);
        setBrands(brandsData);
      } catch (err) {
        console.error('Greška pri učitavanju marki:', err);
      }
    };

    fetchBrands();
  }, [filter.categoryId, filter.minPrice, filter.maxPrice, filter.isAvailable]);

  useEffect(() => {
    const fetchProducts = async () => {
      if (!currentCategory || !filter.categoryId) return;

      setProductsLoading(true);
      setProductsError('');

      try {
        const productsResponse = await productService.getProducts(filter);
        setProductsData(productsResponse);
      } catch (err) {
        setProductsError('Greška pri učitavanju proizvoda');
        console.error(err);
      } finally {
        setProductsLoading(false);
      }
    };

    fetchProducts();
  }, [currentCategory, filter]);

  const handleFilterChange = (newFilter: ProductFilter) => {
    setFilter({ ...newFilter, page: 1 });
  };

  const handleSortChange = (sortBy: any, sortDirection: any) => {
    setFilter(prev => ({
      ...prev,
      sortBy,
      sortDirection,
      page: 1
    }));
  };

  const handlePageChange = (page: number) => {
    setFilter(prev => ({
      ...prev,
      page
    }));
  };

  const handlePageSizeChange = (pageSize: number) => {
    setFilter(prev => ({
      ...prev,
      pageSize,
      page: 1
    }));
  };

  const findCategoryBySlug = (categories: Category[], slug: string): Category | null => {
    const searchInCategory = (category: Category): Category | null => {
      if (category.slug === slug) {
        return category;
      }
      
      for (const subCategory of category.subCategories) {
        const found = searchInCategory(subCategory);
        if (found) {
          return found;
        }
      }
      
      return null;
    };

    for (const category of categories) {
      if (!category.parentCategoryId) {
        const found = searchInCategory(category);
        if (found) {
          return found;
        }
      }
    }
    
    return null;
  };

  const buildCategoryHierarchy = (categories: Category[], currentCat: Category): Category[] => {
    const hierarchy: Category[] = [currentCat];

    const addParentToHierarchy = (category: Category) => {
      if (category.parentCategoryId) {
        const parentCategory = findCategoryById(categories, category.parentCategoryId);
        if (parentCategory) {
          hierarchy.push(parentCategory);
          addParentToHierarchy(parentCategory);
        }
      }
    };

    addParentToHierarchy(currentCat);
    return hierarchy;
  };

  const findCategoryById = (categories: Category[], id: number): Category | null => {
    const searchInCategory = (category: Category): Category | null => {
      if (category.id === id) {
        return category;
      }
      
      for (const subCategory of category.subCategories) {
        const found = searchInCategory(subCategory);
        if (found) {
          return found;
        }
      }
      
      return null;
    };

    for (const category of categories) {
      if (!category.parentCategoryId) {
        const found = searchInCategory(category);
        if (found) {
          return found;
        }
      }
    }
    
    return null;
  };

  if (notFound) {
    return <Navigate to="/404" replace />;
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center">Učitavanje...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center text-red-600">{error}</div>
      </div>
    );
  }

  if (!currentCategory) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center">Kategorija nije pronađena</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <Breadcrumb categoryHierarchy={categoryHierarchy} />

      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">{currentCategory.name}</h1>
        
        {currentCategory.description && (
          <p className="text-gray-600 mt-2">{currentCategory.description}</p>
        )}

        {currentCategory.subCategories.length > 0 && (
          <div className="mt-6">
            <h3 className="text-lg font-medium text-gray-700 mb-3">Potkategorije:</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {currentCategory.subCategories.map((subCat) => (
                <Link
                  key={subCat.id}
                  to={`/${subCat.slug}`}
                  className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md hover:border-blue-300 transition-all duration-300"
                >
                  <h4 className="font-medium text-gray-900 mb-2">{subCat.name}</h4>
                  {subCat.description && (
                    <p className="text-sm text-gray-600 mb-2">{subCat.description}</p>
                  )}
                  {subCat.subCategories.length > 0 && (
                    <span className="text-xs text-blue-600">
                      {subCat.subCategories.length} {subCat.subCategories.length === 1 ? 'potkategorija' : 'potkategorije'}
                    </span>
                  )}
                </Link>
              ))}
            </div>
          </div>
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
          
          <ProductList
            products={productsData.items} 
            loading={productsLoading}
            error={productsError}
          />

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

export default CategoryPage;