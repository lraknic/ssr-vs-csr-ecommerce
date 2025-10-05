import { requireAdmin } from '@/lib/auth';
import Link from 'next/link';
import Image from 'next/image'
import { Plus, Edit, Images, Search } from 'lucide-react';
import { Product, ProductFilter } from '@/types/product';
import { PagedResult } from '@/types/pagedResult';
import { productService } from '@/services/productService';
import { formatPrice } from '@/utils/helpers';
import Pagination from '@/components/common/Pagination';
import DeleteProductButton from '@/components/admin/DeleteProductButton';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Upravljanje proizvodima',
  description: 'Dodajte, uredite ili obrišite proizvode.',
};

interface ProductsPageProps {
  searchParams: Promise<{
    pretraga?: string;
    page?: string;
    pageSize?: string;
  }>;
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  await requireAdmin();

  const searchParamsData = await searchParams;

  const currentParams = new URLSearchParams(searchParamsData);
  const baseUrl = '/admin/proizvodi';

  const searchTerm = searchParamsData.pretraga || '';

  const filter: ProductFilter = {
    sortBy: "CreatedAt",
    sortDirection: 'Descending',
    page: parseInt(searchParamsData.page || '1'),
    pageSize: parseInt(searchParamsData.pageSize || '20'),
    searchTerm: searchTerm || undefined
  };

  let productsData: PagedResult<Product> = {
    items: [],
    totalCount: 0,
    page: 1,
    pageSize: 20,
    totalPages: 0,
    hasPreviousPage: false,
    hasNextPage: false
  };
  let error = '';

  try {
    const productsResponse = await productService.getProducts(filter);
    productsData = productsResponse;
  } catch (err) {
    error = 'Greška pri učitavanju podataka';
    console.error('Products page error:', err);
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center text-red-600">{error}</div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-4 mb-6">
        <h2 className="text-2xl font-bold">Upravljanje proizvodima</h2>
        
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1 lg:w-80">
            <form action={baseUrl} method="get" className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                name="pretraga"
                defaultValue={searchTerm}
                placeholder="Pretraži proizvode..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </form>
          </div>
          
          <Link
            href="/admin/proizvodi/dodaj"
            className="flex items-center justify-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 whitespace-nowrap"
            scroll={false}
          >
            <Plus className="h-4 w-4" />
            <span>Dodaj novi proizvod</span>
          </Link>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-400 p-0.5">
        <div className="px-6 py-4 border-b border-gray-400">
          <h3 className="text-lg font-semibold">
            Lista proizvoda ({productsData.totalCount})
            {searchTerm && (
              <span className="text-sm font-normal text-gray-500 ml-2">
                - rezultati za &quot;{searchTerm}&quot;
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
              {productsData.items.map((product) => (
                <tr key={product.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-3">
                      {product.primaryImageUrl && (
                        <Image
                          src={product.primaryImageUrl}
                          alt={product.name}
                          width={500}
                          height={300}
                          className="h-10 w-10 rounded object-cover"
                        />
                      )}
                      <div>
                        <Link
                          href={`/${product.categorySlug}/${product.slug}`}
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
                      <Link
                        href={`/admin/proizvodi/uredi/${product.id}`}
                        className="text-blue-600 hover:text-blue-900"
                        title="Uredi proizvod"
                        scroll={false}
                      >
                        <Edit className="h-4 w-4" />
                      </Link>
                      <Link
                        href={`/admin/proizvodi/slike/${product.id}`}
                        className="text-green-600 hover:text-green-900"
                        title="Upravljaj slikama"
                        scroll={false}
                      >
                        <Images className="h-4 w-4" />
                      </Link>
                      <DeleteProductButton
                        productId={product.id}
                        productName={product.name}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {productsData.items.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              {searchTerm ? (
                <>
                  <Search className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>Nema rezultata za pretragu &quot;{searchTerm}&quot;</p>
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
        <div className="mt-6">
          <Pagination
            currentPage={productsData.page}
            totalPages={productsData.totalPages}
            totalCount={productsData.totalCount}
            pageSize={productsData.pageSize}
            baseUrl={baseUrl}
            currentParams={currentParams}
            itemType="proizvoda"
          />
        </div>
      )}
    </div>
  );
}