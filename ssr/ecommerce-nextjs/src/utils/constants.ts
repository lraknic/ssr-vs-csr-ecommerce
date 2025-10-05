export const API_BASE_URL = 'https://localhost:7154/api';
export const UPLOADS_BASE_URL = 'https://localhost:7154/uploads/products/**';

export const ENDPOINTS = {
  AUTH: {
    LOGIN: '/Auth/login',
    REGISTER: '/Auth/register',
    ME: '/Auth/me',
  },
  PRODUCTS: '/Products',
  CATEGORIES: '/Categories',
  CART: '/Cart/user',
  ORDERS: '/Orders',
  ORDERS_ADMIN: '/Orders/admin',
  ORDERS_ADMIN_STATISTICS: '/Orders/admin/statistics',
  ADDRESSES: '/Addresses',
  USERS: {
    PROFILE: '/Users/profile',
    CHANGE_PASSWORD: '/Users/change-password',
    ADMIN: '/Users/admin',
    ADMIN_ALL: '/Users/admin/all',
    ADMIN_STATISTICS: '/Users/admin/statistics'
  }
};

export const USER_TYPE = {
  REGISTERED: 'Registered',
  ADMIN: 'Admin',
} as const;

export type UserType = (typeof USER_TYPE)[keyof typeof USER_TYPE];

export const ORDER_STATUS = {
  PENDING: 'Pending',
  CONFIRMED: 'Confirmed',
  SHIPPED: 'Shipped',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
  REFUNDED: 'Refunded'
} as const;

export type OrderStatus = (typeof ORDER_STATUS)[keyof typeof ORDER_STATUS];