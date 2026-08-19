import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Package, ArrowLeft, MapPin, CreditCard, ShieldCheck } from 'lucide-react';
import { apiRequest } from '../services/api';
import { Order } from '../types';
import { TrackingTimeline } from '../components/order/TrackingTimeline';
import { formatCurrency, formatDate, getStatusBadgeColor } from '../utils/currency';

export const OrderDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (id) {
      apiRequest(`/orders/${id}`)
        .then((res) => setOrder(res.order))
        .catch((err) => console.error('Failed to load order', err))
        .finally(() => setLoading(false));
    }
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 text-center text-slate-400">
        Fetching order tracking details...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-white">Order Not Found</h2>
        <p className="text-slate-400">We couldn't find an order matching that identifier.</p>
        <Link to="/orders" className="inline-block px-5 py-2 bg-brand-600 text-white rounded-xl text-sm">
          Back to Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-dark-border pb-6">
        <div>
          <Link to="/orders" className="inline-flex items-center gap-1 text-xs font-semibold text-brand-400 mb-2">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to My Orders
          </Link>
          <h1 className="text-3xl font-extrabold text-white">Order #{order.orderNumber}</h1>
          <p className="text-xs text-slate-400 mt-1">Placed on {formatDate(order.createdAt)}</p>
        </div>

        <div className="flex items-center gap-3">
          <span className={`text-xs px-3.5 py-1.5 rounded-full font-bold border ${getStatusBadgeColor(order.status)}`}>
            Status: {order.status}
          </span>
          <span className={`text-xs px-3.5 py-1.5 rounded-full font-bold border ${getStatusBadgeColor(order.paymentStatus)}`}>
            Payment: {order.paymentStatus}
          </span>
        </div>
      </div>

      {/* Interactive Delivery Timeline */}
      <div className="space-y-3">
        <h3 className="font-bold text-white text-lg">Delivery Timeline</h3>
        <TrackingTimeline status={order.status} />
      </div>

      {/* Grid: Delivery Info & Payment Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Shipping Address */}
        <div className="bg-dark-card border border-dark-border rounded-2xl p-6 space-y-3">
          <h4 className="font-bold text-white text-base flex items-center gap-2">
            <MapPin className="w-4 h-4 text-brand-400" /> Shipping Destination
          </h4>
          <div className="text-sm text-slate-300 space-y-1">
            <p className="font-bold text-white">{order.shippingAddress.fullName}</p>
            <p>{order.shippingAddress.address}</p>
            <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}</p>
            <p>{order.shippingAddress.country}</p>
            <p className="text-xs text-slate-400 pt-1">Phone: {order.shippingAddress.phone}</p>
          </div>
        </div>

        {/* Payment Summary */}
        <div className="bg-dark-card border border-dark-border rounded-2xl p-6 space-y-3">
          <h4 className="font-bold text-white text-base flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-brand-400" /> Payment & Billing
          </h4>
          <div className="text-sm text-slate-300 space-y-2">
            <div className="flex justify-between">
              <span>Payment Method:</span>
              <span className="font-semibold text-white">{order.paymentMethod}</span>
            </div>
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span className="font-semibold text-white">{formatCurrency(order.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>Shipping:</span>
              <span className="font-semibold text-white">
                {order.shipping === 0 ? <span className="text-emerald-400">FREE</span> : formatCurrency(order.shipping)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Tax (8%):</span>
              <span className="font-semibold text-white">{formatCurrency(order.tax)}</span>
            </div>
            <div className="pt-2 border-t border-dark-border flex justify-between font-extrabold text-base text-white">
              <span>Grand Total:</span>
              <span className="text-brand-400">{formatCurrency(order.total)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Ordered Line Items */}
      <div className="bg-dark-card border border-dark-border rounded-2xl p-6 space-y-4">
        <h4 className="font-bold text-white text-lg flex items-center gap-2">
          <Package className="w-5 h-5 text-brand-400" /> Items in Order ({order.orderItems.length})
        </h4>

        <div className="space-y-3">
          {order.orderItems.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between p-4 bg-dark-surface/50 rounded-xl border border-dark-border/40"
            >
              <div className="flex items-center gap-4">
                {item.product?.images?.[0] ? (
                  <img
                    src={item.product.images[0]}
                    alt={item.productName}
                    className="w-14 h-14 object-cover rounded-lg bg-dark-bg"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-lg bg-dark-bg flex items-center justify-center text-slate-500">
                    <Package className="w-6 h-6" />
                  </div>
                )}
                <div>
                  <h5 className="font-bold text-white text-sm">{item.productName}</h5>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Price at purchase: {formatCurrency(item.productPrice)} × {item.quantity} unit(s)
                  </p>
                </div>
              </div>

              <div className="text-right">
                <span className="font-extrabold text-white text-base">
                  {formatCurrency(item.subtotal)}
                </span>
                {item.product?.slug && (
                  <Link
                    to={`/products/${item.product.slug}`}
                    className="block text-xs text-brand-400 hover:underline mt-0.5"
                  >
                    View Product
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
