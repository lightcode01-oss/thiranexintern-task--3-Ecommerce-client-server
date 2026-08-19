import React, { createContext, useContext, useState, useEffect } from 'react';
import { CartItem, Product } from '../types';
import { apiRequest } from '../services/api';
import { useAuth } from './AuthContext';

interface CartContextType {
  cart: CartItem[];
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (product: Product, quantity?: number) => Promise<void>;
  updateQuantity: (productId: string, quantity: number) => Promise<void>;
  removeFromCart: (productId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  itemCount: number;
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const LOCAL_STORAGE_CART_KEY = 'nexora_guest_cart';

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  // Load cart on mount or user change
  useEffect(() => {
    const syncCart = async () => {
      if (user) {
        // Authenticated user: fetch from backend & sync local items if present
        try {
          const localCartJson = localStorage.getItem(LOCAL_STORAGE_CART_KEY);
          if (localCartJson) {
            const localItems: CartItem[] = JSON.parse(localCartJson);
            for (const item of localItems) {
              await apiRequest('/cart', {
                method: 'POST',
                body: JSON.stringify({ productId: item.productId, quantity: item.quantity }),
              }).catch(() => {});
            }
            localStorage.removeItem(LOCAL_STORAGE_CART_KEY);
          }

          const res = await apiRequest('/cart');
          setCart(res.cart || []);
        } catch (err) {
          console.error('Failed to load server cart', err);
        }
      } else {
        // Guest user: load from localStorage
        const localCartJson = localStorage.getItem(LOCAL_STORAGE_CART_KEY);
        if (localCartJson) {
          try {
            setCart(JSON.parse(localCartJson));
          } catch (_) {
            setCart([]);
          }
        } else {
          setCart([]);
        }
      }
      setIsLoaded(true);
    };

    syncCart();
  }, [user]);

  // Save guest cart to localStorage
  useEffect(() => {
    if (isLoaded && !user) {
      localStorage.setItem(LOCAL_STORAGE_CART_KEY, JSON.stringify(cart));
    }
  }, [cart, isLoaded, user]);

  const addToCart = async (product: Product, quantity = 1) => {
    const existingIndex = cart.findIndex((i) => i.productId === product.id);
    const currentQty = existingIndex > -1 ? cart[existingIndex].quantity : 0;
    const targetQty = currentQty + quantity;

    if (targetQty > product.stock) {
      throw new Error(`Only ${product.stock} units available in stock`);
    }

    if (user) {
      const res = await apiRequest('/cart', {
        method: 'POST',
        body: JSON.stringify({ productId: product.id, quantity }),
      });
      // Refresh cart from server
      const cartRes = await apiRequest('/cart');
      setCart(cartRes.cart || []);
    } else {
      setCart((prev) => {
        const next = [...prev];
        if (existingIndex > -1) {
          next[existingIndex] = {
            ...next[existingIndex],
            quantity: targetQty,
          };
        } else {
          next.push({
            productId: product.id,
            quantity,
            product,
          });
        }
        return next;
      });
    }

    setIsCartOpen(true);
  };

  const updateQuantity = async (productId: string, quantity: number) => {
    if (quantity < 1) return;

    const item = cart.find((i) => i.productId === productId);
    if (!item) return;

    if (quantity > item.product.stock) {
      throw new Error(`Only ${item.product.stock} units available in stock`);
    }

    if (user) {
      await apiRequest(`/cart/${productId}`, {
        method: 'PUT',
        body: JSON.stringify({ quantity }),
      });
      const cartRes = await apiRequest('/cart');
      setCart(cartRes.cart || []);
    } else {
      setCart((prev) =>
        prev.map((i) => (i.productId === productId ? { ...i, quantity } : i))
      );
    }
  };

  const removeFromCart = async (productId: string) => {
    if (user) {
      await apiRequest(`/cart/${productId}`, { method: 'DELETE' });
      setCart((prev) => prev.filter((i) => i.productId !== productId));
    } else {
      setCart((prev) => prev.filter((i) => i.productId !== productId));
    }
  };

  const clearCart = async () => {
    if (user) {
      await apiRequest('/cart', { method: 'DELETE' });
    }
    setCart([]);
    localStorage.removeItem(LOCAL_STORAGE_CART_KEY);
  };

  const itemCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const subtotal = cart.reduce((acc, item) => {
    const price = item.product.discountPrice ?? item.product.price;
    return acc + price * item.quantity;
  }, 0);

  const shipping = subtotal > 150 || subtotal === 0 ? 0 : 15;
  const tax = Math.round(subtotal * 0.08 * 100) / 100;
  const total = subtotal + shipping + tax;

  return (
    <CartContext.Provider
      value={{
        cart,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        itemCount,
        subtotal,
        shipping,
        tax,
        total,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
