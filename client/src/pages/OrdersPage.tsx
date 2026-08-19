import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, ArrowRight, Clock } from 'lucide-react';
import { apiRequest } from '../services/api';
import { Order } from '../types';
import { formatCurrency, formatDate, getStatusBadgeColor } from '../utils/currency';

export const OrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    apiRequest('/orders')
      .then((res) => setOrders(res.orders || []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 text-center text-slate-400">
        Loading order history...
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="border-b border-dark-border pb-4">
        <h1 className="text-3xl font-extrabold text-white">Order History</h1>
        <p className="text-sm text-slate-400 mt-1">Track and manage your recent NEXORA purchases</p>
      </div>

      {orders.length === 0 ? (
        <div className="bg-dark-card border border-dark-border rounded-2xl p-12 text-center text-slate-400 space-y-4">
          <Package className="w-12 h-12 mx-auto text-slate-500" />
          <h3 className="text-xl font-bold text-white">No Orders Found</h3>
          <p className="text-sm text-slate-400">You haven't placed any orders yet.</p>
          <Link to="/shop" className="inline-block px-5 py-2.5 bg-brand-600 text-white font-medium rounded-xl text-sm">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-dark-card border border-dark-border rounded-2xl p-6 hover:border-brand-500/40 transition space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-dark-border pb-4">
                <div>
                  <span className="text-xs text-slate-400 font-semibold uppercase">Order Number</span>
                  <p className="font-extrabold text-white text-base">{order.orderNumber}</p>
                </div>

                <div className="flex items-center gap-3">
                  <span className={`text-xs px-3 py-1 rounded-full font-bold border ${getStatusBadgeColor(order.status)}`}>
                    {order.status}
                  </span>
                  <Link
                    to={`/orders/${order.id}`}
                    className="p-2 bg-dark-surface hover:bg-dark-border rounded-xl text-white text-xs font-semibold flex items-center gap-1 transition"
                  >
                    Track Order <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-slate-400" />
                  <div>
                    <span className="text-slate-500">Date Placed</span>
                    <p className="font-medium text-white">{formatDate(order.createdAt)}</p>
                  </div>
                </div>

                <div>
                  <span className="text-slate-500">Items Ordered</span>
                  <p className="font-medium text-white">{order.orderItems?.length || 0} product(s)</p>
                </div>

                <div>
                  <span className="text-slate-500">Total Charged</span>
                  <p className="font-extrabold text-brand-400 text-sm">{formatCurrency(order.total)}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
