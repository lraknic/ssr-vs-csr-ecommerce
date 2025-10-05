import { productService } from '@/services/productService';
import { categoryService } from '@/services/categoryService';
import ProductFormModal from '@/components/admin/ProductFormModal';
import { Category } from '@/types/category';

interface EditProductModalProps {
  params: Promise<{ id: string }>;
}

export default async function EditProductModal({ params }: EditProductModalProps) {
  const { id } = await params;
  const productId = parseInt(id);

  let product = null;
  let categories: Category[] = [];
  let error = false;

  try {
    const [productData, categoriesData] = await Promise.all([
      productService.getProductById(productId),
      categoryService.getAllCategories()
    ]);
    
    product = productData;
    categories = categoriesData;
    
    if (!product) {
      error = true;
    }
  } catch (err) {
    console.error('Failed to load product data in modal:', err);
    error = true;
  }

  return (
    <ProductFormModal 
      mode="edit" 
      product={product} 
      categories={categories} 
      error={error} 
    />
  );
}