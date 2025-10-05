import { UserType } from "../utils/constants";

export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  userType: UserType;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateUserProfileDto {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
}

export interface ChangePasswordDto {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

export interface UserAddress {
  id: number;
  userId: number;
  firstName: string;
  lastName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserAddressDto {
  firstName: string;
  lastName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export interface UpdateUserAddressDto {
  firstName: string;
  lastName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export interface UserManagement {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  userType: UserType;
  createdAt: string;
  orderCount: number;
  totalOrderValue: number;
  lastOrderDate?: string;
  isDisabled: boolean;
}

export interface UserFilter {
  userType?: UserType;
  searchTerm?: string;
  page?: number;
  pageSize?: number;
}

export interface UserStatistics {
  totalUsers: number;
  registeredUsers: number;
  adminUsers: number;
  newUsersLast30Days: number;
  usersWithOrders: number;
  averageOrdersPerUser: number;
  averageOrderValuePerUser: number;
}

export interface ChangeUserTypeDto {
  userType: UserType;
}