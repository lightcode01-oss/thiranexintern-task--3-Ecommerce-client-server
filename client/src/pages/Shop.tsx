import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiRequest } from '../services/api';
import { Product, Category, ProductFilterParams } from '../types';
import { ProductCard } from '../components/product/ProductCard';
import { ProductFilter } from '../components/product/ProductFilter';
import { SlidersHorizontal, ChevronLeft, ChevronRight, PackageSearch } from 'lucide-react';

export const Shop: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 12, total: 0, pages: 1 });
  const [loading, setLoading] = useState<boolean>(true);
  const [mobileFilterOpen, setMobileFilterOpen] = useState<boolean>(false);

  // Extract filter state from query parameters
  const currentFilters: ProductFilterParams = {
    search: searchParams.get('search') || undefined,
    category: searchParams.get('category') || undefined,
    minPrice: searchParams.get('minPrice') ? parseFloat(searchParams.get('minPrice')!) : undefined,
    maxPrice: searchParams.get('maxPrice') ? parseFloat(searchParams.get('maxPrice')!) : undefined,
    rating: searchParams.get('rating') ? parseInt(searchParams.get('rating')!, 10) : undefined,
    inStock: searchParams.get('inStock') === 'true',
    featured: searchParams.get('featured') === 'true',
    sort: searchParams.get('sort') || 'featured',
    page: searchParams.get('page') ? parseInt(searchParams.get('page')!, 10) : 1,
  };

  // Fetch categories once
  useEffect(() => {
    apiRequest('/categories')
      .then((res) => setCategories(res.categories || []))
      .catch(() => {});
  }, []);

  // Fetch filtered products
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const query = new URLSearchParams();
        if (currentFilters.search) query.set('search', currentFilters.search);
        if (currentFilters.category) query.set('category', currentFilters.category);
        if (currentFilters.minPrice) query.set('minPrice', currentFilters.minPrice.toString());
        if (currentFilters.maxPrice) query.set('maxPrice', currentFilters.maxPrice.toString());
        if (currentFilters.rating) query.set('rating', currentFilters.rating.toString());
        if (currentFilters.inStock) query.set('inStock', 'true');
        if (currentFilters.featured) query.set('featured', 'true');
        if (currentFilters.sort) query.set('sort', currentFilters.sort);
        if (currentFilters.page) query.set('page', currentFilters.page.toString());

        const res = await apiRequest(`/products?${query.toString()}`);
        setProducts(res.products || []);
        if (res.pagination) {
          setPagination(res.pagination);
        }
      } catch (err) {
        console.error('Failed to load products', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [searchParams]);

  const updateFilters = (newFilters: Partial<ProductFilterParams>) => {
    const merged = { ...currentFilters, ...newFilters };
    const newParams = new URLSearchParams();

    Object.entries(merged).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '' && val !== false) {
        newParams.set(key, String(val));
      }
    });

    setSearchParams(newParams);
  };

  const resetFilters = () => {
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header Banner */}
      <div className="border-b border-dark-border pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Product Catalog</h1>
          <p className="text-sm text-slate-400 mt-1">
            Explore {pagination.total} high-performance technology & lifestyle products
          </p>
        </div>

        {/* Mobile Filter Toggle */}
        <button
          onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
          className="lg:hidden px-4 py-2.5 bg-dark-card border border-dark-border text-white rounded-xl font-medium text-sm flex items-center justify-center gap-2"
        >
          <SlidersHorizontal className="w-4 h-4 text-brand-400" /> Filter & Sort
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Desktop Sidebar Filters */}
        <div className="hidden lg:block lg:col-span-1">
          <ProductFilter
            categories={categories}
            filters={currentFilters}
            onFilterChange={updateFilters}
            onReset={resetFilters}
          />
        </div>

        {/* Mobile Filters Drawer */}
        {mobileFilterOpen && (
          <div className="lg:hidden fixed inset-0 z-50 bg-black/80 backdrop-blur-sm p-4 flex flex-col overflow-y-auto">
            <div className="flex justify-end mb-2">
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="px-4 py-2 bg-dark-card border border-dark-border text-white rounded-xl text-xs font-bold"
              >
                Close Filters
              </button>
            </div>
            <ProductFilter
              categories={categories}
              filters={currentFilters}
              onFilterChange={(f) => {
                updateFilters(f);
                setMobileFilterOpen(false);
              }}
              onReset={() => {
                resetFilters();
                setMobileFilterOpen(false);
              }}
            />
          </div>
        )}

        {/* Product Grid Area */}
        <div className="lg:col-span-3 space-y-8">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-80 rounded-2xl bg-dark-card animate-pulse border border-dark-border" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-dark-card border border-dark-border rounded-2xl p-12 text-center text-slate-400 space-y-4">
              <div className="w-16 h-16 rounded-full bg-dark-surface flex items-center justify-center mx-auto text-slate-500">
                <PackageSearch className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-white">No products found</h3>
              <p className="text-sm text-slate-400 max-w-sm mx-auto">
                We couldn't find any products matching your current search parameters or filter criteria.
              </p>
              <button
                onClick={resetFilters}
                className="px-5 py-2.5 bg-brand-600 hover:bg-brand-500 text-white rounded-xl text-sm font-medium transition"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* Pagination Controls */}
              {pagination.pages > 1 && (
                <div className="flex items-center justify-center gap-3 pt-6 border-t border-dark-border">
                  <button
                    disabled={pagination.page <= 1}
                    onClick={() => updateFilters({ page: pagination.page - 1 })}
                    className="p-2.5 rounded-xl border border-dark-border bg-dark-card hover:bg-dark-surface text-slate-300 disabled:opacity-40 transition"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>

                  <span className="text-sm font-medium text-slate-300 px-3">
                    Page {pagination.page} of {pagination.pages}
                  </span>

                  <button
                    disabled={pagination.page >= pagination.pages}
                    onClick={() => updateFilters({ page: pagination.page + 1 })}
                    className="p-2.5 rounded-xl border border-dark-border bg-dark-card hover:bg-dark-surface text-slate-300 disabled:opacity-40 transition"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
