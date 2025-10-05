import { Product } from '../../types/product';
import ProductCard from './ProductCard';
import { TriangleAlert, Box } from 'lucide-react';

interface ProductListProps {
  products: Product[];
  loading?: boolean;
  error?: string;
}

const ProductList = ({ products, error }: ProductListProps) => {
  if (error) {
    return (
      <div className="text-center py-12">
        <div className="text-red-600 mb-4">
          <TriangleAlert className="mx-auto h-12 w-12" />
        </div>
        <p className="text-red-600 text-lg font-medium">{error}</p>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-400 mb-4">
          <Box className="mx-auto h-12 w-12" />
        </div>
        <p className="text-gray-500 text-lg">Nema proizvoda u ovoj kategoriji</p>
        <p className="text-gray-400 text-sm mt-1">Pokušajte s drugom kategorijom</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
};

export default ProductList;