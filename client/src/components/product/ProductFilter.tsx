import React from 'react';
import { Category, ProductFilterParams } from '../../types';
import { SlidersHorizontal, RotateCcw, Search } from 'lucide-react';

interface ProductFilterProps {
  categories: Category[];
  filters: ProductFilterParams;
  onFilterChange: (newFilters: Partial<ProductFilterParams>) => void;
  onReset: () => void;
}

export const ProductFilter: React.FC<ProductFilterProps> = ({
  categories,
  filters,
  onFilterChange,
  onReset,
}) => {
  return (
    <div className="bg-dark-card border border-dark-border rounded-2xl p-6 space-y-6">
      <div className="flex items-center justify-between border-b border-dark-border pb-4">
        <div className="flex items-center gap-2 text-white font-semibold">
          <SlidersHorizontal className="w-5 h-5 text-brand-400" />
          <h3>Filters & Sorting</h3>
        </div>
        <button
          onClick={onReset}
          className="text-xs text-slate-400 hover:text-white flex items-center gap-1 transition"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset All
        </button>
      </div>

      {/* Search Input */}
      <div>
        <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
          Search Products
        </label>
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Type keyword..."
            value={filters.search || ''}
            onChange={(e) => onFilterChange({ search: e.target.value, page: 1 })}
            className="w-full bg-dark-surface border border-dark-border rounded-xl pl-9 pr-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-brand-500"
          />
        </div>
      </div>

      {/* Sorting */}
      <div>
        <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
          Sort By
        </label>
        <select
          value={filters.sort || 'featured'}
          onChange={(e) => onFilterChange({ sort: e.target.value })}
          className="w-full bg-dark-surface border border-dark-border rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-500"
        >
          <option value="featured">Featured Collection</option>
          <option value="newest">Newest Arrivals</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="rating">Highest Rated</option>
        </select>
      </div>

      {/* Categories */}
      <div>
        <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
          Category
        </label>
        <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
          <button
            onClick={() => onFilterChange({ category: undefined, page: 1 })}
            className={`w-full text-left px-3 py-2 rounded-xl text-sm transition flex items-center justify-between ${
              !filters.category
                ? 'bg-brand-600/20 text-brand-400 font-semibold border border-brand-500/30'
                : 'text-slate-300 hover:bg-dark-surface hover:text-white'
            }`}
          >
            <span>All Categories</span>
          </button>
          {categories.map((cat) => {
            const isSelected = filters.category === cat.slug || filters.category === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => onFilterChange({ category: cat.slug, page: 1 })}
                className={`w-full text-left px-3 py-2 rounded-xl text-sm transition flex items-center justify-between ${
                  isSelected
                    ? 'bg-brand-600/20 text-brand-400 font-semibold border border-brand-500/30'
                    : 'text-slate-300 hover:bg-dark-surface hover:text-white'
                }`}
              >
                <span>{cat.name}</span>
                {cat._count?.products !== undefined && (
                  <span className="text-xs text-slate-500">{cat._count.products}</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Range Filter */}
      <div>
        <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
          Price Range ($)
        </label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            placeholder="Min ($)"
            value={filters.minPrice ?? ''}
            onChange={(e) =>
              onFilterChange({
                minPrice: e.target.value ? parseFloat(e.target.value) : undefined,
                page: 1,
              })
            }
            className="bg-dark-surface border border-dark-border rounded-xl px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-brand-500"
          />
          <input
            type="number"
            placeholder="Max ($)"
            value={filters.maxPrice ?? ''}
            onChange={(e) =>
              onFilterChange({
                maxPrice: e.target.value ? parseFloat(e.target.value) : undefined,
                page: 1,
              })
            }
            className="bg-dark-surface border border-dark-border rounded-xl px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-brand-500"
          />
        </div>
      </div>

      {/* Rating Filter */}
      <div>
        <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
          Minimum Rating
        </label>
        <div className="space-y-1.5">
          {[4, 3, 2].map((stars) => {
            const isSelected = filters.rating === stars;
            return (
              <button
                key={stars}
                onClick={() =>
                  onFilterChange({
                    rating: isSelected ? undefined : stars,
                    page: 1,
                  })
                }
                className={`w-full text-left px-3 py-1.5 rounded-xl text-sm transition flex items-center gap-2 ${
                  isSelected
                    ? 'bg-amber-500/10 text-amber-400 font-semibold border border-amber-500/30'
                    : 'text-slate-300 hover:bg-dark-surface'
                }`}
              >
                <span>{stars}★ & above</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Availability Toggle */}
      <div className="pt-2 border-t border-dark-border">
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={Boolean(filters.inStock)}
            onChange={(e) => onFilterChange({ inStock: e.target.checked, page: 1 })}
            className="w-4 h-4 rounded border-dark-border text-brand-600 focus:ring-brand-500 bg-dark-surface"
          />
          <span className="text-sm font-medium text-slate-300">In-Stock Items Only</span>
        </label>
      </div>
    </div>
  );
};
