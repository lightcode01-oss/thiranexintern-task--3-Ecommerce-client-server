import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingBag, Trash2, Plus, Minus, ArrowRight } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { formatCurrency } from '../../utils/currency';
import { Link as RouterLink } from 'react-router-dom';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    subtotal,
    shipping,
    tax,
    total,
  } = useCart();

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsCartOpen(false)}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50"
          />

          {/* Drawer Container */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-dark-card border-l border-dark-border z-50 flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="p-5 border-b border-dark-border flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-brand-500" />
                <h2 className="font-semibold text-lg text-white">Your Shopping Cart</h2>
                <span className="text-xs bg-brand-500/20 text-brand-400 px-2 py-0.5 rounded-full font-medium">
                  {cart.reduce((a, b) => a + b.quantity, 0)} items
                </span>
              </div>
              <button
                onClick={() => setIsCartOpen(false)}
                className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-dark-surface transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Cart Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400">
                  <div className="w-16 h-16 rounded-full bg-dark-surface flex items-center justify-center mb-4 text-slate-500">
                    <ShoppingBag className="w-8 h-8" />
                  </div>
                  <h3 className="text-lg font-medium text-white mb-1">Your cart is empty</h3>
                  <p className="text-sm text-slate-400 mb-6">
                    Looks like you haven't added any products to your cart yet.
                  </p>
                  <RouterLink
                    to="/shop"
                    onClick={() => setIsCartOpen(false)}
                    className="px-5 py-2.5 bg-brand-600 hover:bg-brand-500 text-white rounded-xl text-sm font-medium transition"
                  >
                    Explore Products
                  </RouterLink>
                </div>
              ) : (
                cart.map((item) => {
                  const price = item.product.discountPrice ?? item.product.price;
                  return (
                    <div
                      key={item.productId}
                      className="flex gap-4 p-3 rounded-xl bg-dark-surface/50 border border-dark-border/50 hover:border-dark-border transition"
                    >
                      <img
                        src={item.product.images[0]}
                        alt={item.product.name}
                        className="w-20 h-20 object-cover rounded-lg bg-dark-bg"
                      />
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <h4 className="text-sm font-medium text-white truncate">
                            {item.product.name}
                          </h4>
                          <p className="text-xs text-slate-400 mt-0.5">
                            {formatCurrency(price)} each
                          </p>
                        </div>

                        <div className="flex items-center justify-between mt-2">
                          {/* Quantity Controls */}
                          <div className="flex items-center border border-dark-border rounded-lg bg-dark-bg">
                            <button
                              onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                              disabled={item.quantity <= 1}
                              className="p-1 text-slate-400 hover:text-white disabled:opacity-30"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-2 text-xs font-semibold text-white">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                              disabled={item.quantity >= item.product.stock}
                              className="p-1 text-slate-400 hover:text-white disabled:opacity-30"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className="text-sm font-bold text-white">
                              {formatCurrency(price * item.quantity)}
                            </span>
                            <button
                              onClick={() => removeFromCart(item.productId)}
                              className="text-slate-500 hover:text-rose-400 transition"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer Summary */}
            {cart.length > 0 && (
              <div className="p-5 border-t border-dark-border bg-dark-card/95 space-y-3">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-slate-400">
                    <span>Subtotal</span>
                    <span className="text-white font-medium">{formatCurrency(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Shipping</span>
                    <span className="text-white font-medium">
                      {shipping === 0 ? (
                        <span className="text-emerald-400">FREE</span>
                      ) : (
                        formatCurrency(shipping)
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Estimated Tax (8%)</span>
                    <span className="text-white font-medium">{formatCurrency(tax)}</span>
                  </div>
                  <div className="flex justify-between text-base font-bold text-white pt-2 border-t border-dark-border">
                    <span>Total</span>
                    <span className="text-brand-400">{formatCurrency(total)}</span>
                  </div>
                </div>

                <div className="pt-2 flex gap-3">
                  <RouterLink
                    to="/cart"
                    onClick={() => setIsCartOpen(false)}
                    className="flex-1 py-3 px-4 rounded-xl border border-dark-border text-slate-200 text-center font-medium text-sm hover:bg-dark-surface transition"
                  >
                    View Cart
                  </RouterLink>
                  <RouterLink
                    to="/checkout"
                    onClick={() => setIsCartOpen(false)}
                    className="flex-1 py-3 px-4 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-medium text-sm text-center flex items-center justify-center gap-2 transition shadow-lg shadow-brand-500/20"
                  >
                    Checkout <ArrowRight className="w-4 h-4" />
                  </RouterLink>
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
