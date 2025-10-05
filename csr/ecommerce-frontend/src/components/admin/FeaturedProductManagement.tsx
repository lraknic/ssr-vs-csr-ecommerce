import { useState, useEffect } from 'react';
import { Plus, Star, ChevronUp, ChevronDown, X } from 'lucide-react';
import { FeaturedProduct } from '../../types/product';
import { featuredProductService } from '../../services/featuredProductService';
import { formatPrice } from '../../utils/helpers';
import FeaturedProductModal from './FeaturedProductModal';

const FeaturedProductManagement = () => {
  const [featuredProducts, setFeaturedProducts] = useState<FeaturedProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  
  const [lastDisplayOrder, setLastDisplayOrder] = useState<number>(0);
  const [showAddModal, setShowAddModal] = useState(false);

  const MAX_FEATURED_PRODUCTS = 8;

  useEffect(() => {
    loadFeaturedProducts();
  }, []);

  const loadFeaturedProducts = async () => {
    setLoading(true);
    setError('');
    try {
      const products = await featuredProductService.getFeaturedProducts();
      setFeaturedProducts(products);

      const maxDisplayOrder = featuredProducts.length > 0 
        ? Math.max(...featuredProducts.map(fp => fp.displayOrder))
        : 0;
      setLastDisplayOrder(maxDisplayOrder);
    } catch (error) {
      console.error('Greška pri učitavanju istaknutih proizvoda:', error);
      setError('Greška pri učitavanju istaknutih proizvoda');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAddModal = () => {
    setShowAddModal(true);
  };

  const handleCloseAddModal = () => {
    setShowAddModal(false);
  };

  const handleMoveUp = async (featuredProduct: FeaturedProduct) => {
    const currentIndex = featuredProducts.findIndex(fp => fp.id === featuredProduct.id);
    if (currentIndex <= 0) return;

    setError('');

    try {
      const prevFeaturedProduct = featuredProducts[currentIndex - 1];
      
      const orderMap = {
        [featuredProduct.id]: prevFeaturedProduct.displayOrder,
        [prevFeaturedProduct.id]: featuredProduct.displayOrder
      };

      await featuredProductService.reorderFeaturedProducts(orderMap);
      await loadFeaturedProducts();
    } catch (error: any) {
      setError(error.response?.data?.message || 'Greška pri promjeni redoslijeda');
    }
  };

  const handleMoveDown = async (featuredProduct: FeaturedProduct) => {
    const currentIndex = featuredProducts.findIndex(fp => fp.id === featuredProduct.id);
    if (currentIndex >= featuredProducts.length - 1) return;

    setError('');

    try {
      const nextFeaturedProduct = featuredProducts[currentIndex + 1];
      
      const orderMap = {
        [featuredProduct.id]: nextFeaturedProduct.displayOrder,
        [nextFeaturedProduct.id]: featuredProduct.displayOrder
      };

      await featuredProductService.reorderFeaturedProducts(orderMap);
      await loadFeaturedProducts();
    } catch (error: any) {
      setError(error.response?.data?.message || 'Greška pri promjeni redoslijeda');
    }
  };

  const handleRemoveFeaturedProduct = async (featuredProduct: FeaturedProduct) => {
    if (!window.confirm(`Jeste li sigurni da želite ukloniti "${featuredProduct.product.name}" iz istaknutih proizvoda?`)) {
      return;
    }

    setError('');

    try {
      await featuredProductService.removeFeaturedProduct(featuredProduct.id);
      await loadFeaturedProducts();
    } catch (error: any) {
      setError(error.response?.data?.message || 'Greška pri uklanjanju istaknutog proizvoda');
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Istaknuti proizvodi ({featuredProducts.length}/{MAX_FEATURED_PRODUCTS})</h2>
          <p className="text-gray-600 mt-1">Upravljanje istaknutim proizvodima na početnoj stranici</p>
        </div>
        
        <button
          onClick={handleOpenAddModal}
          disabled={featuredProducts.length >= MAX_FEATURED_PRODUCTS}
          className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Plus className="h-4 w-4" />
          <span>Dodaj istaknuti proizvod</span>
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}

      {!loading && featuredProducts.length === 0 ? (
        <div className="text-center py-12">
          <Star className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Nema istaknutih proizvoda</h3>
          <p className="text-gray-600 mb-4">Dodajte proizvode koji će se prikazivati na početnoj stranici.</p>
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-lg">
          <div className="divide-y divide-gray-200">
            {featuredProducts.map((featuredProduct, index) => (
              <div key={featuredProduct.id} className="p-4">
                <div className="flex items-center space-x-3">
                  <span className="text-sm font-medium text-gray-500 w-8">
                  #{index + 1}
                  </span>
                  <div className="flex-shrink-0">
                    <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
                      {featuredProduct.product.primaryImageUrl ? (
                        <img
                          src={featuredProduct.product.primaryImageUrl}
                          alt={featuredProduct.product.name}
                          className="w-full h-full object-contain rounded-lg"
                        />
                      ) : (
                        <span className="text-gray-500 text-xs">Nema slike</span>
                      )}
                    </div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-gray-900 truncate">{featuredProduct.product.name}</h3>
                    <p className="text-lg font-bold text-blue-600 mt-1">
                      {formatPrice(featuredProduct.product.price)}
                    </p>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleMoveUp(featuredProduct)}
                      disabled={index === 0}
                      className="p-2 text-gray-400 hover:text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                      title="Premjesti gore"
                    >
                      <ChevronUp className="h-4 w-4" />
                    </button>

                    <button
                      onClick={() => handleMoveDown(featuredProduct)}
                      disabled={index === featuredProducts.length - 1}
                      className="p-2 text-gray-400 hover:text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                      title="Premjesti dolje"
                    >
                      <ChevronDown className="h-4 w-4" />
                    </button>

                    <button
                      onClick={() => handleRemoveFeaturedProduct(featuredProduct)}
                      className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded transition-colors"
                      title="Ukloni iz istaknutih"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {showAddModal && (
        <FeaturedProductModal
          lastDisplayOrder={lastDisplayOrder}
          onClose={handleCloseAddModal}
          onfeaturedProductAdd={loadFeaturedProducts}
        />
      )}
    </div>
  );
};

export default FeaturedProductManagement;