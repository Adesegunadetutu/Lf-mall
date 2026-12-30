import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  ShoppingBag,
  ArrowRight,
  Store,
  ChevronLeft,
  ChevronRight,
  Plus,
} from 'lucide-react';
import { BRANDS, formatNaira } from '../data/brandConfig';
import { supabase } from '../lib/supabase';
import { useCart } from '../context/CartContext';
import type { Product } from '../types/mall';

export default function Home() {
  const brandList = [BRANDS.fitwears, BRANDS.cakes, BRANDS.cafe];
  const { addToCart } = useCart();
  const carouselRef = useRef<HTMLDivElement | null>(null);

  // Interleave starter items across all 3 brands for a balanced default carousel
  const defaultRecent: Product[] = [
    BRANDS.fitwears.fallbackProducts[0],
    BRANDS.cakes.fallbackProducts[0],
    BRANDS.cafe.fallbackProducts[0],
    BRANDS.fitwears.fallbackProducts[1],
    BRANDS.cakes.fallbackProducts[1],
    BRANDS.cafe.fallbackProducts[1],
  ].filter(Boolean);

  const [recentProducts, setRecentProducts] = useState<Product[]>(defaultRecent);

  useEffect(() => {
    let active = true;
    async function loadRecent() {
      if (!supabase) return;
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('in_stock', true)
        .order('created_at', { ascending: false })
        .limit(8);

      if (active && !error && data && data.length > 0) {
        setRecentProducts(data as Product[]);
      }
    }
    loadRecent();
    return () => {
      active = false;
    };
  }, []);

  const scrollCarousel = (direction: 'left' | 'right') => {
    if (!carouselRef.current) return;
    const distance = direction === 'left' ? -320 : 320;
    carouselRef.current.scrollBy({ left: distance, behavior: 'smooth' });
  };

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section className="bg-gradient-to-br from-indigo-600 via-fuchsia-600 to-orange-500 text-white py-14 md:py-20 px-4">
        <div className="max-w-5xl mx-auto text-center space-y-6">
          {/* Pill Badge */}
          <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-md border border-white/25 px-4 py-1.5 rounded-full text-[11px] font-extrabold tracking-wider uppercase">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Abeokuta & Lagos Multi-Brand Destination</span>
          </div>

          {/* Headline with Wavy Yellow Underline */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-tight">
            Three Vibrant Worlds.
            <span className="block text-amber-300 relative w-fit mx-auto mt-1">
              One Colorful Mall.
              <svg
                viewBox="0 0 320 14"
                fill="none"
                className="w-full h-3.5 mt-1 text-amber-300"
                preserveAspectRatio="none"
              >
                <path
                  d="M2 8C30 2 55 13 85 7C115 1 140 13 170 7C200 1 225 13 255 7C285 1 302 10 318 6"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          {/* Subtitle */}
          <p className="max-w-2xl mx-auto text-sm sm:text-base text-white/90 font-medium leading-relaxed">
            Step into LF Fitwears for bold gym gear, indulge at Leemah Cakes n
            Wow for celebration treats, and recharge at LF Cafe—then check out
            together in one unified cart.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3.5 pt-1">
            <a
              href="#storefronts"
              className="inline-flex items-center gap-2 bg-sky-200 hover:bg-white text-slate-950 font-extrabold text-sm px-6 py-3 rounded-full shadow-lg transition"
            >
              <span>Explore Shops</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <Link
              to="/cart"
              className="inline-flex items-center gap-2 bg-[#161925]/90 hover:bg-[#161925] border border-white/20 text-white font-extrabold text-sm px-6 py-3 rounded-full shadow-lg transition"
            >
              <ShoppingBag className="w-4 h-4 text-pink-400" />
              <span>View Cart & Checkout</span>
            </Link>
          </div>

          {/* Frosted Glass Showcase Frame with 3 Cute Storefront Cards */}
          <div className="mt-10 max-w-2xl mx-auto bg-white/15 backdrop-blur-md border border-white/30 rounded-3xl p-4 sm:p-5 shadow-2xl">
            <div className="relative rounded-2xl overflow-hidden bg-gradient-to-b from-sky-200 via-pink-100 to-amber-100 pt-10 pb-6 px-4 sm:px-8">
              {/* Decorative Clouds & Sun */}
              <div className="absolute top-3 left-5 flex items-center gap-2 opacity-90">
                <div className="w-12 h-5 bg-white rounded-full shadow-sm" />
                <div className="w-8 h-4 bg-white/90 rounded-full -mt-2" />
              </div>
              <div className="absolute top-3 right-6 w-8 h-8 rounded-full bg-amber-300 shadow-md shadow-amber-300/60" />

              {/* Three Cute Side-by-Side Storefront Cards */}
              <div className="relative z-10 grid grid-cols-3 gap-2.5 sm:gap-4 items-end">
                {brandList.map((brand) => (
                  <Link
                    key={brand.id}
                    to={`/store/${brand.id}`}
                    className={`group rounded-2xl ${
                      brand.heroCardBg
                    } text-white shadow-xl hover:-translate-y-1.5 transition-all duration-300 overflow-hidden ${
                      brand.featured ? 'pb-5 pt-2 scale-[1.03]' : 'pb-4'
                    }`}
                  >
                    {/* Awning Stripe Header */}
                    <div className="h-3 bg-white/25 border-b border-white/20 mb-3" />

                    {/* White Circle Code */}
                    <div className="w-11 h-11 sm:w-12 sm:h-12 mx-auto rounded-full bg-white text-slate-900 font-extrabold text-[11px] sm:text-xs flex items-center justify-center shadow">
                      {brand.circleCode}
                    </div>

                    {/* Store Name & Pill */}
                    <div className="mt-2.5 px-1.5">
                      <div className="font-extrabold text-[10px] sm:text-xs tracking-wide">
                        {brand.shortTitle}
                      </div>
                      <span className="inline-block mt-1.5 bg-white/20 group-hover:bg-white group-hover:text-slate-900 transition text-[9px] sm:text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                        {brand.name}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. DARK STOREFRONT CARDS SECTION */}
      <section
        id="storefronts"
        className="bg-[#0e1118] text-white pt-16 pb-10 px-4 sm:px-6"
      >
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-xl mx-auto mb-12 space-y-2">
            <span className="inline-flex items-center gap-1.5 bg-white/10 text-slate-300 text-[11px] font-bold px-3.5 py-1 rounded-full">
              <Store className="w-3.5 h-3.5 text-pink-400" />
              Choose Your Storefront
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold">
              Tap a Brand Card to Enter Its Shop
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Each card opens a dedicated shop page with full catalog & cart
              actions
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {brandList.map((brand) => (
              <Link
                key={brand.id}
                to={`/store/${brand.id}`}
                className="group bg-[#161924] border border-white/10 hover:border-white/25 rounded-3xl overflow-hidden shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  {/* Colorful Card Top */}
                  <div
                    className={`${brand.sectionCardHeader} p-5 h-36 flex flex-col justify-between relative overflow-hidden`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center text-xl">
                        {brand.emoji}
                      </div>
                      <span className="bg-black/25 backdrop-blur text-white text-[11px] font-bold px-3 py-1 rounded-full">
                        {brand.badge}
                      </span>
                    </div>

                    <span className="self-start bg-black/25 backdrop-blur text-white text-[11px] font-semibold px-3 py-1 rounded-full">
                      ✨ {brand.collectionTag}
                    </span>
                  </div>

                  {/* Card Details */}
                  <div className="p-6 space-y-2">
                    <h3 className="text-xl font-extrabold text-white">
                      {brand.name}
                    </h3>
                    <p className={`text-xs font-extrabold ${brand.pillText}`}>
                      {brand.tagline}
                    </p>
                    <p className="text-xs text-slate-400 leading-relaxed pt-1">
                      {brand.description}
                    </p>
                  </div>
                </div>

                {/* Enter Shop CTA */}
                <div className="px-6 pb-6 pt-2 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-400">
                    Open Storefront
                  </span>
                  <span
                    className={`${brand.btnBg} text-white text-xs font-extrabold px-4 py-2 rounded-full inline-flex items-center gap-1.5 transition`}
                  >
                    <span>Enter Shop</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. RECENTLY ADDED ACROSS THE MALL CAROUSEL */}
      <section className="bg-[#0e1118] text-white py-14 px-4 sm:px-6 border-t border-white/5">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 bg-pink-500/15 text-pink-400 text-[11px] font-extrabold px-3.5 py-1 rounded-full uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                Fresh Arrivals
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold">
                Recently Added Across the Mall
              </h2>
              <p className="text-xs sm:text-sm text-slate-400">
                New drops from LF Fitwears, Leemah Cakes n Wow, and LF Cafe
              </p>
            </div>

            {/* Carousel Controls */}
            <div className="flex items-center gap-2 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => scrollCarousel('left')}
                aria-label="Scroll left"
                className="w-10 h-10 rounded-full bg-[#161924] hover:bg-white/15 border border-white/15 flex items-center justify-center text-white transition"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => scrollCarousel('right')}
                aria-label="Scroll right"
                className="w-10 h-10 rounded-full bg-[#161924] hover:bg-white/15 border border-white/15 flex items-center justify-center text-white transition"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Horizontal Scrollable Cards */}
          <div
            ref={carouselRef}
            className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {recentProducts.map((product) => {
              const brand = BRANDS[product.brand] || BRANDS.fitwears;
              const defaultOpt = product.options?.[0] || 'Standard';

              return (
                <div
                  key={product.id}
                  className="snap-start shrink-0 w-64 sm:w-72 bg-[#161924] border border-white/10 hover:border-white/25 rounded-3xl overflow-hidden shadow-lg flex flex-col justify-between transition"
                >
                  <div>
                    <Link
                      to={`/store/${brand.id}`}
                      className="block relative h-44 bg-[#1e2230] overflow-hidden group"
                    >
                      {product.image_url ? (
                        <img
                          src={product.image_url}
                          alt={product.name}
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-5xl">
                          {product.emoji || brand.emoji}
                        </div>
                      )}
                      <span
                        className={`absolute top-3 left-3 ${brand.pillBg} backdrop-blur-md bg-[#12151f]/85 ${brand.pillText} text-[10px] font-extrabold px-3 py-1 rounded-full border border-white/10`}
                      >
                        {brand.emoji} {brand.name}
                      </span>
                    </Link>

                    <div className="p-4">
                      <Link
                        to={`/store/${brand.id}`}
                        className="font-extrabold text-sm text-white hover:text-pink-400 transition line-clamp-1"
                      >
                        {product.name}
                      </Link>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                        {product.description}
                      </p>
                    </div>
                  </div>

                  <div className="px-4 pb-4 pt-1 flex items-center justify-between gap-2">
                    <div>
                      <span className="block text-[10px] text-slate-400 font-semibold">
                        {product.option_label}: {defaultOpt}
                      </span>
                      <span className="font-extrabold text-base text-white">
                        {formatNaira(product.price)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => addToCart(brand, product, defaultOpt)}
                      className={`${brand.btnBg} text-white text-xs font-extrabold px-3.5 py-2 rounded-xl inline-flex items-center gap-1 shadow transition active:scale-95`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
