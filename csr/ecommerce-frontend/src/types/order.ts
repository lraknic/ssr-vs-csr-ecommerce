import { OrderStatus } from "../utils/constants";

export interface OrderItem {
  id: number;
  productId: number;
  productName: string;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
  primaryImageUrl: string;
}

export interface DeliveryAddress {
  id: number;
  firstName: string;
  lastName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  postalCode: string;
  country: string;
}

export interface Order {
  id: number;
  userId: number;
  userName: string;
  deliveryAddressId: number;
  deliveryAddress: DeliveryAddress;
  totalAmount: number;
  orderStatus: OrderStatus;
  paymentMethod: string;
  orderDate: string;
  createdAt: string;
  updatedAt: string;
  notes?: string;
  items: OrderItem[];
}

export interface CreateOrderDto {
  deliveryAddressId: number;
  paymentMethod: string;
  notes?: string;
}

export interface UpdateOrderStatusDto {
  orderStatus: OrderStatus;
}

export interface OrderFilterDto {
  orderStatus?: string;
  searchTerm?: string;
  page?: number;
  pageSize?: number;
}

export interface OrderStatistics {
  totalOrders: number;
  statusCounts: Record<OrderStatus, number>;
}