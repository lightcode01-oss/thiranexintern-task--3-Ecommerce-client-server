import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Truck, RotateCcw, Headphones, ArrowRight } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-dark-card border-t border-dark-border mt-20 text-slate-400 text-sm">
      {/* Value Proposition Highlights */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 border-b border-dark-border/60">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-semibold text-white">Free Global Express</h4>
              <p className="text-xs text-slate-400">On all orders over $150</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-semibold text-white">2-Year Warranty</h4>
              <p className="text-xs text-slate-400">Full replacement guarantee</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400">
              <RotateCcw className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-semibold text-white">30-Day Free Returns</h4>
              <p className="text-xs text-slate-400">No questions asked policy</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400">
              <Headphones className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-semibold text-white">24/7 Expert Support</h4>
              <p className="text-xs text-slate-400">Live human technical help</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10">
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center text-white font-bold">
                N
              </div>
              <span className="font-extrabold text-xl text-white tracking-wider">NEXORA</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              Technology designed for the way you live. Discover thoughtfully engineered products built for work, creativity, gaming, and everyday life.
            </p>
            <div className="pt-2">
              <p className="text-xs text-slate-400 mb-2 font-medium">SUBSCRIBE TO OUR NEWSLETTER</p>
              <form onSubmit={(e) => e.preventDefault()} className="flex gap-2 max-w-sm">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="bg-dark-surface border border-dark-border rounded-xl px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-brand-500 flex-1"
                />
                <button
                  type="submit"
                  className="bg-brand-600 hover:bg-brand-500 text-white px-4 py-2 rounded-xl text-sm font-medium transition flex items-center gap-1"
                >
                  Join <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>

          <div>
            <h5 className="font-semibold text-white mb-4 tracking-wider uppercase text-xs">Shop Categories</h5>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/shop?category=audio" className="hover:text-white transition">Audio & Sound</Link></li>
              <li><Link to="/shop?category=gaming" className="hover:text-white transition">Gaming Gear</Link></li>
              <li><Link to="/shop?category=smart-devices" className="hover:text-white transition">Smart Devices</Link></li>
              <li><Link to="/shop?category=workstation" className="hover:text-white transition">Workstation</Link></li>
              <li><Link to="/shop?category=power" className="hover:text-white transition">Power & Charging</Link></li>
            </ul>
          </div>

          <div>
            <h5 className="font-semibold text-white mb-4 tracking-wider uppercase text-xs">Customer Service</h5>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/orders" className="hover:text-white transition">Track Your Order</Link></li>
              <li><Link to="/cart" className="hover:text-white transition">Shopping Cart</Link></li>
              <li><Link to="/profile" className="hover:text-white transition">Account Profile</Link></li>
              <li><Link to="/wishlist" className="hover:text-white transition">Saved Wishlist</Link></li>
              <li><a href="#support" className="hover:text-white transition">Help Center</a></li>
            </ul>
          </div>

          <div>
            <h5 className="font-semibold text-white mb-4 tracking-wider uppercase text-xs">Company & Legal</h5>
            <ul className="space-y-2.5 text-sm">
              <li><a href="#about" className="hover:text-white transition">About NEXORA</a></li>
              <li><a href="#privacy" className="hover:text-white transition">Privacy Policy</a></li>
              <li><a href="#terms" className="hover:text-white transition">Terms of Service</a></li>
              <li><a href="#sitemap" className="hover:text-white transition">Sitemap</a></li>
              <li><a href="#sustainability" className="hover:text-white transition">Sustainability</a></li>
            </ul>
          </div>
        </div>

        <div className="pt-10 mt-10 border-t border-dark-border/60 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} NEXORA Technologies Inc. All rights reserved.</p>
          <div className="flex gap-6">
            <span>Designed for Modern Living</span>
            <span>·</span>
            <span>Production Grade Full-Stack</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
