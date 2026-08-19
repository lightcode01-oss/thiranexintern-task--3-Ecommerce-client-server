import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { CheckCircle2, Package, ArrowRight } from 'lucide-react';
import { Order } from '../types';
import { formatCurrency, formatDate } from '../utils/currency';

export const OrderSuccessPage: React.FC = () => {
  const location = useLocation();
  const order: Order | undefined = location.state?.order;

  return (
    <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-8">
      <div className="w-20 h-20 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto shadow-2xl shadow-emerald-500/20 animate-bounce">
        <CheckCircle2 className="w-10 h-10" />
      </div>

      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold text-white">Order Confirmed!</h1>
        <p className="text-slate-300 text-base max-w-lg mx-auto">
          Thank you for choosing NEXORA. Your order has been placed and is currently being prepared for shipment.
        </p>
      </div>

      {order && (
        <div className="bg-dark-card border border-dark-border rounded-2xl p-6 text-left space-y-4 max-w-xl mx-auto">
          <div className="flex justify-between items-center border-b border-dark-border pb-3">
            <div>
              <span className="text-xs text-slate-400 uppercase font-semibold">Order Number</span>
              <p className="font-extrabold text-brand-400 text-lg">{order.orderNumber}</p>
            </div>
            <span className="text-xs bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full font-bold">
              {order.status}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 text-xs text-slate-300">
            <div>
              <span className="text-slate-500">Date</span>
              <p className="font-semibold text-white mt-0.5">{formatDate(order.createdAt)}</p>
            </div>
            <div>
              <span className="text-slate-500">Total Amount</span>
              <p className="font-extrabold text-white mt-0.5">{formatCurrency(order.total)}</p>
            </div>
          </div>

          <div className="pt-2 border-t border-dark-border/60">
            <span className="text-xs text-slate-500">Shipping Address</span>
            <p className="text-xs font-semibold text-white mt-0.5">
              {order.shippingAddress.fullName} — {order.shippingAddress.address}, {order.shippingAddress.city}
            </p>
          </div>
        </div>
      )}

      <div className="flex justify-center gap-4 pt-4">
        {order ? (
          <Link
            to={`/orders/${order.id}`}
            className="px-6 py-3 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-xl text-sm transition flex items-center gap-2"
          >
            <Package className="w-4 h-4" /> Track Order Status
          </Link>
        ) : (
          <Link
            to="/orders"
            className="px-6 py-3 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-xl text-sm transition"
          >
            View My Orders
          </Link>
        )}

        <Link
          to="/shop"
          className="px-6 py-3 border border-dark-border text-slate-300 font-medium rounded-xl text-sm hover:bg-dark-surface transition flex items-center gap-1"
        >
          Continue Shopping <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};
