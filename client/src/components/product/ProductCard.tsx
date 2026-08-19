import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Check } from 'lucide-react';
import { Product } from '../../types';
import { RatingStars } from '../ui/RatingStars';
import { formatCurrency } from '../../utils/currency';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const [added, setAdded] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  const price = product.price;
  const discountPrice = product.discountPrice;
  const isWishlisted = isInWishlist(product.id);

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      setIsAdding(true);
      await addToCart(product, 1);
      setAdded(true);
      setTimeout(() => setAdded(false), 1800);
    } catch (err: any) {
      alert(err.message || 'Failed to add item to cart');
    } finally {
      setIsAdding(false);
    }
  };

  const handleWishlistToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await toggleWishlist(product);
    } catch (err: any) {
      alert(err.message || 'Please sign in to modify wishlist');
    }
  };

  const calculateDiscountPercent = () => {
    if (!discountPrice || discountPrice >= price) return null;
    const discount = ((price - discountPrice) / price) * 100;
    return Math.round(discount);
  };

  const discountPercent = calculateDiscountPercent();

  return (
    <div className="group relative bg-dark-card border border-dark-border rounded-2xl overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1.5 hover:border-brand-500/40 hover:shadow-2xl hover:shadow-brand-500/10">
      {/* Product Image & Badges Overlay */}
      <div className="relative aspect-square w-full overflow-hidden bg-dark-surface/50">
        <Link to={`/products/${product.slug}`} className="block w-full h-full">
          <img
            src={product.images[0]}
            alt={product.name}
            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
          />
        </Link>

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
          {discountPercent && (
            <span className="px-2.5 py-1 rounded-lg text-xs font-extrabold bg-rose-500 text-white shadow-md tracking-wider">
              {discountPercent}% OFF
            </span>
          )}
          {product.featured && (
            <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider bg-brand-500/90 text-white backdrop-blur-md shadow-md">
              Featured
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={handleWishlistToggle}
          className={`absolute top-3 right-3 p-2.5 rounded-full backdrop-blur-md transition z-10 ${
            isWishlisted
              ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/30'
              : 'bg-dark-bg/60 text-slate-300 hover:text-white hover:bg-dark-bg/90'
          }`}
          title={isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-white' : ''}`} />
        </button>

        {/* Low Stock Warning */}
        {product.stock > 0 && product.stock <= 5 && (
          <div className="absolute bottom-3 left-3 bg-amber-500/90 text-slate-950 font-bold text-[10px] uppercase px-2.5 py-1 rounded-md backdrop-blur-sm">
            Only {product.stock} left
          </div>
        )}

        {/* Out of Stock Overlay */}
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-dark-bg/80 backdrop-blur-sm flex items-center justify-center">
            <span className="px-4 py-1.5 bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-bold uppercase rounded-lg">
              Out of Stock
            </span>
          </div>
        )}
      </div>

      {/* Product Content Details */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-[11px] uppercase tracking-wider font-semibold text-brand-400">
              {product.category?.name || 'Technology'}
            </span>
            <RatingStars rating={product.rating} reviewCount={product.reviewCount} size={14} />
          </div>

          <Link
            to={`/products/${product.slug}`}
            className="font-semibold text-white text-base leading-snug line-clamp-1 hover:text-brand-300 transition-colors"
          >
            {product.name}
          </Link>

          <p className="text-xs text-slate-400 line-clamp-2 mt-1 leading-relaxed">
            {product.shortDescription}
          </p>
        </div>

        {/* Price & Add to Cart Footer */}
        <div className="pt-2 border-t border-dark-border/50 flex items-center justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-extrabold text-white">
                {formatCurrency(discountPrice ?? price)}
              </span>
              {discountPrice && discountPrice < price && (
                <span className="text-xs text-slate-500 line-through font-medium">
                  {formatCurrency(price)}
                </span>
              )}
            </div>
          </div>

          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0 || isAdding}
            className={`p-3 rounded-xl transition-all duration-200 flex items-center justify-center ${
              added
                ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/25'
                : 'bg-brand-600 hover:bg-brand-500 text-white disabled:bg-slate-800 disabled:text-slate-500 shadow-md shadow-brand-500/20'
            }`}
            title="Add to Cart"
          >
            {added ? <Check className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
};
