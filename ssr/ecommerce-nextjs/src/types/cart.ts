import { Product } from "./product";

export interface CartItem {
  id: number;
  product: Product;
  quantity: number;
  totalPrice: number;
}

export interface Cart {
  id: number;
  userId: number;
  items: CartItem[];
  totalAmount: number;
  createdAt: string;
  updatedat: number;
}

export interface AddToCart {
  productId: number;
  quantity: number;
}