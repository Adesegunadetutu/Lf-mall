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
import heroCake from '../assets/hero-cake.jpg';
import heroGift from '../assets/hero-gift.jpg';
import heroCafe from '../assets/hero-cafe.jpg';
import heroSurprise from '../assets/hero-surprise.jpg';

import type { Product } from '../types/mall';

export default function Home() {
  const brandList = [BRANDS.fitwears, BRANDS.cakes, BRANDS.cafe];
  const { addToCart } = useCart();
  const carouselRef = useRef<HTMLDivElement | null>(null);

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
      <section className="bg-linear-to-br from-indigo-600 via-fuchsia-600 to-orange-500 text-white py-14 md:py-20 px-4">
        <div className="max-w-5xl mx-auto text-center space-y-6">
          {/* Pill Badge */}
          <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-md border border-white/25 px-4 py-1.5 rounded-full text-[11px] font-extrabold tracking-wider uppercase">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Abeokuta &amp; Lagos Multi-Brand Destination</span>
          </div>

          {/* Headline with Wavy Yellow Underline */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-tight">
            Three Vibrant Brands.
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
            Wow for celebration treats &amp; gifts, and recharge at LF Cafe—then
            check out together in one unified cart.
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
              <span>View Cart &amp; Checkout</span>
            </Link>
          </div>

          {/* Frosted Glass Lifestyle Moodboard Collage */}
          <div className="mt-10 max-w-4xl mx-auto bg-white/15 backdrop-blur-md border border-white/30 rounded-3xl p-3 sm:p-4 shadow-2xl">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {/* Tile 1: Luxury Cakes */}
              <div className="group relative h-44 sm:h-52 rounded-2xl overflow-hidden bg-pink-950/40 shadow-lg">
                <img
                  src={heroCake}
                  alt="Celebration Cakes"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/75 via-black/15 to-transparent" />
                <span className="absolute bottom-3 left-3 text-left">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-pink-300">
                    Bakery
                  </span>
                  <span className="font-extrabold text-xs sm:text-sm text-white">
                    🎂 Custom Cakes
                  </span>
                </span>
              </div>

              {/* Tile 2: Sculpting Gym Wears */}
              <div className="group relative h-44 sm:h-52 rounded-2xl overflow-hidden bg-indigo-950/40 shadow-lg">
                <img
                  src={heroGift}
                  alt="Activewear & Gym Sets"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/75 via-black/15 to-transparent" />
                <span className="absolute bottom-3 left-3 text-left">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-sky-300">
                    Activewear
                  </span>
                  <span className="font-extrabold text-xs sm:text-sm text-white">
                    🏋️ Bold Gym Gear
                  </span>
                </span>
              </div>

              {/* Tile 3: Flower Bouquets & Teddy Bears */}
              <div className="group relative h-44 sm:h-52 rounded-2xl overflow-hidden bg-rose-950/40 shadow-lg">
                <img
                  src={heroSurprise}
                  alt="Flower Bouquets and Teddy Gifts"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/75 via-black/15 to-transparent" />
                <span className="absolute bottom-3 left-3 text-left">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-rose-300">
                    Gifting
                  </span>
                  <span className="font-extrabold text-xs sm:text-sm text-white">
                    💐 Bouquets &amp; Teddies
                  </span>
                </span>
              </div>

              {/* Tile 4: Iced Coffee & Cafe Treats */}
              <div className="group relative h-44 sm:h-52 rounded-2xl overflow-hidden bg-amber-950/40 shadow-lg">
                <img
                  src={heroCafe}
                  alt="Specialty Coffee and Pastries"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/75 via-black/15 to-transparent" />
                <span className="absolute bottom-3 left-3 text-left">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-amber-300">
                    Lounge
                  </span>
                  <span className="font-extrabold text-xs sm:text-sm text-white">
                    ☕ Iced Brews &amp; Bites
                  </span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. STOREFRONT CARDS SECTION (Light + Dark) */}
      <section
        id="storefronts"
        className="bg-slate-50 text-slate-900 dark:bg-[#0e1118] dark:text-white pt-16 pb-10 px-4 sm:px-6 transition-colors duration-300"
      >
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-xl mx-auto mb-12 space-y-2">
            <span className="inline-flex items-center gap-1.5 bg-slate-200/80 text-slate-700 dark:bg-white/10 dark:text-slate-300 text-[11px] font-bold px-3.5 py-1 rounded-full">
              <Store className="w-3.5 h-3.5 text-pink-500 dark:text-pink-400" />
              Choose Your Storefront
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold">
              Tap a Brand Card to Enter Its Shop
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Each card opens a dedicated shop page with full catalog &amp; cart
              actions
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {brandList.map((brand) => (
              <Link
                key={brand.id}
                to={`/store/${brand.id}`}
                className="group bg-white border border-slate-200/90 hover:border-slate-300 dark:bg-[#161924] dark:border-white/10 dark:hover:border-white/25 rounded-3xl overflow-hidden shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  {/* Colorful Card Top */}
                  <div
                    className={`${brand.sectionCardHeader} p-5 h-36 flex flex-col justify-between relative overflow-hidden text-white`}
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
                    <h3 className="text-xl font-extrabold">{brand.name}</h3>
                    <p className={`text-xs font-extrabold ${brand.pillText}`}>
                      {brand.tagline}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed pt-1">
                      {brand.description}
                    </p>
                  </div>
                </div>

                {/* Enter Shop CTA */}
                <div className="px-6 pb-6 pt-2 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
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

      {/* 3. RECENTLY ADDED ACROSS THE MALL CAROUSEL (Light + Dark) */}
      <section className="bg-slate-50 text-slate-900 dark:bg-[#0e1118] dark:text-white py-14 px-4 sm:px-6 border-t border-slate-200/80 dark:border-white/5 transition-colors duration-300">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 bg-pink-100 text-pink-700 dark:bg-pink-500/15 dark:text-pink-400 text-[11px] font-extrabold px-3.5 py-1 rounded-full uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                Fresh Arrivals
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold">
                Recently Added Across the Mall
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                New drops from LF Fitwears, Leemah Cakes n Wow, and LF Cafe
              </p>
            </div>

            {/* Carousel Controls */}
            <div className="flex items-center gap-2 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => scrollCarousel('left')}
                aria-label="Scroll left"
                className="w-10 h-10 rounded-full bg-white hover:bg-slate-100 border border-slate-200 text-slate-800 dark:bg-[#161924] dark:hover:bg-white/15 dark:border-white/15 dark:text-white flex items-center justify-center shadow-sm transition"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => scrollCarousel('right')}
                aria-label="Scroll right"
                className="w-10 h-10 rounded-full bg-white hover:bg-slate-100 border border-slate-200 text-slate-800 dark:bg-[#161924] dark:hover:bg-white/15 dark:border-white/15 dark:text-white flex items-center justify-center shadow-sm transition"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Horizontal Scrollable Cards */}
          <div
            ref={carouselRef}
            className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory scroll-smooth [scrollbar:none] [&::-webkit-scrollbar]:hidden"
          >
            {recentProducts.map((product) => {
              const brand = BRANDS[product.brand] || BRANDS.fitwears;
              const defaultOpt = product.options?.[0] || 'Standard';

              return (
                <div
                  key={product.id}
                  className="snap-start shrink-0 w-64 sm:w-72 bg-white border border-slate-200/90 hover:border-slate-300 dark:bg-[#161924] dark:border-white/10 dark:hover:border-white/25 rounded-3xl overflow-hidden shadow-md flex flex-col justify-between transition"
                >
                  <div>
                    <Link
                      to={`/store/${brand.id}`}
                      className="block relative h-44 bg-slate-100 dark:bg-[#1e2230] overflow-hidden group"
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
                        className={`absolute top-3 left-3 backdrop-blur-md bg-white/90 text-slate-900 dark:bg-[#12151f]/85 ${brand.pillText} text-[10px] font-extrabold px-3 py-1 rounded-full border border-slate-200/60 dark:border-white/10 shadow-sm`}
                      >
                        {brand.emoji} {brand.name}
                      </span>
                    </Link>

                    <div className="p-4">
                      <Link
                        to={`/store/${brand.id}`}
                        className="font-extrabold text-sm hover:text-pink-600 dark:hover:text-pink-400 transition line-clamp-1"
                      >
                        {product.name}
                      </Link>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">
                        {product.description}
                      </p>
                    </div>
                  </div>

                  <div className="px-4 pb-4 pt-1 flex items-center justify-between gap-2">
                    <div>
                      <span className="block text-[10px] text-slate-500 dark:text-slate-400 font-semibold">
                        {product.option_label}: {defaultOpt}
                      </span>
                      <span className="font-extrabold text-base">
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
