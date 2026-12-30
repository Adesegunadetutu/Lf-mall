import { Link } from 'react-router-dom';
import { Store, MapPin, Clock, Sparkles } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function Footer() {
  const { totalItems } = useCart();

  return (
    <footer className="bg-[#181b24] text-slate-300">
      {/* Top Rainbow Gradient Bar */}
      <div className="h-1 w-full bg-gradient-to-r from-violet-500 via-pink-500 to-amber-400" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Column 1: Brand Bio */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-pink-500 to-orange-400 flex items-center justify-center text-white shadow">
              <Store className="w-4 h-4" />
            </div>
            <span className="font-extrabold text-lg text-white">
              LF Lifestyle Mall
            </span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Your ultimate multi-brand shopping destination bringing athletic
            fashion, bespoke celebration cakes, and specialty cafe treats
            together in one seamless digital mall.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-sky-500/15 text-sky-400">
              Activewear
            </span>
            <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-pink-500/15 text-pink-400">
              Bakery
            </span>
            <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-amber-500/15 text-amber-400">
              Cafe
            </span>
          </div>
        </div>

        {/* Column 2: Explore Our Shops */}
        <div>
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-white mb-4">
            Explore Our Shops
          </h4>
          <ul className="space-y-3 text-sm text-slate-400">
            <li>
              <Link
                to="/store/fitwears"
                className="flex items-center gap-2.5 hover:text-white transition"
              >
                <span className="w-2 h-2 rounded-full bg-sky-400" />
                <span>LF Fitwears</span>
              </Link>
            </li>
            <li>
              <Link
                to="/store/cakes"
                className="flex items-center gap-2.5 hover:text-white transition"
              >
                <span className="w-2 h-2 rounded-full bg-pink-500" />
                <span>Leemah Cakes n Wow</span>
              </Link>
            </li>
            <li>
              <Link
                to="/store/cafe"
                className="flex items-center gap-2.5 hover:text-white transition"
              >
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                <span>LF Cafe</span>
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 3: Quick Navigation */}
        <div>
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-white mb-4">
            Quick Navigation
          </h4>
          <ul className="space-y-3 text-sm text-slate-400">
            <li>
              <Link to="/" className="hover:text-white transition">
                Mall Homescreen
              </Link>
            </li>
            <li>
              <Link
                to="/cart"
                className="inline-flex items-center gap-2 hover:text-white transition"
              >
                <span>Unified Cart & WhatsApp Checkout</span>
                <span className="bg-pink-600 text-white text-[11px] font-extrabold px-2 py-0.5 rounded-full">
                  {totalItems}
                </span>
              </Link>
            </li>
            <li className="text-slate-500 text-xs pt-0.5">
              Paystack Instant Checkout (Coming Soon)
            </li>
          </ul>
        </div>

        {/* Column 4: Visit & Delivery */}
        <div>
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-white mb-4">
            Visit & Delivery
          </h4>
          <ul className="space-y-3 text-xs text-slate-400">
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-pink-400 shrink-0 mt-0.5" />
              <span>
                Ibara Housing Estate & Oke-Ilewo, Abeokuta • Delivery across
                Lagos
              </span>
            </li>
            <li className="flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Mon – Sat: 8:00 AM – 8:00 PM</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-sky-400 shrink-0" />
              <span>Order online for fast mall pickup or doorstep dispatch</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Copyright Bar */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            © {new Date().getFullYear()} LF Lifestyle Mall. All three brands
            under one roof.
          </span>
          <div className="flex items-center gap-4">
            <span>LF Fitwears • Leemah Cakes n Wow • LF Cafe</span>
            <Link to="/admin" className="text-slate-600 hover:text-slate-400">
              Staff
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
