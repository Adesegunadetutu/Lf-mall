import React, { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { BRANDS, formatNaira } from '../data/brandConfig';
import type { BrandId, MallOrder, Product } from '../types/mall';

export default function Admin() {
  const [session, setSession] = useState<Session | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<'orders' | 'add' | 'manage'>('orders');
  const [orders, setOrders] = useState<MallOrder[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  // Add Product Form State
  const [brand, setBrand] = useState<BrandId>('fitwears');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [optionLabel, setOptionLabel] = useState('Size');
  const [optionsText, setOptionsText] = useState('S, M, L, XL');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchDashboardData = async () => {
    if (!supabase) return;
    setLoadingData(true);
    const [{ data: ordersData }, { data: productsData }] = await Promise.all([
      supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false }),
      supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false }),
    ]);

    setOrders((ordersData as MallOrder[]) || []);
    setProducts((productsData as Product[]) || []);
    setLoadingData(false);
  };

  useEffect(() => {
    if (session) {
      fetchDashboardData();
    }
  }, [session]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setAuthError('');
    setAuthLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) setAuthError(error.message);
    setAuthLoading(false);
  };

  const handleBrandChange = (selectedBrand: BrandId) => {
    setBrand(selectedBrand);
    if (selectedBrand === 'fitwears') {
      setOptionLabel('Size');
      setOptionsText('S, M, L, XL');
    } else if (selectedBrand === 'cakes') {
      setOptionLabel('Flavor / Inscription');
      setOptionsText('Vanilla, Chocolate, Red Velvet');
    } else {
      setOptionLabel('Size / Preference');
      setOptionsText('Regular, Large');
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setSaving(true);
    setStatusMsg('');

    try {
      let imageUrl: string | null = null;

      if (imageFile) {
        const ext = imageFile.name.split('.').pop();
        const fileName = `${brand}-${Date.now()}.${ext}`;

        const { error: uploadErr } = await supabase.storage
          .from('product-images')
          .upload(fileName, imageFile);

        if (uploadErr) throw uploadErr;

        const { data } = supabase.storage
          .from('product-images')
          .getPublicUrl(fileName);

        imageUrl = data.publicUrl;
      }

      const optionsArray = optionsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const { error: insertErr } = await supabase.from('products').insert([
        {
          brand,
          name,
          description,
          price: Number(price),
          image_url: imageUrl,
          option_label: optionLabel || 'Option',
          options: optionsArray.length ? optionsArray : ['Standard'],
          in_stock: true,
        },
      ]);

      if (insertErr) throw insertErr;

      setName('');
      setDescription('');
      setPrice('');
      setImageFile(null);
      setStatusMsg('✅ Product published live to the store!');
      fetchDashboardData();
    } catch (err) {
      setStatusMsg(`❌ ${(err as Error).message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!supabase || !window.confirm('Delete this product from the store?')) return;
    await supabase.from('products').delete().eq('id', id);
    fetchDashboardData();
  };

  const toggleOrderStatus = async (order: MallOrder) => {
    if (!supabase) return;
    const nextStatus =
      order.payment_status === 'completed' ? 'pending' : 'completed';

    await supabase
      .from('orders')
      .update({ payment_status: nextStatus })
      .eq('id', order.id);

    fetchDashboardData();
  };

  if (!supabase) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#0e1118] dark:text-white flex items-center justify-center px-4 transition-colors duration-300">
        <div className="max-w-md w-full bg-white border border-slate-200 dark:bg-[#161924] dark:border-white/10 rounded-3xl p-8 text-center space-y-2 shadow-lg">
          <h2 className="text-xl font-extrabold">Supabase Not Configured</h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Add <code>VITE_SUPABASE_URL</code> and{' '}
            <code>VITE_SUPABASE_ANON_KEY</code> to your <code>.env</code> file
            to activate the Staff Admin Portal.
          </p>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#0e1118] dark:text-white flex items-center justify-center px-4 transition-colors duration-300">
        <form
          onSubmit={handleLogin}
          className="max-w-md w-full bg-white border border-slate-200 dark:bg-[#161924] dark:border-white/10 rounded-3xl p-8 space-y-5 shadow-2xl"
        >
          <div className="text-center space-y-1">
            <h1 className="text-2xl font-extrabold">LF Mall Staff Portal</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Sign in to manage products and incoming mall orders
            </p>
          </div>

          {authError && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 dark:bg-rose-500/20 dark:border-rose-500/40 dark:text-rose-300 text-xs font-bold p-3 rounded-xl">
              {authError}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
              Staff Email
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@lflifestylemall.com"
              className="w-full bg-slate-50 border border-slate-200 text-slate-900 dark:bg-[#0e1118] dark:border-white/15 dark:text-white rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
              Password
            </label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-slate-50 border border-slate-200 text-slate-900 dark:bg-[#0e1118] dark:border-white/15 dark:text-white rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={authLoading}
            className="w-full bg-linear-to-r from-pink-600 to-violet-600 hover:opacity-95 text-white font-extrabold py-3 rounded-2xl text-sm transition"
          >
            {authLoading ? 'Signing In...' : 'Sign In to Dashboard'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#0e1118] dark:text-white py-10 px-4 sm:px-6 transition-colors duration-300">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Top Dashboard Bar */}
        <div className="bg-white border border-slate-200 dark:bg-[#161924] dark:border-white/10 rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4 shadow-sm">
          <div>
            <h1 className="text-2xl font-extrabold">
              LF Mall Management Dashboard
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Signed in as <strong>{session.user.email}</strong>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={fetchDashboardData}
              className="bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-white/10 dark:hover:bg-white/15 dark:text-white text-xs font-bold px-4 py-2 rounded-xl transition"
            >
              ↻ Refresh
            </button>
            <button
              onClick={() => supabase?.auth.signOut()}
              className="bg-rose-100 hover:bg-rose-200 text-rose-700 dark:bg-rose-500/20 dark:hover:bg-rose-500/30 dark:text-rose-300 text-xs font-extrabold px-4 py-2 rounded-xl transition"
            >
              Log Out
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-2.5 rounded-xl text-xs font-extrabold transition ${
              activeTab === 'orders'
                ? 'bg-violet-600 text-white shadow'
                : 'bg-white text-slate-700 border border-slate-200 dark:bg-[#161924] dark:text-slate-300 dark:border-white/10'
            }`}
          >
            📦 Incoming Orders ({orders.length})
          </button>
          <button
            onClick={() => setActiveTab('add')}
            className={`px-4 py-2.5 rounded-xl text-xs font-extrabold transition ${
              activeTab === 'add'
                ? 'bg-pink-600 text-white shadow'
                : 'bg-white text-slate-700 border border-slate-200 dark:bg-[#161924] dark:text-slate-300 dark:border-white/10'
            }`}
          >
            ➕ Add New Product
          </button>
          <button
            onClick={() => setActiveTab('manage')}
            className={`px-4 py-2.5 rounded-xl text-xs font-extrabold transition ${
              activeTab === 'manage'
                ? 'bg-sky-600 text-white shadow'
                : 'bg-white text-slate-700 border border-slate-200 dark:bg-[#161924] dark:text-slate-300 dark:border-white/10'
            }`}
          >
            🏷️ Manage Store Items ({products.length})
          </button>
        </div>

        {loadingData && (
          <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">
            Syncing with Supabase...
          </p>
        )}

        {/* TAB 1: INCOMING ORDERS */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="bg-white border border-slate-200 dark:bg-[#161924] dark:border-white/10 rounded-3xl p-10 text-center text-sm text-slate-500 dark:text-slate-400 shadow-sm">
                No orders logged yet. Orders appear here automatically whenever
                a customer submits their cart to WhatsApp.
              </div>
            ) : (
              orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white border border-slate-200 dark:bg-[#161924] dark:border-white/10 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="bg-violet-600 text-white text-xs font-extrabold px-2.5 py-0.5 rounded-lg">
                        #{order.order_code}
                      </span>
                      <span className="font-extrabold text-base">
                        {order.customer_name}
                      </span>
                      {order.customer_phone && (
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          ({order.customer_phone})
                        </span>
                      )}
                      <span
                        className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full ${
                          order.payment_status === 'completed'
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                        }`}
                      >
                        {order.payment_status === 'completed'
                          ? '✓ Fulfilled'
                          : '⏳ Pending WhatsApp'}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      <strong>Fulfillment:</strong> {order.delivery_address}{' '}
                      {order.note ? `• Note: "${order.note}"` : ''}
                    </p>

                    <div className="pt-1 flex flex-wrap gap-2">
                      {(order.items || []).map((item, idx) => (
                        <span
                          key={idx}
                          className="text-xs bg-slate-100 text-slate-800 dark:bg-white/10 dark:text-slate-200 px-2.5 py-1 rounded-lg"
                        >
                          <strong>[{item.brandName}]</strong> {item.name} (
                          {item.option}) ×{item.qty}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between md:flex-col md:items-end gap-3 border-t md:border-t-0 border-slate-100 dark:border-white/10 pt-3 md:pt-0">
                    <span className="font-extrabold text-lg">
                      {formatNaira(order.total_amount)}
                    </span>
                    <button
                      onClick={() => toggleOrderStatus(order)}
                      className="text-xs font-extrabold bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl transition"
                    >
                      {order.payment_status === 'completed'
                        ? 'Mark Pending'
                        : 'Mark Fulfilled ✓'}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 2: ADD NEW PRODUCT */}
        {activeTab === 'add' && (
          <form
            onSubmit={handleAddProduct}
            className="max-w-2xl bg-white border border-slate-200 dark:bg-[#161924] dark:border-white/10 rounded-3xl p-7 space-y-4 shadow-sm"
          >
            <h2 className="font-extrabold text-xl">Add Product to Store</h2>

            {statusMsg && (
              <div className="p-3 rounded-xl bg-slate-100 dark:bg-white/10 text-xs font-extrabold">
                {statusMsg}
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                  Select Brand Store *
                </label>
                <select
                  value={brand}
                  onChange={(e) => handleBrandChange(e.target.value as BrandId)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-900 dark:bg-[#0e1118] dark:border-white/15 dark:text-white rounded-xl px-3 py-2.5 text-sm font-bold"
                >
                  <option value="fitwears">🏋️ LF Fitwears</option>
                  <option value="cakes">🎂 Leemah Cakes n Wow</option>
                  <option value="cafe">☕ LF Cafe</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                  Price in Naira (₦) *
                </label>
                <input
                  required
                  type="number"
                  min="100"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="e.g. 25000"
                  className="w-full bg-slate-50 border border-slate-200 text-slate-900 dark:bg-[#0e1118] dark:border-white/15 dark:text-white rounded-xl px-3 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                Product Name *
              </label>
              <input
                required
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Seamless Ribbed Gym Set"
                className="w-full bg-slate-50 border border-slate-200 text-slate-900 dark:bg-[#0e1118] dark:border-white/15 dark:text-white rounded-xl px-3 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                Short Description
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief product details..."
                className="w-full bg-slate-50 border border-slate-200 text-slate-900 dark:bg-[#0e1118] dark:border-white/15 dark:text-white rounded-xl px-3 py-2 text-sm"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                  Option Type (Size, Flavor...)
                </label>
                <input
                  type="text"
                  value={optionLabel}
                  onChange={(e) => setOptionLabel(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-900 dark:bg-[#0e1118] dark:border-white/15 dark:text-white rounded-xl px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                  Choices (Comma-separated)
                </label>
                <input
                  type="text"
                  value={optionsText}
                  onChange={(e) => setOptionsText(e.target.value)}
                  placeholder="S, M, L, XL"
                  className="w-full bg-slate-50 border border-slate-200 text-slate-900 dark:bg-[#0e1118] dark:border-white/15 dark:text-white rounded-xl px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                Product Photo (Upload from Phone or PC)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                className="w-full text-xs text-slate-600 dark:text-slate-300 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-extrabold file:bg-pink-600 file:text-white hover:file:bg-pink-700"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full bg-pink-600 hover:bg-pink-700 text-white font-extrabold py-3.5 rounded-2xl text-sm transition"
            >
              {saving ? 'Uploading & Publishing...' : 'Publish Product Live'}
            </button>
          </form>
        )}

        {/* TAB 3: MANAGE EXISTING PRODUCTS */}
        {activeTab === 'manage' && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {products.length === 0 ? (
              <div className="col-span-full bg-white border border-slate-200 dark:bg-[#161924] dark:border-white/10 rounded-3xl p-10 text-center text-sm text-slate-500 dark:text-slate-400 shadow-sm">
                No custom products uploaded in Supabase yet. Switch to the "Add
                New Product" tab to upload items.
              </div>
            ) : (
              products.map((item) => (
                <div
                  key={item.id}
                  className="bg-white border border-slate-200 dark:bg-[#161924] dark:border-white/10 rounded-2xl p-4 flex items-center justify-between gap-3 shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.name}
                        className="w-14 h-14 rounded-xl object-cover shrink-0"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-xl bg-slate-100 dark:bg-white/10 flex items-center justify-center text-2xl shrink-0">
                        {BRANDS[item.brand]?.emoji || '🛍️'}
                      </div>
                    )}
                    <div>
                      <span className="text-[10px] font-extrabold uppercase text-pink-600 dark:text-pink-400">
                        {BRANDS[item.brand]?.name || item.brand}
                      </span>
                      <h4 className="font-extrabold text-sm">
                        {item.name}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {formatNaira(item.price)}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleDeleteProduct(item.id)}
                    className="text-xs font-bold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10 px-3 py-2 rounded-xl transition"
                  >
                    Delete
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
