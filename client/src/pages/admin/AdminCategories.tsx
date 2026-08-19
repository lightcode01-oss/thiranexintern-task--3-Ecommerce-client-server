import React, { useState, useEffect } from 'react';
import { apiRequest } from '../../services/api';
import { Category } from '../../types';
import { Plus, Trash2 } from 'lucide-react';

export const AdminCategories: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await apiRequest('/categories');
      setCategories(res.categories || []);
    } catch (err) {
      console.error('Failed to load categories', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setSubmitting(true);
    try {
      const res = await apiRequest('/categories', {
        method: 'POST',
        body: JSON.stringify({ name, description, image }),
      });
      setCategories((prev) => [...prev, res.category]);
      setName('');
      setDescription('');
      setImage('');
    } catch (err: any) {
      alert(err.message || 'Failed to create category');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Delete category "${name}"?`)) return;

    try {
      await apiRequest(`/categories/${id}`, { method: 'DELETE' });
      setCategories((prev) => prev.filter((c) => c.id !== id));
    } catch (err: any) {
      alert(err.message || 'Failed to delete category');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-white">Category Management</h1>
        <p className="text-sm text-slate-400 mt-1">Organize products into curated storefront categories</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Create Category Form */}
        <form onSubmit={handleCreate} className="bg-dark-card border border-dark-border rounded-2xl p-6 space-y-4 lg:col-span-1 h-fit">
          <h3 className="font-bold text-white text-base border-b border-dark-border pb-3 flex items-center gap-2">
            <Plus className="w-4 h-4 text-brand-400" /> Create Category
          </h3>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Category Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Smart Wearables"
              className="w-full bg-dark-surface border border-dark-border rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-brand-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief overview of items in this category"
              className="w-full bg-dark-surface border border-dark-border rounded-xl p-3 text-sm text-white focus:outline-none focus:border-brand-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Image URL</label>
            <input
              type="text"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              placeholder="https://images.unsplash.com/photo-..."
              className="w-full bg-dark-surface border border-dark-border rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-brand-500"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-xl text-sm transition shadow-lg shadow-brand-500/20"
          >
            {submitting ? 'Creating...' : 'Save Category'}
          </button>
        </form>

        {/* Existing Categories Table */}
        <div className="bg-dark-card border border-dark-border rounded-2xl p-6 lg:col-span-2 space-y-4">
          <h3 className="font-bold text-white text-base border-b border-dark-border pb-3">Existing Categories</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {categories.map((c) => (
              <div key={c.id} className="p-4 bg-dark-surface rounded-xl border border-dark-border/60 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {c.image && <img src={c.image} alt={c.name} className="w-10 h-10 object-cover rounded-lg" />}
                  <div>
                    <h4 className="font-bold text-white text-sm">{c.name}</h4>
                    <p className="text-xs text-slate-400 font-mono">slug: {c.slug}</p>
                  </div>
                </div>
                <button
                  onClick={() => handleDelete(c.id, c.name)}
                  className="p-2 text-rose-400 hover:bg-rose-500/10 rounded-lg transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
