import { useState, useEffect } from 'react';
import { 
  Package, Search, X, ReceiptText
} from 'lucide-react';
import { Order, OrderStatistics } from '../../types/order';
import { orderService } from '../../services/orderService';
import { ORDER_STATUS, OrderStatus } from '../../utils/constants';
import { formatPrice, formatDateTime, getStatusIcon, getPaymentMethodText } from '../../utils/helpers';
import { PagedResult } from '../../types/pagedResult';
import Pagination from '../common/Pagination';
import OrderStatusEditor from './OrderStatusEditor';
import OrderDetails from '../order/OrderDetails';

const OrderManagement = () => {
  const [ordersData, setOrdersData] = useState<PagedResult<Order>>({
    items: [],
    totalCount: 0,
    page: 1,
    pageSize: 20,
    totalPages: 0,
    hasPreviousPage: false,
    hasNextPage: false
  });
  const [statistics, setStatistics] = useState<OrderStatistics>({
    totalOrders: 0,
    statusCounts: {
      'Pending': 0,
      'Confirmed': 0,
      'Shipped': 0,
      'Delivered': 0,
      'Cancelled': 0,
      'Refunded': 0
    }
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize] = useState<number>(20);
  
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    loadOrders();
    loadStatistics();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
      setCurrentPage(1);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    if (debouncedSearchTerm !== undefined || statusFilter !== 'all') {
      loadOrders();
      loadStatistics();
    }
  }, [debouncedSearchTerm, statusFilter, currentPage]);

  const loadStatistics = async () => {
    try {
      const statisticsData = await orderService.getOrderStatistics(debouncedSearchTerm || undefined);
      setStatistics(statisticsData);
    } catch (error) {
      console.error('Greška pri učitavanju statistika:', error);
    }
  };

  const loadOrders = async () => {
    const isInitialLoad = currentPage === 1 && statusFilter === 'all' && !debouncedSearchTerm;
    
    if (isInitialLoad) {
      setLoading(true);
    }
    
    setError('');
    
    try {
      const filter = {
        page: currentPage,
        pageSize: pageSize,
        ...(statusFilter !== 'all' && { orderStatus: statusFilter }),
        ...(debouncedSearchTerm && { searchTerm: debouncedSearchTerm })
      };
      
      const ordersResponse = await orderService.getOrdersForAdmin(filter);
      setOrdersData(ordersResponse);
    } catch (error) {
      console.error('Greška pri učitavanju narudžbi:', error);
      setError('Greška pri učitavanju narudžbi');
    } finally {
      setLoading(false);
    }
  };

  const handleClearSearch = () => {
    setSearchTerm('');
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleStatusFilterChange = (status: string) => {
    setStatusFilter(status);
    setCurrentPage(1);
  };

  const handleStatusUpdated = () => {
    setSuccess('Status narudžbe je uspješno ažuriran');
    loadOrders();
    loadStatistics();
  };

  const handleShowOrderDetails = async (orderId: number) => {
    try {
      const order = await orderService.getOrderByIdForAdmin(orderId);
      setSelectedOrder(order);
    } catch (err) {
      console.error('Order modal error:', err);
      setError('Greška pri učitavanju narudžbe');
    }

    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedOrder(null);
  };

  const getOrderCount = (status: string): number => {
    if (status === 'all') {
      return statistics.totalOrders;
    }
    return statistics.statusCounts[status as OrderStatus] || 0;
  };

  const clearMessages = () => {
    setError('');
    setSuccess('');
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center">Učitavanje narudžbi...</div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-4 mb-6">
        <h2 className="text-2xl font-bold">Upravljanje narudžbama</h2>
        
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1 lg:w-80">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Pretraži po ID-u, korisniku..."
              className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            {searchTerm && (
              <button
                onClick={handleClearSearch}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        <button
          onClick={() => handleStatusFilterChange('all')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            statusFilter === 'all'
              ? 'bg-blue-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-100'
          }`}
        >
          Sve ({getOrderCount('all')})
        </button>
        <button
          onClick={() => handleStatusFilterChange(ORDER_STATUS.PENDING)}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            statusFilter === ORDER_STATUS.PENDING
              ? 'bg-yellow-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-100'
          }`}
        >
          Na čekanju ({getOrderCount(ORDER_STATUS.PENDING)})
        </button>
        <button
          onClick={() => handleStatusFilterChange(ORDER_STATUS.CONFIRMED)}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            statusFilter === ORDER_STATUS.CONFIRMED
              ? 'bg-blue-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-100'
          }`}
        >
          Potvrđene ({getOrderCount(ORDER_STATUS.CONFIRMED)})
        </button>
        <button
          onClick={() => handleStatusFilterChange(ORDER_STATUS.SHIPPED)}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            statusFilter === ORDER_STATUS.SHIPPED
              ? 'bg-purple-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-100'
          }`}
        >
          Poslane ({getOrderCount(ORDER_STATUS.SHIPPED)})
        </button>
        <button
          onClick={() => handleStatusFilterChange(ORDER_STATUS.DELIVERED)}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            statusFilter === ORDER_STATUS.DELIVERED
              ? 'bg-green-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-100'
          }`}
        >
          Dostavljene ({getOrderCount(ORDER_STATUS.DELIVERED)})
        </button>
        <button
          onClick={() => handleStatusFilterChange(ORDER_STATUS.CANCELLED)}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            statusFilter === ORDER_STATUS.CANCELLED
              ? 'bg-red-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-100'
          }`}
        >
          Otkazane ({getOrderCount(ORDER_STATUS.CANCELLED)})
        </button>
      </div>

      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded flex justify-between items-center">
          <span>{error}</span>
          <button onClick={clearMessages} className="text-red-500 hover:text-red-700">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {success && (
        <div className="mb-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded flex justify-between items-center">
          <span>{success}</span>
          <button onClick={clearMessages} className="text-green-500 hover:text-green-700">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="bg-white rounded-lg border border-gray-400 p-0.5">
        <div className="px-6 py-4 border-b border-gray-400">
          <h3 className="text-lg font-semibold">
            Lista narudžbi ({ordersData.totalCount})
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
                    <OrderStatusEditor order={order} onStatusUpdated={handleStatusUpdated} />
                  </td>
                  <td className="px-6 py-4 text-sm font-medium space-x-2">
                    <button
                      onClick={() => handleShowOrderDetails(order.id)}
                      className="text-blue-600 hover:text-blue-900"
                      title="Prikaži detalje"
                    >
                      <ReceiptText className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {ordersData.items.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              {debouncedSearchTerm || statusFilter !== 'all' ? (
                <>
                  <Search className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>Nema narudžbi za prikaz</p>
                  {debouncedSearchTerm && (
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
            onPageChange={handlePageChange}
            itemType="narudžbi"
          />
        </div>
      )}

      {isModalOpen && selectedOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <OrderDetails 
                order={selectedOrder} 
                showUserInfo={true}
                isModal={true}
                onClose={handleCloseModal}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderManagement;