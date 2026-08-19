import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  DollarSign,
  ShoppingBag,
  Package,
  Users,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area,
} from 'recharts';
import { apiRequest } from '../../services/api';
import { formatCurrency, formatDate, getStatusBadgeColor } from '../../utils/currency';

export const AdminDashboard: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    apiRequest('/admin/analytics')
      .then((res) => setData(res))
      .catch((err) => console.error('Failed to load admin metrics', err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-400">
        Loading analytics dashboard...
      </div>
    );
  }

  const stats = data?.stats || {};
  const monthlySales = data?.charts?.monthlySales || [];
  const categoryDistribution = data?.charts?.categoryDistribution || [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-white">Dashboard Overview</h1>
        <p className="text-sm text-slate-400 mt-1">Real-time performance metrics and sales activity</p>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-dark-card border border-dark-border p-6 rounded-2xl space-y-2">
          <div className="flex items-center justify-between text-emerald-400">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Revenue</span>
            <div className="p-2 bg-emerald-500/10 rounded-xl">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-white">{formatCurrency(stats.totalRevenue || 0)}</p>
          <p className="text-[11px] text-emerald-400 flex items-center gap-1 font-semibold">
            <TrendingUp className="w-3.5 h-3.5" /> +14.2% from last month
          </p>
        </div>

        <div className="bg-dark-card border border-dark-border p-6 rounded-2xl space-y-2">
          <div className="flex items-center justify-between text-brand-400">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Orders</span>
            <div className="p-2 bg-brand-500/10 rounded-xl">
              <ShoppingBag className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-white">{stats.totalOrders || 0}</p>
          <p className="text-[11px] text-slate-400 font-semibold">{stats.pendingOrders || 0} pending processing</p>
        </div>

        <div className="bg-dark-card border border-dark-border p-6 rounded-2xl space-y-2">
          <div className="flex items-center justify-between text-indigo-400">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Active Products</span>
            <div className="p-2 bg-indigo-500/10 rounded-xl">
              <Package className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-white">{stats.totalProducts || 0}</p>
          <p className="text-[11px] text-amber-400 font-semibold">{stats.lowStockCount || 0} low stock alerts</p>
        </div>

        <div className="bg-dark-card border border-dark-border p-6 rounded-2xl space-y-2">
          <div className="flex items-center justify-between text-purple-400">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Customers</span>
            <div className="p-2 bg-purple-500/10 rounded-xl">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-white">{stats.totalUsers || 0}</p>
          <p className="text-[11px] text-slate-400 font-semibold">Registered customer accounts</p>
        </div>
      </div>

      {/* Visual Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Revenue Growth Chart */}
        <div className="bg-dark-card border border-dark-border p-6 rounded-2xl space-y-4">
          <h3 className="font-bold text-white text-base">Monthly Revenue Trend</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlySales}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f293d" />
                <XAxis dataKey="month" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#131926', borderColor: '#1f293d', color: '#fff' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown Bar Chart */}
        <div className="bg-dark-card border border-dark-border p-6 rounded-2xl space-y-4">
          <h3 className="font-bold text-white text-base">Product Distribution by Category</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f293d" />
                <XAxis dataKey="name" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip contentStyle={{ backgroundColor: '#131926', borderColor: '#1f293d', color: '#fff' }} />
                <Bar dataKey="productCount" fill="#4f46e5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Grid: Low Stock Alert & Recent Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Low Stock Products List */}
        <div className="bg-dark-card border border-dark-border p-6 rounded-2xl space-y-4">
          <div className="flex items-center justify-between border-b border-dark-border pb-3">
            <h3 className="font-bold text-white text-base flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-400" /> Low Stock Inventory Alert
            </h3>
            <Link to="/admin/products" className="text-xs text-brand-400 hover:underline">Manage</Link>
          </div>

          <div className="space-y-3">
            {data?.lowStockProducts?.length > 0 ? (
              data.lowStockProducts.map((p: any) => (
                <div key={p.id} className="flex justify-between items-center p-3 bg-dark-surface rounded-xl text-xs">
                  <div>
                    <h5 className="font-bold text-white text-sm">{p.name}</h5>
                    <p className="text-slate-400">SKU: {p.sku} · Price: {formatCurrency(p.price)}</p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-400 font-extrabold">
                    {p.stock} left
                  </span>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-500 py-4 text-center">All product inventory levels are healthy.</p>
            )}
          </div>
        </div>

        {/* Recent Orders List */}
        <div className="bg-dark-card border border-dark-border p-6 rounded-2xl space-y-4">
          <div className="flex items-center justify-between border-b border-dark-border pb-3">
            <h3 className="font-bold text-white text-base flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-brand-400" /> Recent Customer Orders
            </h3>
            <Link to="/admin/orders" className="text-xs text-brand-400 hover:underline">View All</Link>
          </div>

          <div className="space-y-3">
            {data?.recentOrders?.map((o: any) => (
              <div key={o.id} className="flex items-center justify-between p-3 bg-dark-surface rounded-xl text-xs">
                <div>
                  <h5 className="font-bold text-white text-sm">{o.orderNumber}</h5>
                  <p className="text-slate-400">{o.user?.name} · {formatDate(o.createdAt)}</p>
                </div>
                <div className="text-right">
                  <span className="font-extrabold text-white text-sm block">{formatCurrency(o.total)}</span>
                  <span className={`px-2 py-0.5 rounded-md font-bold text-[10px] ${getStatusBadgeColor(o.status)}`}>
                    {o.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
