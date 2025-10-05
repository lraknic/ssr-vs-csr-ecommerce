import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Product } from '../types/product';
import { featuredProductService } from '../services/featuredProductService';
import ProductList from '../components/products/ProductList';

const HomePage = () => {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    const fetchFeaturedProducts = async () => {
      setLoading(true);
      setError('');

      try {
        const products = await featuredProductService.getFeaturedProducts();
        setFeaturedProducts(products.map(fp => fp.product));
      } catch (err) {
        setError('Greška pri učitavanju istaknutih proizvoda');
        console.error('Greška pri učitavanju istaknutih proizvoda:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedProducts();
  }, []);

  return (
    <div>
      <div className="px-4 pt-8 pb-4">
        <section className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-20 rounded-2xl">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-5xl font-bold mb-6">
              Dobrodošli u Techstore
            </h1>
            <p className="text-xl mb-8 max-w-2xl mx-auto">
              Vaša trgovina za najnovije informatičke proizvode.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link 
                to="/proizvodi" 
                className="bg-transparent border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors"
              >
                Pregledaj sve proizvode
              </Link>
            </div>
          </div>
        </section>
      </div>

      <section className="py-8">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-800">Istaknuti proizvodi</h2>
          
          {loading ? (
            <div className="text-center py-8">
              <div className="text-gray-600">Učitavanje istaknutih proizvoda...</div>
            </div>
          ) : error ? (
            <div className="text-center py-8">
              <div className="text-red-600">{error}</div>
            </div>
          ) : featuredProducts.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-gray-600">Nema istaknutih proizvoda</div>
            </div>
          ) : (
            <ProductList
              products={featuredProducts}
              loading={false}
              error=""
            />
          )}
        </div>
      </section>
    </div>
  );
};

export default HomePage;