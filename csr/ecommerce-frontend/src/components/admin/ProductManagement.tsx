import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit, Trash2, Images, Search, X } from 'lucide-react';
import { Product, CreateProductDto, UpdateProductDto, ProductFilter } from '../../types/product';
import { PagedResult } from '../../types/pagedResult';
import { Category } from '../../types/category';
import { productService } from '../../services/productService';
import { categoryService } from '../../services/categoryService';
import { formatPrice } from '../../utils/helpers';
import ProductForm from './ProductForm';
import ProductImageManagement from './ProductImageManagement';
import Pagination from '../common/Pagination';

const ProductManagement = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [productsData, setProductsData] = useState<PagedResult<Product>>({
    items: [],
    totalCount: 0,
    page: 1,
    pageSize: 20,
    totalPages: 0,
    hasPreviousPage: false,
    hasNextPage: false
  });
  const [categories, setCategories] = useState<Category[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize] = useState<number>(20);

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
      setCurrentPage(1);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    if (debouncedSearchTerm !== undefined) {
      loadProductsOnly();
    }
  }, [debouncedSearchTerm, currentPage]);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        loadProductsOnly(),
        loadCategories()
      ]);
    } catch (error) {
      console.error('Greška pri učitavanju početnih podataka:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const categoriesData = await categoryService.getAllCategories();
      setCategories(categoriesData);
    } catch (error) {
      console.error('Greška pri učitavanju kategorija:', error);
    }
  };

  const loadProductsOnly = async () => {
    const isInitialLoad = currentPage === 1 && !debouncedSearchTerm;
    
    if (!isInitialLoad) {
      setSearchLoading(true);
    }
    
    try {
      const filter: ProductFilter = {
        sortBy: "CreatedAt",
        sortDirection: 'Descending',
        page: currentPage,
        pageSize: pageSize,
        ...(debouncedSearchTerm && { searchTerm: debouncedSearchTerm })
      };
      
      const productsResponse = await productService.getProducts(filter);
      setProductsData(productsResponse);
      setProducts(productsResponse.items);
    } catch (error) {
      console.error('Greška pri pretraživanju proizvoda:', error);
      setError('Greška pri pretraživanju proizvoda');
    } finally {
      if (!isInitialLoad) {
        setSearchLoading(false);
      }
    }
  };

  const handleClearSearch = () => {
    setSearchTerm('');
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleAddNew = () => {
    setEditingProduct(null);
    setShowModal(true);
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setShowModal(true);
  };

  const handleCloseProductModal = () => {
    setEditingProduct(null);
    setShowModal(false);
  }

  const handleCancel = () => {
    setEditingProduct(null);
    setShowModal(false);
    setError('');
    setSuccess('');
  };

  const handleManageImages = (product: Product) => {
    setSelectedProduct(product);
    setShowImageModal(true);
  };

  const handleCloseImageModal = () => {
    setSelectedProduct(null);
    setShowImageModal(false);
  };

  const handleImagesUpdated = async () => {
    await loadProductsOnly();
  };

  const handleSubmit = async (data: CreateProductDto) => {
    setFormLoading(true);
    setError('');
    setSuccess('');

    try {
      if (editingProduct) {
        const updateData: UpdateProductDto = {
          categoryId: data.categoryId,
          name: data.name,
          description: data.description,
          price: data.price,
          brand: data.brand,
          specifications: data.specifications,
          stockQuantity: data.stockQuantity,
          isAvailable: data.isAvailable
        };
        
        await productService.updateProduct(editingProduct.id, updateData);
        setSuccess('Proizvod je uspješno ažuriran');
      } else {
        await productService.createProduct(data);
        setSuccess('Proizvod je uspješno dodan');
      }

      handleCloseProductModal();
      await loadProductsOnly();
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 
                          error.response?.data || 
                          'Greška pri spremanju proizvoda';
      setError(errorMessage);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (productId: number) => {
    if (!window.confirm('Jeste li sigurni da želite obrisati ovaj proizvod?')) {
      return;
    }

    try {
      await productService.deleteProduct(productId);
      setSuccess('Proizvod je uspješno obrisan');
      await loadProductsOnly();
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 
                          error.response?.data || 
                          'Greška pri brisanju proizvoda';
      setError(errorMessage);
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center">Učitavanje proizvoda...</div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-4 mb-6">
        <h2 className="text-2xl font-bold">Upravljanje proizvodima</h2>
        
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1 lg:w-80">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Pretraži proizvode..."
              className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            {searchTerm && !searchLoading && (
              <button
                onClick={handleClearSearch}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          
          <button
            onClick={handleAddNew}
            className="flex items-center justify-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>Dodaj novi proizvod</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
          {success}
        </div>
      )}

      <div className="bg-white rounded-lg border border-gray-400 p-0.5">
        <div className="px-6 py-4 border-b border-gray-400">
          <h3 className="text-lg font-semibold">
            Lista proizvoda ({productsData.totalCount})
            {debouncedSearchTerm && (
              <span className="text-sm font-normal text-gray-500 ml-2">
                - rezultati za "{debouncedSearchTerm}"
              </span>
            )}
          </h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Naziv</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Kategorija</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Cijena</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Skladište</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Akcije</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {products.map((product) => (
                <tr key={product.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-3">
                      {product.primaryImageUrl && (
                        <img
                          src={product.primaryImageUrl}
                          alt={product.name}
                          className="h-10 w-10 rounded object-cover"
                        />
                      )}
                      <div>
                        <Link
                          to={`/${product.categorySlug}/${product.slug}`}
                        >
                          <div className="font-medium text-gray-900 mb-2 hover:text-blue-600 line-clamp-2">{product.name}</div>
                        </Link>
                        {product.brand && (
                          <div className="text-sm text-gray-500">{product.brand}</div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {product.categoryName}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {formatPrice(product.price)}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {product.stockQuantity}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      product.isAvailable && product.stockQuantity > 0
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {product.isAvailable && product.stockQuantity > 0 ? 'Dostupan' : 'Nedostupan'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleEdit(product)}
                        className="text-blue-600 hover:text-blue-900"
                        title="Uredi proizvod"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleManageImages(product)}
                        className="text-green-600 hover:text-green-900"
                        title="Upravljaj slikama"
                      >
                        <Images className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(product.id)}
                        className="text-red-600 hover:text-red-900"
                        title="Obriši proizvod"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {products.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              {debouncedSearchTerm ? (
                <>
                  <Search className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>Nema rezultata za pretragu "{debouncedSearchTerm}"</p>
                  <p className="text-sm mt-1">Pokušajte s drugim pojmom</p>
                </>
              ) : (
                <p>Nema proizvoda za prikaz</p>
              )}
            </div>
          )}
        </div>
      </div>

      {productsData.totalPages > 1 && (
        <div className="pb-4 border-gray-400">
          <Pagination
            currentPage={productsData.page}
            totalPages={productsData.totalPages}
            totalCount={productsData.totalCount}
            pageSize={productsData.pageSize}
            onPageChange={handlePageChange}
          />
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-screen overflow-y-auto">
            <div className="p-6">
              <h3 className="text-lg font-semibold mb-4">
                {editingProduct ? 'Uredi proizvod' : 'Dodaj novi proizvod'}
              </h3>
              <ProductForm
                product={editingProduct || undefined}
                categories={categories}
                onSubmit={handleSubmit}
                onCancel={handleCancel}
                isLoading={formLoading}
              />
            </div>
          </div>
        </div>
      )}

      {showImageModal && selectedProduct && (
        <ProductImageManagement
          product={selectedProduct}
          onClose={handleCloseImageModal}
          onImagesUpdated={handleImagesUpdated}
        />
      )}
    </div>
  );
};

export default ProductManagement;