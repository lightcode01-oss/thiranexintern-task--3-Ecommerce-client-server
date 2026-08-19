import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { formatCurrency } from '../utils/currency';

export const WishlistPage: React.FC = () => {
  const { wishlist, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();

  const handleMoveToCart = async (product: any) => {
    try {
      await addToCart(product, 1);
      await removeFromWishlist(product.id);
    } catch (err: any) {
      alert(err.message || 'Failed to move to cart');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="border-b border-dark-border pb-4 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-white flex items-center gap-2">
            <Heart className="w-7 h-7 text-rose-500 fill-rose-500" /> Saved Wishlist
          </h1>
          <p className="text-sm text-slate-400 mt-1">You have {wishlist.length} item(s) saved</p>
        </div>
      </div>

      {wishlist.length === 0 ? (
        <div className="bg-dark-card border border-dark-border rounded-2xl p-12 text-center text-slate-400 space-y-4">
          <Heart className="w-12 h-12 mx-auto text-slate-600" />
          <h3 className="text-xl font-bold text-white">Your wishlist is empty</h3>
          <p className="text-sm text-slate-400">Save products while browsing to view them here later.</p>
          <Link to="/shop" className="inline-block px-5 py-2.5 bg-brand-600 text-white font-medium rounded-xl text-sm">
            Discover Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlist.map((item) => {
            const product = item.product;
            const price = product.discountPrice ?? product.price;

            return (
              <div
                key={item.id}
                className="bg-dark-card border border-dark-border rounded-2xl p-5 flex flex-col justify-between space-y-4 group hover:border-brand-500/40 transition"
              >
                <div className="space-y-3">
                  <div className="aspect-square rounded-xl overflow-hidden bg-dark-surface relative">
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <button
                      onClick={() => removeFromWishlist(product.id)}
                      className="absolute top-3 right-3 p-2 bg-dark-bg/80 text-rose-400 hover:bg-rose-500 hover:text-white rounded-full transition"
                      title="Remove"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div>
                    <span className="text-[10px] uppercase tracking-wider font-bold text-brand-400">
                      {product.category?.name}
                    </span>
                    <Link
                      to={`/products/${product.slug}`}
                      className="block font-bold text-white text-base truncate hover:text-brand-300 transition"
                    >
                      {product.name}
                    </Link>
                    <span className="font-extrabold text-white text-lg mt-1 block">
                      {formatCurrency(price)}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => handleMoveToCart(product)}
                  disabled={product.stock === 0}
                  className="w-full py-3 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-xl text-sm transition flex items-center justify-center gap-2"
                >
                  <ShoppingBag className="w-4 h-4" /> Move to Cart
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
