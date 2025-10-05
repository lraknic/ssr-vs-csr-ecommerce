import api from './api';
import { Order, CreateOrderDto, UpdateOrderStatusDto, OrderFilterDto, OrderStatistics } from '../types/order';
import { PagedResult } from '../types/pagedResult';
import { ENDPOINTS } from '../utils/constants';

export const orderService = {
  async createOrder(createOrderDto: CreateOrderDto): Promise<Order> {
    const response = await api.post<Order>(ENDPOINTS.ORDERS, createOrderDto);
    return response.data;
  },

  async getOrderById(id: number): Promise<Order> {
    const response = await api.get<Order>(`${ENDPOINTS.ORDERS}/${id}`);
    return response.data;
  },

  async getUserOrders(): Promise<Order[]> {
    const response = await api.get<Order[]>(ENDPOINTS.ORDERS);
    return response.data;
  },

  async cancelOrder(id: number): Promise<boolean> {
    try {
      await api.put(`${ENDPOINTS.ORDERS}/${id}/cancel`);
      return true;
    } catch (error) {
      console.error('Greška pri otkazivanju narudžbe:', error);
      return false;
    }
  },

  async getOrdersForAdmin(filter: OrderFilterDto = {}): Promise<PagedResult<Order>> {
    const params = new URLSearchParams();
    
    if (filter.orderStatus) params.append('OrderStatus', filter.orderStatus);
    if (filter.searchTerm) params.append('SearchTerm', filter.searchTerm);
    if (filter.page) params.append('Page', filter.page.toString());
    if (filter.pageSize) params.append('PageSize', filter.pageSize.toString());

    try {
      const response = await api.get<PagedResult<Order>>(`${ENDPOINTS.ORDERS_ADMIN}`, {
        params: filter
      });
      return response.data;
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
    const response = await api.get<Order>(`${ENDPOINTS.ORDERS_ADMIN}/${id}`);
    return response.data;
  },

 async getOrderStatistics(searchTerm?: string): Promise<OrderStatistics> {
    const params = searchTerm ? { searchTerm } : {};
    
    try {
      const response = await api.get<OrderStatistics>(`${ENDPOINTS.ORDERS_ADMIN}/statistics`, {
        params
      });
      return response.data;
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

  async updateOrderStatus(id: number, orderStatus: UpdateOrderStatusDto): Promise<string> {
    const response = await api.put<string>(`${ENDPOINTS.ORDERS_ADMIN}/${id}/status`, orderStatus);
    return response.data;
  }
};