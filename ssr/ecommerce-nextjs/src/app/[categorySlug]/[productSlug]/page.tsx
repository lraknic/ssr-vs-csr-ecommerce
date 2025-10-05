import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image'
import { ArrowLeft, ShoppingCart, Check, X } from 'lucide-react';
import { productService } from '@/services/productService';
import { categoryService } from '@/services/categoryService';
import { Product } from '@/types/product';
import { Category } from '@/types/category';
import { formatPrice } from '@/utils/helpers';
import Breadcrumb from '@/components/navigation/Breadcrumb';
import { isAuthenticated } from '@/lib/auth';
import { addToCartAction, getCart } from '@/lib/cartActions';
import type { Metadata } from 'next';

export async function generateMetadata({ params }: { params: Promise<{ categorySlug: string; productSlug: string }> }): Promise<Metadata> {
  const { productSlug } = await params;
  
  try {
    const product = await productService.getProductBySlug(productSlug);
    
    if (!product) {
      return {
        title: 'Proizvod nije pronađen',
        description: 'Traženi proizvod ne postoji ili nije dostupan.',
      };
    }

    const description = product.description 
      ? `${product.description.substring(0, 150)}...`
      : `${product.name} po cijeni od ${formatPrice(product.price)}. ${product.brand ? `Marka: ${product.brand}.` : ''} Dostupno u TechStore.`;

    return {
      title: product.name,
      description: description,
      openGraph: {
        title: `${product.name} | TechStore`,
        description: description,
        type: 'website',
        locale: 'hr_HR',
      },
    };
  } catch (error) {
    return {
      title: 'Greška pri učitavanju proizvoda',
      description: 'Došlo je do greške pri učitavanju podataka o proizvodu.',
    };
  }
}

interface ProductDetailPageProps {
  params: Promise<{
    categorySlug: string;
    productSlug: string;
  }>;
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

async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { categorySlug, productSlug } = await params;

  let product: Product | null = null;
  let category: Category | null = null;
  let categoryHierarchy: Category[] = [];
  let error = '';

  try {
    product = await productService.getProductBySlug(productSlug);
  } catch (err) {
    error = 'Greška pri učitavanju proizvoda';
    console.error('Product detail page error:', err);
  }

  if (!product) {
    notFound();
  }

  const cart = await getCart();
  const currentCartQuantity = product 
    ? cart?.items.find(item => item.product.id === product.id)?.quantity || 0
    : 0;

  const maxAvailableQuantity = product 
    ? Math.max(0, product.stockQuantity - currentCartQuantity)
    : 0;

  const isAddToCartDisabled = maxAvailableQuantity === 0;

  try {
    category = await categoryService.getCategoryBySlug(categorySlug);
    
    if (category) {
      const allCategories = await categoryService.getAllCategories();
      categoryHierarchy = buildCategoryHierarchy(allCategories, category);
    }
  } catch (err) {
    error = 'Greška pri učitavanju kategorija';
    console.error('Product detail page error:', err);
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center text-red-600">{error}</div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center">Proizvod nije pronađen</div>
      </div>
    );
  }

  const displayImages = product.images && product.images.length > 0 
    ? product.images.sort((a, b) => a.displayOrder - b.displayOrder) 
    : [];

  const primaryImage = displayImages[0];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {categoryHierarchy.length > 0 && (
        <Breadcrumb categoryHierarchy={categoryHierarchy} />
      )}

      <div className="mb-6">
        <Link
          href={`/${categorySlug}`}
          className="inline-flex items-center text-blue-600 hover:text-blue-800 text-sm"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Povratak na {category?.name || 'kategoriju'}
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-4">
          <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
            {primaryImage ? (
              <Image
                src={primaryImage.imageUrl}
                priority={true}
                alt={primaryImage.altText || product.name}
                width={500}
                height={300}
                className="w-full h-96 object-contain bg-white"
              />
            ) : (
              <div className="w-full h-96 flex items-center justify-center bg-gray-200">
                <span className="text-gray-600">Nema slike</span>
              </div>
            )}
          </div>

          {displayImages.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {displayImages.map((image, index) => (
                <div
                  key={image.id}
                  className="border-2 border-gray-300 rounded-lg overflow-hidden"
                >
                  <Image
                    src={image.imageUrl}
                    priority={true}
                    alt={image.altText || `${product.name} ${index + 1}`}
                    width={500}
                    height={300}
                    className="w-full h-20 object-contain bg-white"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{product.name}</h1>
            {product.brand && (
              <p className="text-lg text-gray-600 mt-1">Brand: {product.brand}</p>
            )}
          </div>

          <div className="border-t border-b border-gray-200 py-4">
            <span className="text-3xl font-bold text-blue-600">
              {formatPrice(product.price)}
            </span>
          </div>

          <div>
            <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm ${
              product.isAvailable && product.stockQuantity > 0
                ? 'bg-green-100 text-green-800'
                : 'bg-red-100 text-red-800'
            }`}>
              {product.isAvailable && product.stockQuantity > 0 ? (
                <>
                  <Check className="h-4 w-4 mr-1" />
                  Dostupno ({product.stockQuantity} kom.)
                </>
              ) : (
                <>
                  <X className="h-4 w-4 mr-1" />
                  Nije dostupno
                </>
              )}
            </div>
          </div>

          {product.isAvailable && product.stockQuantity > 0 && (
            <div className="space-y-4">
              <form action={addToCartAction} className="space-y-4">
                <input type="hidden" name="productId" value={product.id} />
                
                <div className="flex items-center space-x-4">
                  <label htmlFor="quantity" className="text-sm font-medium text-gray-700">
                    Količina:
                  </label>
                  <div className="flex items-center border border-gray-300 rounded">
                    <input
                      type="number"
                      id="quantity"
                      name="quantity"
                      min="1"
                      max={maxAvailableQuantity}
                      defaultValue="1"
                      className="w-20 px-3 py-2 text-center border-0 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                {await isAuthenticated() ? (
                  <button
                    type="submit"
                    className={`w-full py-3 px-6 rounded-lg flex items-center justify-center space-x-2 ${
                      isAddToCartDisabled 
                        ? 'bg-gray-300 text-gray-600 cursor-not-allowed' 
                        : 'bg-blue-600 text-white hover:bg-blue-700 cursor-pointer'
                    }`}
                    disabled={isAddToCartDisabled}
                  >
                    <ShoppingCart className="h-5 w-5" />
                    <span>Dodaj u košaricu</span>
                  </button>
                ) : (
                  <Link
                    href="/prijava"
                    className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 flex items-center justify-center space-x-2 transition-colors"
                  >
                    <span>Prijavi se za dodavanje proizvoda u košaricu</span>
                  </Link>
                )}
              </form>
            </div>
          )}
        </div>
      </div>

      <div className="mt-12 space-y-8">
        {product.description && (
          <div>
            <h3 className="text-2xl font-bold text-gray-700 mb-4">Opis</h3>
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <p className="text-gray-600 leading-relaxed">{product.description}</p>
            </div>
          </div>
        )}

        {product.specifications && (
          <div>
            <h3 className="text-2xl font-bold text-gray-700 mb-4">Specifikacije</h3>
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <pre className="text-sm text-gray-600 whitespace-pre-wrap">
                {product.specifications}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ProductDetailPage;