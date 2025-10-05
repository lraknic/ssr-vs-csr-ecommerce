import { notFound } from 'next/navigation';
import Link from 'next/link';
import { categoryService } from '@/services/categoryService';
import { productService } from '@/services/productService';
import { Category } from '@/types/category';
import { PagedResult } from '@/types/pagedResult';
import { Product, ProductFilter } from '@/types/product';
import Breadcrumb from '@/components/navigation/Breadcrumb';
import ProductList from '@/components/products/ProductList';
import ProductFilterComponent from '@/components/products/ProductFilter';
import ProductSort from '@/components/products/ProductSort';
import PageSizeSelector from '@/components/common/PageSizeSelector';
import Pagination from '@/components/common/Pagination';
import type { Metadata } from 'next';

export async function generateMetadata({ params }: { params: Promise<{ categorySlug: string }> }): Promise<Metadata> {
  const { categorySlug } = await params;
  
  try {
    const category = await categoryService.getCategoryBySlug(categorySlug);
    
    if (!category) {
      return {
        title: 'Kategorija nije pronađena',
        description: 'Tražena kategorija ne postoji.'
      };
    }

    return {
      title: category.name,
      description: category.description
    };
  } catch (error) {
    return {
      title: 'Greška pri učitavanju kategorije',
      description: 'Došlo je do greške pri učitavanju podataka o kategoriji.',
    };
  }
}

interface CategoryPageProps {
  params: Promise<{
    categorySlug: string;
  }>;
  searchParams: Promise<{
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

function findCategoryBySlug(categories: Category[], slug: string): Category | null {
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
}

function findCategoryById(categories: Category[], id: number): Category | null {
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
}

function buildCategoryHierarchy(categories: Category[], currentCat: Category): Category[] {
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
}

async function CategoryPage({ params, searchParams }: CategoryPageProps) {
  const { categorySlug } = await params;
  const searchParamsData = await searchParams;

  const currentParams = new URLSearchParams(searchParamsData);
  const baseUrl = `/${categorySlug}`;

  const filter: ProductFilter = {
    sortBy: (searchParamsData.sortBy as any) || 'CreatedAt',
    sortDirection: (searchParamsData.sortDirection as any) || 'Descending',
    page: parseInt(searchParamsData.page || '1'),
    pageSize: parseInt(searchParamsData.pageSize || '12'),
  };

  if (searchParamsData.minPrice) filter.minPrice = parseFloat(searchParamsData.minPrice);
  if (searchParamsData.maxPrice) filter.maxPrice = parseFloat(searchParamsData.maxPrice);
  if (searchParamsData.brand) filter.brand = searchParamsData.brand;
  if (searchParamsData.isAvailable) filter.isAvailable = searchParamsData.isAvailable === 'true';

  let categories: Category[] = [];
  let currentCategory: Category | null = null;
  let foundCategory: Category | null = null;
  let categoryHierarchy: Category[] = [];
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
    categories = await categoryService.getAllCategories();
    foundCategory = findCategoryBySlug(categories, categorySlug);
  } catch (err) {
    error = 'Greška pri učitavanju kategorije';
    console.error('Category page error:', err);
  }

  if (!foundCategory) {
    notFound();
  }

  try {
    currentCategory = foundCategory;
    categoryHierarchy = buildCategoryHierarchy(categories, foundCategory);

    filter.categoryId = foundCategory.id;

    [productsData, brands] = await Promise.all([
      productService.getProducts(filter),
      productService.getBrands(filter)
    ]);
  } catch (err) {
    error = 'Greška pri učitavanju proizvoda';
    console.error('Category page error:', err);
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

        {currentCategory.subCategories && currentCategory.subCategories.length > 0 && (
          <div className="mt-6">
            <h3 className="text-lg font-medium text-gray-700 mb-3">Potkategorije:</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {currentCategory.subCategories.map((subCat) => (
                <Link
                  key={subCat.id}
                  href={`/${subCat.slug}`}
                  className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md hover:border-blue-300 transition-all duration-300"
                >
                  <h4 className="font-medium text-gray-900 mb-2">{subCat.name}</h4>
                  {subCat.description && (
                    <p className="text-sm text-gray-600 mb-2">{subCat.description}</p>
                  )}
                  {subCat.subCategories && subCat.subCategories.length > 0 && (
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

export default CategoryPage;