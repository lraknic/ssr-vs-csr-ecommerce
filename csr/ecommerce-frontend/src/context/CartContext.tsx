import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { Cart, AddToCart } from '../types/cart';
import { cartService } from '../services/cartService';
import { useAuth } from './AuthContext';

interface CartContextType {
  cart: Cart | null;
  cartItemsCount: number;
  isLoading: boolean;
  getCart: () => Promise<void>;
  addItemToCart: (addToCart: AddToCart) => Promise<boolean>;
  updateCartItem: (productId: number, quantity: number) => Promise<boolean>;
  removeItemFromCart: (productId: number) => Promise<boolean>;
  clearCart: () => Promise<boolean>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

interface CartProviderProps {
  children: ReactNode;
}

export const CartProvider = ({ children }: CartProviderProps) => {
  const [cart, setCart] = useState<Cart | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { user, isAuthenticated } = useAuth();

  const cartItemsCount = cart?.items.reduce((total, item) => total + item.quantity, 0) || 0;

  const getCart = async (): Promise<void> => {
    if (!user?.id || !isAuthenticated) return;

    setIsLoading(true);
    try {
      const cartData = await cartService.getCart(user.id);
      setCart({
        ...cartData,
        items: cartData.items || []
      });
    } catch (error) {
      console.error('Greška pri dohvaćanju košarice:', error);
      setCart(null);
    } finally {
      setIsLoading(false);
    }
  };

  const addItemToCart = async (addToCart: AddToCart): Promise<boolean> => {
    if (!user?.id || !isAuthenticated) return false;

    try {
      const updatedCart = await cartService.addItemToCart(user.id, addToCart);
      setCart(updatedCart);
      return true;
    } catch (error) {
      console.error('Greška pri dodavanju u košaricu:', error);
      return false;
    }
  };

  const updateCartItem = async (productId: number, quantity: number): Promise<boolean> => {
    if (!user?.id || !isAuthenticated) return false;

    try {
      const updatedCart = await cartService.updateCartItem(user.id, productId, quantity);
      setCart(updatedCart);
      return true;
    } catch (error) {
      console.error('Greška pri ažuriranju košarice:', error);
      return false;
    }
  };

  const removeItemFromCart = async (productId: number): Promise<boolean> => {
    if (!user?.id || !isAuthenticated) return false;

    try {
      const success = await cartService.removeItemFromCart(user.id, productId);
      if (success) {
        await getCart();
      }
      return success;
    } catch (error) {
      console.error('Greška pri uklanjanju iz košarice:', error);
      return false;
    }
  };

  const clearCart = async (): Promise<boolean> => {
    if (!user?.id || !isAuthenticated) return false;

    try {
      const success = await cartService.clearCart(user.id);
      if (success) {
        setCart(null);
      }
      return success;
    } catch (error) {
      console.error('Greška pri čišćenju košarice:', error);
      return false;
    }
  };

  useEffect(() => {
    if (isAuthenticated && user?.id) {
      getCart();
    } else {
      setCart(null);
    }
  }, [isAuthenticated, user?.id]);

  const value: CartContextType = {
    cart,
    cartItemsCount,
    isLoading,
    getCart,
    addItemToCart,
    updateCartItem,
    removeItemFromCart,
    clearCart
  };

  return (
    <CartContext value={value}>
      {children}
    </CartContext>
  );
};

export const useCart = (): CartContextType => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};