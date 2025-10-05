import Link from 'next/link';
import Image from 'next/image'
import { Product } from '@/types/product';
import { formatPrice } from '@/utils/helpers';

interface ProductCardProps {
  product: Product;
}

const ProductCard = ({ product }: ProductCardProps) => {
  const productUrl = `/${product.categorySlug}/${product.slug}`;

  return (
    <Link 
      href={productUrl}
      className="block bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg hover:border-blue-300 transition-all duration-300"
    >
      <div className={`h-48 border-b border-gray-200 flex items-center justify-center ${
        product.primaryImageUrl ? 'bg-white' : 'bg-gray-200'
      }`}>
        {product.primaryImageUrl ? (
          <Image
            src={product.primaryImageUrl}
            priority={true}
            alt={product.name}
            width={500}
            height={300}
            className="max-h-full max-w-full object-contain hover:scale-105 transition-transform duration-300 bg-white"
          />
        ) : (
          <span className="text-gray-600 text-sm">Nema slike</span>
        )}
      </div>

      <div className="p-4">
        <h3 className="font-medium text-gray-900 mb-2 hover:text-blue-600 line-clamp-2">
          {product.name}
        </h3>
        
        {product.brand && (
          <p className="text-sm text-gray-500 mb-2">{product.brand}</p>
        )}

        {product.description && (
          <p className="text-sm text-gray-600 mb-3 line-clamp-2">
            {product.description}
          </p>
        )}

        <div className="flex justify-between items-center">
          <span className="text-lg font-bold text-blue-600">
            {formatPrice(product.price)}
          </span>
          
          <span className={`text-xs px-2 py-1 rounded-full ${
            product.isAvailable && product.stockQuantity > 0
              ? 'bg-green-100 text-green-800'
              : 'bg-red-100 text-red-800'
          }`}>
            {product.isAvailable && product.stockQuantity > 0
              ? `${product.stockQuantity} dostupno`
              : 'Nema na stanju'
            }
          </span>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;