import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ShoppingBag } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { BRANDS, formatNaira } from '../data/brandConfig';
import type { BrandId, Product } from '../types/mall';

import { useCart } from '../context/CartContext';

export default function StorePage() {
  const { brandId } = useParams<{ brandId: BrandId }>();
  const brand = (brandId && BRANDS[brandId]) || BRANDS.fitwears;
  const { addToCart, totalItems } = useCart();

  const [products, setProducts] = useState<Product[]>(brand.fallbackProducts);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let active = true;
    async function loadProducts() {
      setLoading(true);
      if (supabase) {
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .eq('brand', brand.id)
          .eq('in_stock', true)
          .order('created_at', { ascending: false });

        if (active && !error && data && data.length > 0) {
          setProducts(data as Product[]);
          setLoading(false);
          return;
        }
      }
      if (active) {
        setProducts(brand.fallbackProducts);
        setLoading(false);
      }
    }
    loadProducts();
    return () => {
      active = false;
    };
  }, [brand]);

  return (
    <div className="bg-slate-50 text-slate-900 dark:bg-[#0e1118] dark:text-white min-h-screen pb-16 transition-colors duration-300">
      {/* Store Banner */}
      <section className={`${brand.sectionCardHeader} text-white py-12 px-4 sm:px-6`}>
        <div className="max-w-6xl mx-auto">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 bg-black/25 hover:bg-black/40 text-white text-xs font-bold px-4 py-2 rounded-full mb-5 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to LF Lifestyle Mall</span>
          </Link>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <span className="inline-block bg-white/20 text-xs font-bold px-3 py-1 rounded-full mb-2">
                ✨ {brand.collectionTag}
              </span>
              <h1 className="text-3xl sm:text-4xl font-extrabold flex items-center gap-3">
                <span>{brand.emoji}</span>
                <span>{brand.name}</span>
              </h1>
              <p className="text-white/90 text-sm sm:text-base max-w-xl mt-2">
                {brand.description}
              </p>
            </div>

            <Link
              to="/cart"
              className="self-start inline-flex items-center gap-2 bg-[#12151f] hover:bg-black text-white font-extrabold px-5 py-3 rounded-2xl shadow-lg text-sm transition"
            >
              <ShoppingBag className="w-4 h-4 text-pink-400" />
              <span>Go to Cart ({totalItems})</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Product Grid */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-10">
        {loading ? (
          <p className="text-center text-slate-500 dark:text-slate-400 py-12 font-semibold">
            Loading {brand.name} catalog...
          </p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => {
              const opts = product.options?.length ? product.options : ['Standard'];
              const currentOpt = selectedOptions[product.id] || opts[0];

              return (
                <div
                  key={product.id}
                  className="bg-white border border-slate-200/90 hover:border-slate-300 dark:bg-[#161924] dark:border-white/10 dark:hover:border-white/25 rounded-3xl shadow-md hover:shadow-xl transition flex flex-col justify-between overflow-hidden"
                >
                  <div>
                    <div className="relative h-48 bg-slate-100 dark:bg-[#1e2230] overflow-hidden">
                      {product.image_url ? (
                        <img
                          src={product.image_url}
                          alt={product.name}
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-6xl">
                          {product.emoji || brand.emoji}
                        </div>
                      )}
                    </div>

                    <div className="p-5">
                      <span
                        className={`text-[11px] font-extrabold uppercase tracking-wider ${brand.pillText}`}
                      >
                        {brand.name}
                      </span>
                      <h3 className="font-extrabold text-base mt-1">
                        {product.name}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                        {product.description}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 pb-5 space-y-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
                        Select {product.option_label || 'Option'}:
                      </label>
                      <select
                        value={currentOpt}
                        onChange={(e) =>
                          setSelectedOptions((prev) => ({
                            ...prev,
                            [product.id]: e.target.value,
                          }))
                        }
                        className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 text-slate-900 dark:bg-[#0e1118] dark:text-white dark:border-white/15 rounded-xl px-3 py-2"
                      >
                        {opts.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="font-extrabold text-base">
                        {formatNaira(product.price)}
                      </span>
                      <button
                        onClick={() => addToCart(brand, product, currentOpt)}
                        className={`${brand.btnBg} text-white text-xs font-extrabold px-4 py-2.5 rounded-xl shadow transition active:scale-95`}
                      >
                        + Add to Cart
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Switch Between Mall Storefronts */}
        <div className="mt-14 pt-8 border-t border-slate-200 dark:border-white/10">
          <h4 className="font-extrabold text-sm text-slate-700 dark:text-slate-300 mb-4">
            Switch to Another Mall Storefront:
          </h4>
          <div className="flex flex-wrap gap-3">
            {Object.values(BRANDS)
              .filter((b) => b.id !== brand.id)
              .map((other) => (
                <Link
                  key={other.id}
                  to={`/store/${other.id}`}
                  className="flex items-center gap-2 bg-white border border-slate-200 hover:border-slate-300 text-slate-900 dark:bg-[#161924] dark:border-white/15 dark:hover:border-white/30 dark:text-white px-4 py-2.5 rounded-2xl text-xs font-extrabold shadow-sm transition"
                >
                  <span>{other.emoji}</span>
                  <span>Visit {other.name} →</span>
                </Link>
              ))}
          </div>
        </div>
      </section>
    </div>
  );
}
