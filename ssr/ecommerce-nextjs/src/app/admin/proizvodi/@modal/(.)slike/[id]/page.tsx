import { productService } from '@/services/productService';
import { productImageService } from '@/services/productImageService';
import ProductImageManagementModal from '@/components/admin/ProductImageManagementModal';
import { Product, ProductImage } from '@/types/product';

interface ProductImageModalProps {
  params: Promise<{ id: string }>;
}

export default async function ProductImageModal({ params }: ProductImageModalProps) {
  const { id } = await params;
  const productId = parseInt(id);

  let product: Product | null;
  let images: ProductImage[] = [];
  let error = false;

  try {
    const [productData, imagesData] = await Promise.all([
      productService.getProductById(productId),
      productImageService.getProductImages(productId)
    ]);
    
    product = productData;
    images = imagesData;
    
    if (!product) {
      error = true;
    }
  } catch (err) {
    console.error('Failed to load product image data in modal:', err);
    error = true;
  }

  return (
    <ProductImageManagementModal 
      product={product!} 
      images={images} 
      error={error} 
    />
  );
}