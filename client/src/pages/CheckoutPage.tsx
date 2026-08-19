import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, CreditCard, Truck, Check, Lock, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatCurrency } from '../utils/currency';
import { apiRequest } from '../services/api';
import { ShippingAddress } from '../types';

export const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const { cart, subtotal, shipping, tax, total, clearCart } = useCart();

  const [step, setStep] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'CARD'>('COD');

  const [shippingAddress, setShippingAddress] = useState<ShippingAddress>({
    fullName: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'United States',
  });

  if (cart.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-white">Your Cart is Empty</h2>
        <p className="text-slate-400">Add products to your cart before proceeding to checkout.</p>
        <Link to="/shop" className="inline-block px-6 py-3 bg-brand-600 text-white font-medium rounded-xl">
          Return to Shop
        </Link>
      </div>
    );
  }

  const handleShippingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !shippingAddress.fullName ||
      !shippingAddress.address ||
      !shippingAddress.city ||
      !shippingAddress.postalCode
    ) {
      alert('Please fill out all required shipping fields');
      return;
    }
    setStep(2);
  };

  const handlePlaceOrder = async () => {
    setIsSubmitting(true);
    try {
      const orderItems = cart.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
      }));

      const res = await apiRequest('/orders', {
        method: 'POST',
        body: JSON.stringify({
          items: orderItems,
          shippingAddress,
          paymentMethod,
        }),
      });

      await clearCart();
      navigate('/order-success', { state: { order: res.order } });
    } catch (err: any) {
      alert(err.message || 'Failed to process order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="border-b border-dark-border pb-4">
        <h1 className="text-3xl font-extrabold text-white">Express Checkout</h1>
        <p className="text-sm text-slate-400 mt-1">Complete your order securely</p>
      </div>

      {/* Step Indicator Header */}
      <div className="flex justify-between items-center max-w-2xl mx-auto bg-dark-card border border-dark-border p-4 rounded-2xl">
        <div className={`flex items-center gap-2 ${step >= 1 ? 'text-brand-400 font-bold' : 'text-slate-500'}`}>
          <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs ${step >= 1 ? 'bg-brand-600 text-white' : 'bg-dark-surface'}`}>
            1
          </div>
          <span>Shipping</span>
        </div>

        <div className="h-0.5 w-12 bg-dark-border" />

        <div className={`flex items-center gap-2 ${step >= 2 ? 'text-brand-400 font-bold' : 'text-slate-500'}`}>
          <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs ${step >= 2 ? 'bg-brand-600 text-white' : 'bg-dark-surface'}`}>
            2
          </div>
          <span>Review</span>
        </div>

        <div className="h-0.5 w-12 bg-dark-border" />

        <div className={`flex items-center gap-2 ${step >= 3 ? 'text-brand-400 font-bold' : 'text-slate-500'}`}>
          <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs ${step >= 3 ? 'bg-brand-600 text-white' : 'bg-dark-surface'}`}>
            3
          </div>
          <span>Payment</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Step Forms Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* STEP 1: Shipping Information */}
          {step === 1 && (
            <form onSubmit={handleShippingSubmit} className="bg-dark-card border border-dark-border rounded-2xl p-6 space-y-4">
              <h3 className="text-xl font-bold text-white flex items-center gap-2 border-b border-dark-border pb-3">
                <Truck className="w-5 h-5 text-brand-400" /> Step 1: Shipping Information
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={shippingAddress.fullName}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, fullName: e.target.value })}
                    className="w-full bg-dark-surface border border-dark-border rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-brand-500"
                    placeholder="John Doe"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Phone Number *</label>
                  <input
                    type="text"
                    required
                    value={shippingAddress.phone}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, phone: e.target.value })}
                    className="w-full bg-dark-surface border border-dark-border rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-brand-500"
                    placeholder="+1 (555) 000-0000"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Street Address *</label>
                <input
                  type="text"
                  required
                  value={shippingAddress.address}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, address: e.target.value })}
                  className="w-full bg-dark-surface border border-dark-border rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-brand-500"
                  placeholder="123 Technology Way, Suite 400"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">City *</label>
                  <input
                    type="text"
                    required
                    value={shippingAddress.city}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                    className="w-full bg-dark-surface border border-dark-border rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-brand-500"
                    placeholder="San Francisco"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">State / Province</label>
                  <input
                    type="text"
                    value={shippingAddress.state}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, state: e.target.value })}
                    className="w-full bg-dark-surface border border-dark-border rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-brand-500"
                    placeholder="CA"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Postal Code *</label>
                  <input
                    type="text"
                    required
                    value={shippingAddress.postalCode}
                    onChange={(e) => setShippingAddress({ ...shippingAddress, postalCode: e.target.value })}
                    className="w-full bg-dark-surface border border-dark-border rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-brand-500"
                    placeholder="94107"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Country</label>
                <input
                  type="text"
                  required
                  value={shippingAddress.country}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, country: e.target.value })}
                  className="w-full bg-dark-surface border border-dark-border rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-brand-500"
                />
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  type="submit"
                  className="px-6 py-3 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-xl text-sm transition flex items-center gap-2 shadow-lg shadow-brand-500/20"
                >
                  Continue to Order Review <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}

          {/* STEP 2: Review & Summary */}
          {step === 2 && (
            <div className="bg-dark-card border border-dark-border rounded-2xl p-6 space-y-6">
              <h3 className="text-xl font-bold text-white border-b border-dark-border pb-3">
                Step 2: Review Order Details
              </h3>

              {/* Shipping Address Recap */}
              <div className="p-4 bg-dark-surface rounded-xl border border-dark-border/60 flex justify-between items-start">
                <div>
                  <h4 className="text-xs font-bold text-brand-400 uppercase">Deliver To</h4>
                  <p className="font-semibold text-white mt-1">{shippingAddress.fullName}</p>
                  <p className="text-xs text-slate-300">{shippingAddress.address}, {shippingAddress.city}, {shippingAddress.state} {shippingAddress.postalCode}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{shippingAddress.phone}</p>
                </div>
                <button
                  onClick={() => setStep(1)}
                  className="text-xs text-brand-400 hover:underline font-medium"
                >
                  Edit
                </button>
              </div>

              {/* Items List */}
              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-white">Cart Items ({cart.length})</h4>
                {cart.map((item) => (
                  <div key={item.productId} className="flex justify-between items-center p-3 bg-dark-surface/50 rounded-xl border border-dark-border/40">
                    <div className="flex items-center gap-3">
                      <img src={item.product.images[0]} alt={item.product.name} className="w-12 h-12 object-cover rounded-lg" />
                      <div>
                        <h5 className="text-sm font-medium text-white">{item.product.name}</h5>
                        <p className="text-xs text-slate-400">Qty: {item.quantity}</p>
                      </div>
                    </div>
                    <span className="font-bold text-white text-sm">
                      {formatCurrency((item.product.discountPrice ?? item.product.price) * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-4 flex justify-between">
                <button
                  onClick={() => setStep(1)}
                  className="px-5 py-2.5 border border-dark-border rounded-xl text-slate-300 text-sm font-medium hover:bg-dark-surface"
                >
                  Back
                </button>
                <button
                  onClick={() => setStep(3)}
                  className="px-6 py-3 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-xl text-sm transition flex items-center gap-2"
                >
                  Proceed to Payment <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Payment Method */}
          {step === 3 && (
            <div className="bg-dark-card border border-dark-border rounded-2xl p-6 space-y-6">
              <h3 className="text-xl font-bold text-white border-b border-dark-border pb-3 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-brand-400" /> Step 3: Payment Selection
              </h3>

              <div className="space-y-3">
                <label
                  onClick={() => setPaymentMethod('COD')}
                  className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition ${
                    paymentMethod === 'COD' ? 'border-brand-500 bg-brand-500/10' : 'border-dark-border bg-dark-surface'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${paymentMethod === 'COD' ? 'border-brand-500 bg-brand-500' : 'border-slate-500'}`}>
                      {paymentMethod === 'COD' && <Check className="w-3 h-3 text-white" />}
                    </div>
                    <div>
                      <h4 className="font-bold text-white text-sm">Test Payment / Cash on Delivery</h4>
                      <p className="text-xs text-slate-400">Pay when your package arrives or test sandbox verification</p>
                    </div>
                  </div>
                </label>

                <label
                  onClick={() => setPaymentMethod('CARD')}
                  className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition ${
                    paymentMethod === 'CARD' ? 'border-brand-500 bg-brand-500/10' : 'border-dark-border bg-dark-surface'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${paymentMethod === 'CARD' ? 'border-brand-500 bg-brand-500' : 'border-slate-500'}`}>
                      {paymentMethod === 'CARD' && <Check className="w-3 h-3 text-white" />}
                    </div>
                    <div>
                      <h4 className="font-bold text-white text-sm">Credit Card (Simulated Direct Sandbox)</h4>
                      <p className="text-xs text-slate-400">Instant test card payment authorization</p>
                    </div>
                  </div>
                </label>
              </div>

              <div className="pt-4 flex justify-between">
                <button
                  onClick={() => setStep(2)}
                  className="px-5 py-2.5 border border-dark-border rounded-xl text-slate-300 text-sm font-medium hover:bg-dark-surface"
                >
                  Back
                </button>
                <button
                  onClick={handlePlaceOrder}
                  disabled={isSubmitting}
                  className="px-8 py-3.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold rounded-xl text-base transition flex items-center gap-2 shadow-xl shadow-emerald-500/20"
                >
                  <Lock className="w-4 h-4" />
                  {isSubmitting ? 'Processing Order...' : `Place Order (${formatCurrency(total)})`}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Summary Column */}
        <div className="lg:col-span-1">
          <div className="bg-dark-card border border-dark-border rounded-2xl p-6 sticky top-28 space-y-4">
            <h3 className="font-bold text-white text-lg border-b border-dark-border pb-3">Order Summary</h3>

            <div className="space-y-2 text-sm text-slate-300">
              <div className="flex justify-between">
                <span>Subtotal ({cart.reduce((a, b) => a + b.quantity, 0)} items)</span>
                <span className="font-medium text-white">{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className="font-medium text-white">
                  {shipping === 0 ? <span className="text-emerald-400 font-bold">FREE</span> : formatCurrency(shipping)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Tax (8%)</span>
                <span className="font-medium text-white">{formatCurrency(tax)}</span>
              </div>
              <div className="pt-3 border-t border-dark-border flex justify-between text-base font-extrabold text-white">
                <span>Total</span>
                <span className="text-brand-400">{formatCurrency(total)}</span>
              </div>
            </div>

            <div className="p-3 bg-dark-surface rounded-xl border border-dark-border/60 text-xs text-slate-400 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-brand-400 flex-shrink-0" />
              <span>Prices recalculated & verified by NEXORA server architecture</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
