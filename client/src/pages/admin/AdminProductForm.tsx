import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { Category } from '../../types';

export const AdminProductForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);

  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    shortDescription: '',
    price: '',
    discountPrice: '',
    sku: '',
    stock: '',
    images: '',
    categoryId: '',
    featured: false,
    active: true,
  });

  useEffect(() => {
    apiRequest('/categories')
      .then((res) => setCategories(res.categories || []))
      .catch(() => {});

    if (isEdit && id) {
      setLoading(true);
      apiRequest(`/products/${id}`)
        .then((res) => {
          const p = res.product;
          if (p) {
            setFormData({
              name: p.name || '',
              slug: p.slug || '',
              description: p.description || '',
              shortDescription: p.shortDescription || '',
              price: p.price ? p.price.toString() : '',
              discountPrice: p.discountPrice ? p.discountPrice.toString() : '',
              sku: p.sku || '',
              stock: p.stock !== undefined ? p.stock.toString() : '',
              images: Array.isArray(p.images) ? p.images.join('\n') : '',
              categoryId: p.categoryId || '',
              featured: Boolean(p.featured),
              active: Boolean(p.active),
            });
          }
        })
        .catch((err) => alert(err.message || 'Failed to load product for editing'))
        .finally(() => setLoading(false));
    }
  }, [id, isEdit]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.price || !formData.sku || !formData.categoryId) {
      alert('Please fill in all required fields');
      return;
    }

    setSubmitting(true);
    try {
      const imageList = formData.images
        .split('\n')
        .map((s) => s.trim())
        .filter((s) => s.length > 0);

      const payload = {
        ...formData,
        price: parseFloat(formData.price),
        discountPrice: formData.discountPrice ? parseFloat(formData.discountPrice) : null,
        stock: parseInt(formData.stock, 10) || 0,
        images: imageList.length > 0 ? imageList : ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e'],
      };

      if (isEdit && id) {
        await apiRequest(`/products/${id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest('/products', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }

      navigate('/admin/products');
    } catch (err: any) {
      alert(err.message || 'Failed to save product');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="py-20 text-center text-slate-400">Loading product form...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between border-b border-dark-border pb-4">
        <div>
          <Link to="/admin/products" className="inline-flex items-center gap-1 text-xs text-brand-400 font-semibold mb-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Products
          </Link>
          <h1 className="text-3xl font-extrabold text-white">
            {isEdit ? 'Edit Product' : 'Create New Product'}
          </h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-dark-card border border-dark-border rounded-2xl p-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Product Title *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full bg-dark-surface border border-dark-border rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-brand-500"
              placeholder="e.g. NEXORA SoundFlow Pro Headphones"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">SKU Code *</label>
            <input
              type="text"
              required
              value={formData.sku}
              onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
              className="w-full bg-dark-surface border border-dark-border rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-brand-500"
              placeholder="e.g. NX-AUDIO-001"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Regular Price ($) *</label>
            <input
              type="number"
              step="0.01"
              required
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              className="w-full bg-dark-surface border border-dark-border rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-brand-500"
              placeholder="299.99"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Discount Price ($)</label>
            <input
              type="number"
              step="0.01"
              value={formData.discountPrice}
              onChange={(e) => setFormData({ ...formData, discountPrice: e.target.value })}
              className="w-full bg-dark-surface border border-dark-border rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-brand-500"
              placeholder="249.99"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Stock Quantity *</label>
            <input
              type="number"
              required
              value={formData.stock}
              onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
              className="w-full bg-dark-surface border border-dark-border rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-brand-500"
              placeholder="25"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Category *</label>
            <select
              required
              value={formData.categoryId}
              onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
              className="w-full bg-dark-surface border border-dark-border rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-brand-500"
            >
              <option value="">Select Category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Custom Slug (Optional)</label>
            <input
              type="text"
              value={formData.slug}
              onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
              className="w-full bg-dark-surface border border-dark-border rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-brand-500"
              placeholder="nexora-soundflow-pro"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Short Summary *</label>
          <input
            type="text"
            required
            value={formData.shortDescription}
            onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
            className="w-full bg-dark-surface border border-dark-border rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-brand-500"
            placeholder="Brief tagline for product cards"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Full Description *</label>
          <textarea
            rows={4}
            required
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full bg-dark-surface border border-dark-border rounded-xl p-3.5 text-sm text-white focus:outline-none focus:border-brand-500"
            placeholder="Detailed features, specs, and materials..."
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">
            Image URLs (One URL per line)
          </label>
          <textarea
            rows={3}
            value={formData.images}
            onChange={(e) => setFormData({ ...formData, images: e.target.value })}
            className="w-full bg-dark-surface border border-dark-border rounded-xl p-3.5 text-sm text-white focus:outline-none focus:border-brand-500 font-mono text-xs"
            placeholder="https://images.unsplash.com/photo-..."
          />
        </div>

        <div className="flex gap-6 pt-2">
          <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-slate-300">
            <input
              type="checkbox"
              checked={formData.featured}
              onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
              className="w-4 h-4 rounded border-dark-border bg-dark-surface text-brand-600 focus:ring-brand-500"
            />
            Mark as Featured Product
          </label>

          <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-slate-300">
            <input
              type="checkbox"
              checked={formData.active}
              onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
              className="w-4 h-4 rounded border-dark-border bg-dark-surface text-brand-600 focus:ring-brand-500"
            />
            Active in Store Catalog
          </label>
        </div>

        <div className="pt-4 flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="px-8 py-3 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-xl text-sm transition flex items-center gap-2 shadow-lg shadow-brand-500/20"
          >
            <Save className="w-4 h-4" /> {submitting ? 'Saving...' : 'Save Product'}
          </button>
        </div>
      </form>
    </div>
  );
};
