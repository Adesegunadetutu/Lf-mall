import { Link, NavLink } from 'react-router-dom';
import {
  Home,
  Dumbbell,
  Cake,
  Coffee,
  ShoppingBag,
  Store,
  Sun,
  Moon,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';

export default function Navbar() {
  const { totalItems, toast } = useCart();
  const { theme, toggleTheme } = useTheme();

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition ${
      isActive
        ? 'bg-violet-600 text-white shadow-md shadow-violet-600/30'
        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-white dark:hover:bg-white/5'
    }`;

  return (
    <>
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-slate-200 dark:bg-[#12151f] dark:border-white/10 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-linear-to-br from-pink-500 via-rose-500 to-orange-400 flex items-center justify-center text-white shadow-lg group-hover:scale-105 transition">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <span className="font-extrabold text-base sm:text-lg tracking-tight bg-linear-to-r from-pink-600 via-rose-500 to-amber-500 dark:from-pink-400 dark:via-rose-400 dark:to-amber-300 bg-clip-text text-transparent block leading-tight">
                LF Lifestyle Mall
              </span>
              <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                3 Vibrant Stores • 1 Cart
              </span>
            </div>
          </Link>

          {/* Center Nav Links */}
          <nav className="hidden md:flex items-center gap-2">
            <NavLink to="/" end className={navLinkClass}>
              <Home className="w-4 h-4" />
              <span>Home</span>
            </NavLink>
            <NavLink to="/store/fitwears" className={navLinkClass}>
              <Dumbbell className="w-4 h-4" />
              <span>Fitwears</span>
            </NavLink>
            <NavLink to="/store/cakes" className={navLinkClass}>
              <Cake className="w-4 h-4" />
              <span>Cakes</span>
            </NavLink>
            <NavLink to="/store/cafe" className={navLinkClass}>
              <Coffee className="w-4 h-4" />
              <span>Cafe</span>
            </NavLink>
          </nav>

          {/* Right Theme Toggle & Cart Button */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle light or dark mode"
              title={
                theme === 'light'
                  ? 'Switch to Dark Mode'
                  : 'Switch to Light Mode'
              }
              className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 dark:bg-[#1b1f2e] dark:hover:bg-[#23283b] dark:border-white/15 dark:text-amber-300 flex items-center justify-center transition"
            >
              {theme === 'light' ? (
                <Moon className="w-4 h-4" />
              ) : (
                <Sun className="w-4 h-4" />
              )}
            </button>

            <Link
              to="/cart"
              className="flex items-center gap-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-[#1b1f2e] dark:hover:bg-[#23283b] border border-transparent dark:border-white/15 text-white px-4 py-2 rounded-xl font-bold text-sm transition"
            >
              <ShoppingBag className="w-4 h-4 text-pink-400" />
              <span>Cart</span>
              <span className="bg-orange-500 text-white font-extrabold text-xs w-5 h-5 rounded-full flex items-center justify-center">
                {totalItems}
              </span>
            </Link>
          </div>
        </div>

        {/* Mobile Nav Row */}
        <div className="flex md:hidden overflow-x-auto gap-2 px-4 pb-3 text-xs font-bold">
          <NavLink to="/" end className={navLinkClass}>
            <Home className="w-3.5 h-3.5" /> Home
          </NavLink>
          <NavLink to="/store/fitwears" className={navLinkClass}>
            <Dumbbell className="w-3.5 h-3.5" /> Fitwears
          </NavLink>
          <NavLink to="/store/cakes" className={navLinkClass}>
            <Cake className="w-3.5 h-3.5" /> Cakes
          </NavLink>
          <NavLink to="/store/cafe" className={navLinkClass}>
            <Coffee className="w-3.5 h-3.5" /> Cafe
          </NavLink>
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 dark:bg-[#181b24] border border-slate-700 dark:border-white/15 text-white px-5 py-3 rounded-2xl shadow-2xl text-sm font-semibold flex items-center gap-3">
          <span>{toast}</span>
          <Link to="/cart" className="text-amber-400 underline font-bold">
            View Cart
          </Link>
        </div>
      )}
    </>
  );
}
