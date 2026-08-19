import React, { createContext, useContext, useState, useEffect } from 'react';
import { WishlistItem, Product } from '../types';
import { apiRequest } from '../services/api';
import { useAuth } from './AuthContext';

interface WishlistContextType {
  wishlist: WishlistItem[];
  isInWishlist: (productId: string) => boolean;
  toggleWishlist: (product: Product) => Promise<void>;
  removeFromWishlist: (productId: string) => Promise<void>;
  wishlistCount: number;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export const WishlistProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);

  useEffect(() => {
    if (user) {
      apiRequest('/wishlist')
        .then((res) => setWishlist(res.wishlist || []))
        .catch(() => setWishlist([]));
    } else {
      setWishlist([]);
    }
  }, [user]);

  const isInWishlist = (productId: string) => {
    return wishlist.some((item) => item.productId === productId);
  };

  const toggleWishlist = async (product: Product) => {
    if (!user) {
      throw new Error('Please sign in to add products to your wishlist');
    }

    if (isInWishlist(product.id)) {
      await apiRequest(`/wishlist/${product.id}`, { method: 'DELETE' });
      setWishlist((prev) => prev.filter((i) => i.productId !== product.id));
    } else {
      const res = await apiRequest(`/wishlist/${product.id}`, { method: 'POST' });
      if (res.item) {
        setWishlist((prev) => [res.item, ...prev]);
      }
    }
  };

  const removeFromWishlist = async (productId: string) => {
    if (user) {
      await apiRequest(`/wishlist/${productId}`, { method: 'DELETE' });
    }
    setWishlist((prev) => prev.filter((i) => i.productId !== productId));
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        isInWishlist,
        toggleWishlist,
        removeFromWishlist,
        wishlistCount: wishlist.length,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
};
