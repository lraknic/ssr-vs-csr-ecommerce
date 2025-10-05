import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ShoppingCart, Check, X } from 'lucide-react';
import { Product } from '../types/product';
import { Category } from '../types/category';
import { productService } from '../services/productService';
import { categoryService } from '../services/categoryService';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatPrice } from '../utils/helpers';
import Breadcrumb from '../components/navigation/Breadcrumb';

const ProductDetailPage = () => {
  const { categorySlug, productSlug } = useParams<{ 
    categorySlug: string; 
    productSlug: string; 
  }>();
  
  const [product, setProduct] = useState<Product | null>(null);
  const [category, setCategory] = useState<Category | null>(null);
  const [categoryHierarchy, setCategoryHierarchy] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  const { addItemToCart, cart } = useCart();
  const { isAuthenticated } = useAuth();

  const currentCartQuantity = product 
    ? cart?.items.find(item => item.product.id === product.id)?.quantity || 0
    : 0;

  const maxAvailableQuantity = product 
    ? Math.max(0, product.stockQuantity - currentCartQuantity)
    : 0;

  const isPlusDisabled = quantity >= maxAvailableQuantity;
  const isAddToCartDisabled = quantity > maxAvailableQuantity;


  useEffect(() => {
    const fetchProductData = async () => {
      if (!productSlug || !categorySlug) return;

      setLoading(true);
      setError('');

      try {
        const productData = await productService.getProductBySlug(productSlug);
        
        if (!productData) {
          setError('Proizvod nije pronađen');
          setLoading(false);
          return;
        }

        setProduct(productData);

        const categoryData = await categoryService.getCategoryBySlug(categorySlug);
        
        if (categoryData) {
          setCategory(categoryData);
          
          const allCategories = await categoryService.getAllCategories();
          const hierarchy = buildCategoryHierarchy(allCategories, categoryData);
          setCategoryHierarchy(hierarchy);
        }

      } catch (err) {
        setError('Greška pri učitavanju proizvoda');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchProductData();
  }, [productSlug, categorySlug]);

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

  const handleAddToCart = async () => {
    if (!product || !isAuthenticated) return;

    const success = await addItemToCart({
      productId: product.id,
      quantity: quantity
    });

    if (success) {
      setQuantity(1);
    }
  };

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

  const selectedImage = displayImages[selectedImageIndex] || displayImages[0];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {categoryHierarchy.length > 0 && (
        <Breadcrumb categoryHierarchy={categoryHierarchy} />
      )}

      <div className="mb-6">
        <Link
          to={`/${categorySlug}`}
          className="inline-flex items-center text-blue-600 hover:text-blue-800 text-sm"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Povratak na {category?.name || 'kategoriju'}
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-4">
          <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
            {selectedImage ? (
              <img
                src={selectedImage.imageUrl}
                alt={selectedImage.altText || product.name}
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
                <button
                  key={image.id}
                  onClick={() => setSelectedImageIndex(index)}
                  className={`border-2 rounded-lg overflow-hidden ${
                    selectedImageIndex === index 
                      ? 'border-blue-500' 
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  <img
                    src={image.imageUrl}
                    alt={image.altText || `${product.name} ${index + 1}`}
                    className="w-full h-20 object-contain bg-white"
                  />
                </button>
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
              <div className="flex items-center space-x-4">
                <label className="text-sm font-medium text-gray-700">Količina:</label>
                <div className="flex items-center border border-gray-300 rounded">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3 py-1 hover:bg-gray-100"
                  >
                    -
                  </button>
                  <span className="px-4 py-1 border-x border-gray-300">{quantity}</span>
                  <button
                    onClick={() => setQuantity(Math.min(maxAvailableQuantity, quantity + 1))}
                    className={`px-3 py-1 ${isPlusDisabled 
                      ? 'cursor-not-allowed opacity-50 bg-gray-100' 
                      : 'hover:bg-gray-100'
                    }`}
                    disabled={isPlusDisabled}
                  >
                    +
                  </button>
                </div>
              </div>

              {isAuthenticated ? (
                <button
                  onClick={handleAddToCart}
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
                <div className="space-y-2">
                  <Link
                    to="/prijava"
                    className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 flex items-center justify-center space-x-2"
                  >
                    <span>Prijavi se za dodavanje proizvoda u košaricu</span>
                  </Link>
                </div>
              )}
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
};

export default ProductDetailPage;