import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, ShieldCheck, Zap, Award, Star } from 'lucide-react';
import { apiRequest } from '../services/api';
import { Product, Category } from '../types';
import { ProductCard } from '../components/product/ProductCard';

export const Home: React.FC = () => {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [prodRes, catRes] = await Promise.all([
          apiRequest('/products?featured=true&limit=8'),
          apiRequest('/categories'),
        ]);
        setFeaturedProducts(prodRes.products || []);
        setCategories(catRes.categories || []);
      } catch (err) {
        console.error('Failed to load homepage data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="space-y-24 pb-12">
      {/* Hero Section */}
      <section className="relative pt-12 pb-20 md:py-28 overflow-hidden">
        <div className="ambient-glow bg-brand-600 w-[500px] h-[500px] -top-20 -left-20" />
        <div className="ambient-glow bg-indigo-500 w-[400px] h-[400px] top-1/3 -right-20" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Hero Text */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="space-y-6 text-left"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-xs font-semibold uppercase tracking-wider">
                <Sparkles className="w-4 h-4" /> Next-Generation Studio Hardware
              </div>

              <h1 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight leading-tight">
                Technology designed for the way you <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-400 via-indigo-300 to-purple-400">live.</span>
              </h1>

              <p className="text-lg text-slate-300 max-w-xl leading-relaxed font-normal">
                Discover thoughtfully engineered products built for work, creativity, gaming, and everyday life. Precision craftsmanship meets futuristic acoustics.
              </p>

              <div className="pt-4 flex flex-wrap items-center gap-4">
                <Link
                  to="/shop"
                  className="px-8 py-4 rounded-2xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white font-bold text-base transition shadow-xl shadow-brand-500/25 flex items-center gap-3 group"
                >
                  Shop Collection <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>

                <Link
                  to="/shop?featured=true"
                  className="px-8 py-4 rounded-2xl border border-dark-border bg-dark-card/60 hover:bg-dark-surface text-slate-200 font-semibold text-base transition"
                >
                  Explore Products
                </Link>
              </div>

              {/* Social Proof */}
              <div className="pt-8 border-t border-dark-border/50 flex items-center gap-6 text-slate-400 text-xs font-medium">
                <div className="flex items-center gap-1 text-amber-400">
                  <Star className="w-4 h-4 fill-amber-400" />
                  <Star className="w-4 h-4 fill-amber-400" />
                  <Star className="w-4 h-4 fill-amber-400" />
                  <Star className="w-4 h-4 fill-amber-400" />
                  <Star className="w-4 h-4 fill-amber-400" />
                  <span className="text-white font-bold ml-1 text-sm">4.9/5</span>
                </div>
                <span>·</span>
                <span>Over 12,000+ Verified Buyers</span>
              </div>
            </motion.div>

            {/* Hero Visual Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="relative"
            >
              <div className="relative rounded-3xl overflow-hidden border border-dark-border shadow-2xl bg-gradient-to-b from-dark-card to-dark-bg p-3">
                <img
                  src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=1200&auto=format&fit=crop"
                  alt="NEXORA Flagship Headphones"
                  className="w-full h-[450px] object-cover rounded-2xl animate-float"
                />
                <div className="absolute bottom-6 left-6 right-6 p-5 glass-panel rounded-2xl border border-white/10 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase tracking-widest text-brand-400 font-bold">Featured Arrival</span>
                    <h3 className="text-lg font-bold text-white">SoundFlow Pro Wireless</h3>
                    <p className="text-xs text-slate-300">40-Hour ANC Titanium Acoustics</p>
                  </div>
                  <Link
                    to="/products/nexora-soundflow-pro-wireless-headphones"
                    className="p-3 bg-brand-600 hover:bg-brand-500 rounded-xl text-white font-bold transition"
                  >
                    <ArrowRight className="w-5 h-5" />
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Categories Highlights Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-brand-400">Curated Collections</span>
            <h2 className="text-3xl font-extrabold text-white mt-1">Shop by Category</h2>
          </div>
          <Link to="/shop" className="text-sm font-semibold text-brand-400 hover:text-brand-300 flex items-center gap-1">
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {categories.slice(0, 4).map((cat) => (
            <Link
              key={cat.id}
              to={`/shop?category=${cat.slug}`}
              className="group relative h-64 rounded-2xl overflow-hidden border border-dark-border bg-dark-card flex flex-col justify-end p-5 transition-transform duration-300 hover:-translate-y-1"
            >
              {cat.image && (
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 opacity-60"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-dark-bg via-dark-bg/40 to-transparent" />
              <div className="relative z-10">
                <h3 className="text-xl font-bold text-white">{cat.name}</h3>
                <p className="text-xs text-slate-300 line-clamp-1 mt-1">{cat.description}</p>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-400 mt-2 group-hover:translate-x-1 transition-transform">
                  Explore <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-brand-400">Handpicked Hardware</span>
            <h2 className="text-3xl font-extrabold text-white mt-1">Featured Best Sellers</h2>
          </div>
          <p className="text-sm text-slate-400 max-w-md mt-2 md:mt-0">
            Tested for performance, precision, and longevity. Elevate your desk setup today.
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-80 rounded-2xl bg-dark-card animate-pulse border border-dark-border" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Why Choose NEXORA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl bg-gradient-to-r from-dark-card via-dark-surface to-dark-card border border-dark-border p-8 md:p-14 overflow-hidden">
          <div className="ambient-glow bg-brand-500 w-[300px] h-[300px] top-0 right-0" />
          <div className="relative z-10 max-w-3xl space-y-6">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-400">The NEXORA Advantage</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white leading-snug">
              Uncompromising Quality for Creators, Developers, & Daily Enthusiasts.
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4">
              <div className="space-y-2">
                <div className="w-10 h-10 rounded-xl bg-brand-500/20 text-brand-400 flex items-center justify-center font-bold">
                  <Zap className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-white text-base">Ultra Low Latency</h4>
                <p className="text-xs text-slate-400">Instant wireless connection for zero delay audio and input.</p>
              </div>

              <div className="space-y-2">
                <div className="w-10 h-10 rounded-xl bg-brand-500/20 text-brand-400 flex items-center justify-center font-bold">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-white text-base">Crafted to Last</h4>
                <p className="text-xs text-slate-400">Aerospace aluminum chassis and premium components.</p>
              </div>

              <div className="space-y-2">
                <div className="w-10 h-10 rounded-xl bg-brand-500/20 text-brand-400 flex items-center justify-center font-bold">
                  <Award className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-white text-base">2-Year Guarantee</h4>
                <p className="text-xs text-slate-400">Hassle-free replacement warranty on all official hardware.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
