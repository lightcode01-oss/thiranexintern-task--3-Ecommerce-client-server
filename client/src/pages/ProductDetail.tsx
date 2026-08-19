import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Heart,
  Truck,
  ShieldCheck,
  RotateCcw,
  Check,
  Plus,
  Minus,
  Star,
  MessageSquare,
} from 'lucide-react';
import { apiRequest } from '../services/api';
import { Product } from '../types';
import { RatingStars } from '../components/ui/RatingStars';
import { formatCurrency, formatDate } from '../utils/currency';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { ProductCard } from '../components/product/ProductCard';

export const ProductDetail: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeImage, setActiveImage] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<'desc' | 'specs' | 'shipping'>('desc');

  // Review Form State
  const [newRating, setNewRating] = useState<number>(5);
  const [newComment, setNewComment] = useState<string>('');
  const [submittingReview, setSubmittingReview] = useState<boolean>(false);
  const [added, setAdded] = useState<boolean>(false);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const res = await apiRequest(`/products/${slug}`);
        setProduct(res.product);
        setRelatedProducts(res.relatedProducts || []);
        if (res.product?.images?.length) {
          setActiveImage(res.product.images[0]);
        }
      } catch (err) {
        console.error('Failed to load product detail', err);
      } finally {
        setLoading(false);
      }
    };

    if (slug) fetchProduct();
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center text-slate-400">
        Loading product specs...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-white">Product Not Found</h2>
        <p className="text-slate-400">The product you requested does not exist or has been moved.</p>
        <Link to="/shop" className="inline-block px-5 py-2.5 bg-brand-600 text-white font-medium rounded-xl">
          Back to Shop
        </Link>
      </div>
    );
  }

  const effectivePrice = product.discountPrice ?? product.price;
  const isWishlisted = isInWishlist(product.id);

  const handleAddToCart = async () => {
    try {
      await addToCart(product, quantity);
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    } catch (err: any) {
      alert(err.message || 'Failed to add item to cart');
    }
  };

  const handleBuyNow = async () => {
    try {
      await addToCart(product, quantity);
      navigate('/checkout');
    } catch (err: any) {
      alert(err.message || 'Failed to process purchase');
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      alert('Please sign in to submit a product review');
      return;
    }

    if (!newComment.trim()) {
      alert('Please enter a review comment');
      return;
    }

    setSubmittingReview(true);
    try {
      await apiRequest('/reviews', {
        method: 'POST',
        body: JSON.stringify({
          productId: product.id,
          rating: newRating,
          comment: newComment,
        }),
      });

      // Refresh product details
      const res = await apiRequest(`/products/${slug}`);
      setProduct(res.product);
      setNewComment('');
      alert('Thank you! Your review has been published.');
    } catch (err: any) {
      alert(err.message || 'Failed to post review');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      {/* Breadcrumb */}
      <div className="text-xs text-slate-400 flex items-center gap-2">
        <Link to="/" className="hover:text-white">Home</Link>
        <span>/</span>
        <Link to="/shop" className="hover:text-white">Shop</Link>
        <span>/</span>
        <Link to={`/shop?category=${product.category?.slug}`} className="hover:text-white">
          {product.category?.name}
        </Link>
        <span>/</span>
        <span className="text-white font-medium truncate max-w-xs">{product.name}</span>
      </div>

      {/* Main Product Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        {/* Left Image Gallery */}
        <div className="space-y-4">
          <div className="aspect-square rounded-3xl overflow-hidden bg-dark-card border border-dark-border relative">
            <img
              src={activeImage || product.images[0]}
              alt={product.name}
              className="w-full h-full object-cover"
            />
            {product.discountPrice && (
              <span className="absolute top-4 left-4 bg-rose-500 text-white font-extrabold text-xs px-3 py-1 rounded-lg">
                SAVE {Math.round(((product.price - product.discountPrice) / product.price) * 100)}%
              </span>
            )}
          </div>

          {/* Thumbnails */}
          {product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(img)}
                  className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition ${
                    activeImage === img ? 'border-brand-500 scale-95' : 'border-dark-border opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt={`${product.name} thumbnail ${idx}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Info Section */}
        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="px-3 py-1 rounded-lg bg-brand-500/10 border border-brand-500/20 text-brand-400 text-xs font-bold uppercase tracking-wider">
                {product.category?.name}
              </span>
              <span className="text-xs text-slate-500">SKU: {product.sku}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold text-white leading-tight">
              {product.name}
            </h1>

            <div className="flex items-center gap-4 mt-3">
              <RatingStars rating={product.rating} reviewCount={product.reviewCount} size={18} />
              <span className="text-xs text-slate-500">|</span>
              <span className={`text-xs font-bold px-2.5 py-1 rounded-md ${
                product.stock > 0 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400'
              }`}>
                {product.stock > 0 ? `In Stock (${product.stock} units)` : 'Out of Stock'}
              </span>
            </div>
          </div>

          {/* Price Block */}
          <div className="p-4 rounded-2xl bg-dark-surface/60 border border-dark-border/60 flex items-baseline gap-3">
            <span className="text-3xl font-extrabold text-white">
              {formatCurrency(effectivePrice)}
            </span>
            {product.discountPrice && (
              <span className="text-base text-slate-500 line-through font-medium">
                {formatCurrency(product.price)}
              </span>
            )}
          </div>

          <p className="text-sm text-slate-300 leading-relaxed">
            {product.shortDescription}
          </p>

          {/* Quantity Selector & Action Buttons */}
          <div className="space-y-4 pt-4 border-t border-dark-border">
            <div className="flex items-center gap-4">
              <span className="text-xs font-semibold uppercase text-slate-400">Quantity</span>
              <div className="flex items-center border border-dark-border rounded-xl bg-dark-card p-1">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1}
                  className="p-2 text-slate-400 hover:text-white disabled:opacity-30"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 font-bold text-white text-sm">{quantity}</span>
                <button
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  disabled={quantity >= product.stock}
                  className="p-2 text-slate-400 hover:text-white disabled:opacity-30"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={handleAddToCart}
                disabled={product.stock === 0}
                className={`flex-1 py-4 rounded-2xl font-bold text-sm transition flex items-center justify-center gap-2 shadow-lg ${
                  added
                    ? 'bg-emerald-500 text-white'
                    : 'bg-brand-600 hover:bg-brand-500 text-white shadow-brand-500/25'
                }`}
              >
                {added ? <Check className="w-5 h-5" /> : <ShoppingBag className="w-5 h-5" />}
                {added ? 'Added to Cart' : 'Add to Cart'}
              </button>

              <button
                onClick={handleBuyNow}
                disabled={product.stock === 0}
                className="flex-1 py-4 rounded-2xl bg-white hover:bg-slate-100 text-dark-bg font-extrabold text-sm transition"
              >
                Buy Now
              </button>

              <button
                onClick={() => toggleWishlist(product)}
                className={`p-4 rounded-2xl border transition ${
                  isWishlisted
                    ? 'border-rose-500 bg-rose-500/20 text-rose-400'
                    : 'border-dark-border bg-dark-card text-slate-300 hover:text-white'
                }`}
                title="Wishlist"
              >
                <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-rose-400' : ''}`} />
              </button>
            </div>
          </div>

          {/* Guarantees */}
          <div className="grid grid-cols-3 gap-3 pt-6 border-t border-dark-border text-center text-xs text-slate-400">
            <div className="p-3 bg-dark-card rounded-xl border border-dark-border">
              <Truck className="w-5 h-5 mx-auto mb-1 text-brand-400" />
              <span>Fast Shipping</span>
            </div>
            <div className="p-3 bg-dark-card rounded-xl border border-dark-border">
              <ShieldCheck className="w-5 h-5 mx-auto mb-1 text-brand-400" />
              <span>2-Year Warranty</span>
            </div>
            <div className="p-3 bg-dark-card rounded-xl border border-dark-border">
              <RotateCcw className="w-5 h-5 mx-auto mb-1 text-brand-400" />
              <span>30-Day Returns</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs: Description / Specifications / Shipping */}
      <div className="bg-dark-card border border-dark-border rounded-3xl p-8 space-y-6">
        <div className="flex border-b border-dark-border gap-8 text-sm font-bold">
          <button
            onClick={() => setActiveTab('desc')}
            className={`pb-4 border-b-2 transition ${
              activeTab === 'desc' ? 'border-brand-500 text-brand-400' : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            Description
          </button>
          <button
            onClick={() => setActiveTab('specs')}
            className={`pb-4 border-b-2 transition ${
              activeTab === 'specs' ? 'border-brand-500 text-brand-400' : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            Specifications
          </button>
          <button
            onClick={() => setActiveTab('shipping')}
            className={`pb-4 border-b-2 transition ${
              activeTab === 'shipping' ? 'border-brand-500 text-brand-400' : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            Shipping & Returns
          </button>
        </div>

        {activeTab === 'desc' && (
          <div className="text-slate-300 text-sm leading-relaxed space-y-4">
            <p>{product.description}</p>
          </div>
        )}

        {activeTab === 'specs' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="flex justify-between p-3 bg-dark-surface rounded-xl text-slate-300">
              <span className="font-medium text-slate-400">SKU Code</span>
              <span className="font-semibold text-white">{product.sku}</span>
            </div>
            <div className="flex justify-between p-3 bg-dark-surface rounded-xl text-slate-300">
              <span className="font-medium text-slate-400">Category</span>
              <span className="font-semibold text-white">{product.category?.name}</span>
            </div>
            <div className="flex justify-between p-3 bg-dark-surface rounded-xl text-slate-300">
              <span className="font-medium text-slate-400">Warranty</span>
              <span className="font-semibold text-white">24 Months Official NEXORA Warranty</span>
            </div>
            <div className="flex justify-between p-3 bg-dark-surface rounded-xl text-slate-300">
              <span className="font-medium text-slate-400">Box Contents</span>
              <span className="font-semibold text-white">Device, Type-C Cable, Manual</span>
            </div>
          </div>
        )}

        {activeTab === 'shipping' && (
          <div className="text-slate-300 text-sm space-y-3">
            <p>• Standard Express Shipping: 2-4 business days.</p>
            <p>• Free shipping applied automatically on all orders above $150.</p>
            <p>• Returns accepted within 30 days of delivery in original packaging.</p>
          </div>
        )}
      </div>

      {/* Customer Reviews Section */}
      <div className="bg-dark-card border border-dark-border rounded-3xl p-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-dark-border pb-6">
          <div>
            <h3 className="text-2xl font-bold text-white flex items-center gap-2">
              <MessageSquare className="w-6 h-6 text-brand-400" /> Customer Reviews
            </h3>
            <p className="text-sm text-slate-400 mt-1">
              Based on {product.reviewCount} verified customer ratings
            </p>
          </div>

          <div className="flex items-center gap-4 p-4 bg-dark-surface rounded-2xl">
            <div className="text-3xl font-extrabold text-white">{product.rating.toFixed(1)}</div>
            <RatingStars rating={product.rating} reviewCount={product.reviewCount} size={20} showText={false} />
          </div>
        </div>

        {/* Submit Review Form */}
        <div className="p-6 bg-dark-surface/50 border border-dark-border/60 rounded-2xl space-y-4">
          <h4 className="font-bold text-white text-base">Write a Customer Review</h4>
          {user ? (
            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-2">Rating</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setNewRating(star)}
                      className={`p-2 rounded-xl border transition ${
                        newRating >= star ? 'border-amber-400 text-amber-400 bg-amber-400/10' : 'border-dark-border text-slate-600'
                      }`}
                    >
                      <Star className="w-5 h-5 fill-current" />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-2">Your Review</label>
                <textarea
                  rows={3}
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Share your experience with this product..."
                  className="w-full bg-dark-bg border border-dark-border rounded-xl p-3 text-sm text-white focus:outline-none focus:border-brand-500"
                />
              </div>

              <button
                type="submit"
                disabled={submittingReview}
                className="px-6 py-2.5 bg-brand-600 hover:bg-brand-500 text-white rounded-xl font-medium text-sm transition"
              >
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          ) : (
            <p className="text-sm text-slate-400">
              Please{' '}
              <Link to="/login" className="text-brand-400 underline font-semibold">
                Sign in
              </Link>{' '}
              to post a review for this product.
            </p>
          )}
        </div>

        {/* Reviews List */}
        <div className="space-y-4">
          {product.reviews && product.reviews.length > 0 ? (
            product.reviews.map((rev) => (
              <div key={rev.id} className="p-5 bg-dark-surface/40 border border-dark-border/40 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-brand-600 flex items-center justify-center font-bold text-white text-xs">
                      {rev.user?.name.charAt(0) || 'U'}
                    </div>
                    <span className="font-bold text-white text-sm">{rev.user?.name || 'Verified Buyer'}</span>
                  </div>
                  <span className="text-xs text-slate-500">{formatDate(rev.createdAt)}</span>
                </div>
                <RatingStars rating={rev.rating} size={14} showText={false} />
                <p className="text-sm text-slate-300">{rev.comment}</p>
              </div>
            ))
          ) : (
            <p className="text-sm text-slate-500 text-center py-4">No customer reviews yet. Be the first to review!</p>
          )}
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="space-y-6">
          <h3 className="text-2xl font-bold text-white">Related Products</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
