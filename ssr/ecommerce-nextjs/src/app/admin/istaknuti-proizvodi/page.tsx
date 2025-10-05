import Link from 'next/link';
import Image from 'next/image'
import { Star, Plus } from 'lucide-react';
import { requireAdmin } from '@/lib/auth';
import { getFeaturedProducts } from '@/lib/featuredProductActions';
import { formatPrice } from '@/utils/helpers';
import FeaturedProductButtons from '@/components/admin/FeaturedProductButtons';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Istaknuti proizvodi',
  description: 'Odaberite istaknute proizvode koji će se prikazivati na početnoj stranici.',
};

export default async function FeaturedProductsPage() {
  await requireAdmin();
  
  const featuredProducts = await getFeaturedProducts();
  const MAX_FEATURED_PRODUCTS = 8;

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Istaknuti proizvodi ({featuredProducts.length}/{MAX_FEATURED_PRODUCTS})</h2>
          <p className="text-gray-600 mt-1">Upravljanje istaknutim proizvodima na početnoj stranici</p>
        </div>
        
        {featuredProducts.length >= MAX_FEATURED_PRODUCTS ? (
          <span
            className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors opacity-50 cursor-not-allowed"
          >
            <Plus className="h-4 w-4" />
            <span>Dodaj istaknuti proizvod</span>
          </span>
        ) : (
          <Link
            href="/admin/istaknuti-proizvodi/dodaj"
            className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
            scroll={false}
          >
            <Plus className="h-4 w-4" />
            <span>Dodaj istaknuti proizvod</span>
          </Link>
        )}
      </div>

      {featuredProducts.length === 0 ? (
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
                        <Image
                          src={featuredProduct.product.primaryImageUrl}
                          alt={featuredProduct.product.name}
                          width={500}
                          height={300}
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
                    <FeaturedProductButtons
                      featuredProductId={featuredProduct.id}
                      productName={featuredProduct.product.name}
                      index={index}
                      totalCount={featuredProducts.length}
                      featuredProducts={featuredProducts}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}