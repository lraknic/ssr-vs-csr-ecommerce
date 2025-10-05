import { api } from './api';
import { Order, CreateOrderDto, UpdateOrderStatusDto, OrderFilterDto, OrderStatistics } from '@/types/order';
import { PagedResult } from '@/types/pagedResult';
import { ENDPOINTS } from '@/utils/constants';

export const orderService = {
  async createOrder(createOrderDto: CreateOrderDto): Promise<Order> {
    return api.post<Order>(ENDPOINTS.ORDERS, createOrderDto, { requireAuth: true });
  },

  async getOrderById(id: number): Promise<Order> {
    return api.get<Order>(`${ENDPOINTS.ORDERS}/${id}`, { requireAuth: true });
  },

  async getUserOrders(): Promise<Order[]> {
    return api.get<Order[]>(ENDPOINTS.ORDERS, { requireAuth: true });
  },

  async cancelOrder(id: number): Promise<string> {
    const message = await api.put<string>(`${ENDPOINTS.ORDERS}/${id}/cancel`, undefined, { requireAuth: true });
    return message;
  },

  async getOrdersForAdmin(filter: OrderFilterDto = {}): Promise<PagedResult<Order>> {
    const params = new URLSearchParams();
    
    if (filter.orderStatus) params.append('OrderStatus', filter.orderStatus);
    if (filter.searchTerm) params.append('SearchTerm', filter.searchTerm);
    if (filter.page) params.append('Page', filter.page.toString());
    if (filter.pageSize) params.append('PageSize', filter.pageSize.toString());
    
    try {
      return await api.get<PagedResult<Order>>(`${ENDPOINTS.ORDERS_ADMIN}?${params.toString()}`, {
        requireAuth: true,
      });
    } catch (error) {
      console.error('Greška pri dohvaćanju narudžbi:', error);
      return {
        items: [],
        totalCount: 0,
        page: 1,
        pageSize: 10,
        totalPages: 0,
        hasPreviousPage: false,
        hasNextPage: false,
      };
    }
  },

  async getOrderByIdForAdmin(id: number): Promise<Order> {
    return api.get<Order>(`${ENDPOINTS.ORDERS_ADMIN}/${id}`, { requireAuth: true });
  },

  async getOrderStatistics(searchTerm?: string): Promise<OrderStatistics> {
    try {
      const url = searchTerm 
        ? `${ENDPOINTS.ORDERS_ADMIN}/statistics?searchTerm=${encodeURIComponent(searchTerm)}`
        : `${ENDPOINTS.ORDERS_ADMIN}/statistics`;
      
      return await api.get<OrderStatistics>(url, { requireAuth: true });
    } catch (error) {
      console.error('Greška pri dohvaćanju statistika narudžbi:', error);
      return {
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
    }
  },

  async updateOrderStatus(id: number, orderStatus: UpdateOrderStatusDto): Promise<Order> {
    return api.put<Order>(`${ENDPOINTS.ORDERS}/admin/${id}/status`, orderStatus, { requireAuth: true });
  }
};