import { requireAdmin } from '@/lib/auth';
import { Suspense } from 'react';
import { 
  Package, Search, ReceiptText
} from 'lucide-react';
import Link from 'next/link';
import { Order, OrderFilterDto, OrderStatistics } from '@/types/order';
import { orderService } from '@/services/orderService';
import { formatPrice, formatDateTime, getStatusIcon, getPaymentMethodText } from '@/utils/helpers';
import { PagedResult } from '@/types/pagedResult';
import Pagination from '@/components/common/Pagination';
import OrderFilterTabs from '@/components/admin/OrderFilterTabs';
import OrderStatusEditor from '@/components/admin/OrderStatusEditor';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Upravljanje narudžbama',
  description: 'Pregledajte i upravljajte statusom narudžba.',
};

interface OrdersPageProps {
  searchParams: Promise<{
    pretraga?: string;
    status?: string;
    page?: string;
    pageSize?: string;
  }>;
}

export default async function OrdersPage({ searchParams }: OrdersPageProps) {
  await requireAdmin();

  const searchParamsData = await searchParams;
  const currentParams = new URLSearchParams(searchParamsData);
  const baseUrl = '/admin/narudzbe';

  const searchTerm = searchParamsData.pretraga || '';
  const statusFilter = searchParamsData.status || 'all';

  const filter: OrderFilterDto = {
    page: parseInt(searchParamsData.page || '1'),
    pageSize: parseInt(searchParamsData.pageSize || '20'),
    ...(statusFilter !== 'all' && { orderStatus: statusFilter }),
    ...(searchTerm && { searchTerm: searchTerm })
  };

  let ordersData: PagedResult<Order> = {
    items: [],
    totalCount: 0,
    page: 1,
    pageSize: 20,
    totalPages: 0,
    hasPreviousPage: false,
    hasNextPage: false
  };
  
  let statistics: OrderStatistics = {
    totalOrders: 0,
    statusCounts: {
      'Pending': 0,
      'Confirmed': 0,
      'Shipped': 0,
      'Delivered': 0,
      'Cancelled': 0,
      'Refunded': 0
    }
  };
  
  let error = '';

  try {
    const [ordersResponse, statisticsResponse] = await Promise.all([
      orderService.getOrdersForAdmin(filter),
      orderService.getOrderStatistics(searchTerm || undefined)
    ]);

    ordersData = ordersResponse;
    statistics = statisticsResponse;
  } catch (err) {
    error = 'Greška pri učitavanju podataka';
    console.error('Orders page error:', err);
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
        <h2 className="text-2xl font-bold">Upravljanje narudžbama</h2>
        
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1 lg:w-80">
            <form action={baseUrl} method="get" className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                name="pretraga"
                defaultValue={searchTerm}
                placeholder="Pretraži po ID-u, korisniku..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              {statusFilter !== 'all' && (
                <input type="hidden" name="status" value={statusFilter} />
              )}
            </form>
          </div>
        </div>
      </div>

      <Suspense fallback={<div>Učitavanje filtara...</div>}>
        <OrderFilterTabs statistics={statistics} baseUrl={baseUrl} />
      </Suspense>

      <div className="bg-white rounded-lg border border-gray-400 p-0.5">
        <div className="px-6 py-4 border-b border-gray-400">
          <h3 className="text-lg font-semibold">
            Lista narudžbi ({ordersData.totalCount})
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
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Br. narudžbe</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Datum narudžbe</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Korisnik</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Dostava</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Broj proizvoda</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Način plaćanja</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Ukupno</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">Akcije</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {ordersData.items.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2 font-medium text-gray-900">
                      {getStatusIcon(order.orderStatus)}
                      <span>#{order.id}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    <span>{formatDateTime(order.orderDate)}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-gray-900">
                      {order.userName}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    <span>{order.deliveryAddress.city}</span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    <div className="flex items-center space-x-1">
                      <span>{order.items.length}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    <span>{getPaymentMethodText(order.paymentMethod)}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="font-bold text-blue-600">
                      {formatPrice(order.totalAmount)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <OrderStatusEditor order={order} />
                  </td>
                  <td className="px-6 py-4 text-sm font-medium space-x-2">
                    <Link
                      href={`${baseUrl}/${order.id}`}
                      className="text-blue-600 hover:text-blue-900"
                      title="Prikaži detalje"
                      scroll={false}
                    >
                      <ReceiptText className="h-4 w-4" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {ordersData.items.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              {searchTerm || statusFilter !== 'all' ? (
                <>
                  <Search className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>Nema narudžbi za prikaz</p>
                  {searchTerm && (
                    <p className="text-sm mt-1">Pokušajte s drugim pojmom za pretraživanje</p>
                  )}
                </>
              ) : (
                <>
                  <Package className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>Nema narudžbi za prikaz</p>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {ordersData.totalPages > 1 && (
        <div className="mt-6">
          <Pagination
            currentPage={ordersData.page}
            totalPages={ordersData.totalPages}
            totalCount={ordersData.totalCount}
            pageSize={ordersData.pageSize}
            baseUrl={baseUrl}
            currentParams={currentParams}
            itemType="narudžbi"
          />
        </div>
      )}
    </div>
  );
}