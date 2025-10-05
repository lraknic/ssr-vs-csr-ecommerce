'use client';

import Image from 'next/image'
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { X, Search} from 'lucide-react';
import { CreateFeaturedProductDto, Product } from '@/types/product';
import { formatPrice } from '@/utils/helpers';
import { 
  searchProducts, 
  createFeaturedProduct 
} from '@/lib/featuredProductActions';

export default function FeaturedProductModal() {
  const router = useRouter();
  const [error, setError] = useState<string>('');
  
  const [availableProducts, setAvailableProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProductId, setSelectedProductId] = useState<number | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    loadAvailableProducts();
  }, []);

  const loadAvailableProducts = async (search: string = '') => {
    setProductsLoading(true);
    try {
      const searchResults = await searchProducts(search);
      setAvailableProducts(searchResults);
    } catch (error) {
      console.error('Greška pri učitavanju proizvoda:', error);
      setAvailableProducts([]);
    } finally {
      setProductsLoading(false);
    }
  };

  const handleSearchProducts = (search: string) => {
    setSearchTerm(search);
    loadAvailableProducts(search);
  };

  const handleClose = () => {
    router.back();
  };

  const handleAddFeaturedProduct = async () => {
    if (!selectedProductId) return;

    setIsAdding(true);
    setError('');

    try {
      const createDto: CreateFeaturedProductDto = {
        productId: selectedProductId
      };

      await createFeaturedProduct(createDto);
      handleClose();
    } catch (error: any) {
      setError(error.response?.data?.message || 'Greška pri dodavanju istaknutog proizvoda');
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[80vh] overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Dodaj istaknuti proizvod</h3>
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        <div className="p-6">
          <div className="mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => handleSearchProducts(e.target.value)}
                placeholder="Pretraži proizvode..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="max-h-96 overflow-y-auto border border-gray-200 rounded-lg">
            {!productsLoading && availableProducts.length === 0 ? (
              <div className="p-4 text-center text-gray-600">
                {searchTerm ? 'Nema proizvoda koji odgovaraju pretraživanju' : 'Svi proizvodi su već istaknuti'}
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {availableProducts.map((product) => (
                  <div
                    key={product.id}
                    className={`p-3 cursor-pointer transition-colors ${
                      selectedProductId === product.id
                        ? 'bg-blue-100'
                        : 'hover:bg-gray-50'
                    }`}
                    onClick={() => setSelectedProductId(product.id)}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-gray-200 rounded flex items-center justify-center flex-shrink-0">
                        {product.primaryImageUrl ? (
                          <Image
                            src={product.primaryImageUrl}
                            alt={product.name}
                            width={500}
                            height={300}
                            className="w-full h-full object-contain rounded"
                          />
                        ) : (
                          <span className="text-gray-500 text-xs text-center">Nema slike</span>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-gray-900 truncate">{product.name}</h4>
                        <p className="text-sm text-gray-600">{formatPrice(product.price)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end space-x-3 mt-6">
            <button
              onClick={handleClose}
              className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 transition-colors"
            >
              Odustani
            </button>
            <button
              onClick={handleAddFeaturedProduct}
              disabled={!selectedProductId || isAdding}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isAdding ? 'Dodajem...' : 'Dodaj'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}