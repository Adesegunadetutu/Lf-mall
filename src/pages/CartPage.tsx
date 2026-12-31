import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { formatNaira } from '../data/brandConfig';
import { useCart } from '../context/CartContext';

export default function CartPage() {
  const { cart, updateQty, clearCart, subtotal } = useCart();
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [fulfillment, setFulfillment] = useState<'pickup' | 'delivery'>('pickup');
  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleWhatsAppCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    setSubmitting(true);
    const orderCode = 'LFM-' + Math.floor(1000 + Math.random() * 9000);

    if (supabase) {
      await supabase.from('orders').insert([
        {
          order_code: orderCode,
          customer_name: customerName || 'Mall Customer',
          customer_phone: customerPhone,
          fulfillment_type: fulfillment,
          delivery_address:
            fulfillment === 'delivery' ? address : 'In-Mall Pickup (Abeokuta)',
          note,
          items: cart,
          total_amount: subtotal,
          payment_method: 'whatsapp',
        },
      ]);
    }

    const lines = [
      `Hello *LF Lifestyle Mall*! 👋 New Order *#${orderCode}*`,
      ``,
      `*Customer:* ${customerName || 'Mall Customer'}`,
      customerPhone ? `*Phone:* ${customerPhone}` : null,
      `*Fulfillment:* ${
        fulfillment === 'pickup'
          ? '🏬 In-Mall Pickup (Abeokuta)'
          : `🛵 Doorstep Delivery (${address})`
      }`,
      ``,
      `*ORDER ITEMS:*`,
      ...cart.map(
        (item, idx) =>
          `${idx + 1}. *[${item.brandName}]* ${item.name} (${item.option}) x${
            item.qty
          } — ${formatNaira(item.price * item.qty)}`
      ),
      ``,
      `*TOTAL: ${formatNaira(subtotal)}*`,
      note ? `*Note:* ${note}` : null,
    ].filter(Boolean);

    const whatsappNumber =
      (import.meta.env.VITE_WHATSAPP_NUMBER as string) || '2348000000000';
    const url = `https://whatsapp.com{whatsappNumber}&text=${encodeURIComponent(
      lines.join('\n')
    )}`;

    setSubmitting(false);
    clearCart();
    window.open(url, '_blank');
  };

  return (
    <section className="bg-slate-50 text-slate-900 dark:bg-[#0e1118] dark:text-white min-h-screen py-10 px-4 sm:px-6 transition-colors duration-300">
      <div className="max-w-5xl mx-auto">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-pink-600 dark:text-pink-400 hover:underline mb-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Continue Shopping at LF Lifestyle Mall</span>
        </Link>
        <h1 className="text-3xl font-extrabold mb-8">
          Cart & Checkout 🛍️
        </h1>

        {cart.length === 0 ? (
          <div className="bg-white border border-slate-200 dark:bg-[#161924] dark:border-white/10 rounded-3xl p-12 text-center space-y-4 shadow-sm">
            <div className="text-6xl">🛒</div>
            <h2 className="text-xl font-extrabold">Your mall bag is empty</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              Add items from LF Fitwears, Leemah Cakes n Wow, or LF Cafe into
              one combined order.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                to="/store/fitwears"
                className="bg-sky-500 hover:bg-sky-600 text-white text-xs font-extrabold px-4 py-3 rounded-xl"
              >
                Shop LF Fitwears
              </Link>
              <Link
                to="/store/cakes"
                className="bg-pink-600 hover:bg-pink-700 text-white text-xs font-extrabold px-4 py-3 rounded-xl"
              >
                Shop Cakes n Wow
              </Link>
              <Link
                to="/store/cafe"
                className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-extrabold px-4 py-3 rounded-xl"
              >
                Shop LF Cafe
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Cart Items List */}
            <div className="lg:col-span-2 space-y-4">
              {cart.map((item, idx) => (
                <div
                  key={`${item.id}-${item.option}`}
                  className="bg-white border border-slate-200 dark:bg-[#161924] dark:border-white/10 rounded-2xl p-4 flex items-center justify-between gap-4 shadow-sm"
                >
                  <div className="flex items-center gap-4">
                    {item.image_url && !item.image_url.includes('unsplash.com') ? (
                      <img
                        src={item.image_url}
                        alt={item.name}
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                        className="w-16 h-16 rounded-2xl object-cover shrink-0"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-white/10 flex items-center justify-center text-3xl shrink-0">
                        {item.emoji}
                      </div>
                    )}
                    <div>
                      <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-pink-100 text-pink-700 dark:bg-pink-500/20 dark:text-pink-400">
                        {item.brandName}
                      </span>
                      <h3 className="font-extrabold text-sm mt-1">
                        {item.name}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {item.optionLabel}: <strong>{item.option}</strong> •{' '}
                        {formatNaira(item.price)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateQty(idx, -1)}
                      className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/10 dark:hover:bg-white/20 font-extrabold"
                    >
                      -
                    </button>
                    <span className="w-6 text-center font-extrabold text-sm">
                      {item.qty}
                    </span>
                    <button
                      onClick={() => updateQty(idx, 1)}
                      className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/10 dark:hover:bg-white/20 font-extrabold"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Checkout Summary */}
            <form
              onSubmit={handleWhatsAppCheckout}
              className="bg-white border border-slate-200 dark:bg-[#161924] dark:border-white/10 rounded-3xl p-6 space-y-4 h-fit shadow-sm"
            >
              <h2 className="font-extrabold text-lg border-b border-slate-100 dark:border-white/10 pb-3">
                Order Summary
              </h2>

              <div className="space-y-3 text-sm">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                    Your Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Zainab Adeyemi"
                    className="w-full bg-slate-50 border border-slate-200 text-slate-900 dark:bg-[#0e1118] dark:border-white/15 dark:text-white rounded-xl px-3 py-2 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                    Phone Number *
                  </label>
                  <input
                    required
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="080..."
                    className="w-full bg-slate-50 border border-slate-200 text-slate-900 dark:bg-[#0e1118] dark:border-white/15 dark:text-white rounded-xl px-3 py-2 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                    Pickup or Delivery
                  </label>
                  <select
                    value={fulfillment}
                    onChange={(e) =>
                      setFulfillment(e.target.value as 'pickup' | 'delivery')
                    }
                    className="w-full bg-slate-50 border border-slate-200 text-slate-900 dark:bg-[#0e1118] dark:border-white/15 dark:text-white rounded-xl px-3 py-2 text-xs font-semibold"
                  >
                    <option value="pickup">🏬 In-Mall Pickup (Abeokuta)</option>
                    <option value="delivery">
                      🛵 Doorstep Delivery (Abeokuta / Lagos)
                    </option>
                  </select>
                </div>

                {fulfillment === 'delivery' && (
                  <div>
                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                      Delivery Address *
                    </label>
                    <input
                      required
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Street / Estate / City"
                      className="w-full bg-slate-50 border border-slate-200 text-slate-900 dark:bg-[#0e1118] dark:border-white/15 dark:text-white rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                    Special Note (Optional)
                  </label>
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Cake inscription, pickup time..."
                    className="w-full bg-slate-50 border border-slate-200 text-slate-900 dark:bg-[#0e1118] dark:border-white/15 dark:text-white rounded-xl px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="border-t border-slate-100 dark:border-white/10 pt-3 flex items-center justify-between">
                <span className="text-sm font-bold text-slate-600 dark:text-slate-400">
                  Total
                </span>
                <span className="text-xl font-extrabold">
                  {formatNaira(subtotal)}
                </span>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-3.5 rounded-2xl shadow-lg transition text-sm"
              >
                {submitting
                  ? 'Saving Order...'
                  : '💬 Submit Order on WhatsApp'}
              </button>

              <button
                type="button"
                disabled
                className="w-full bg-sky-50 border border-sky-200 text-sky-700 dark:bg-sky-500/10 dark:border-sky-500/30 dark:text-sky-300 font-bold py-3 rounded-2xl text-xs cursor-not-allowed"
              >
                💳 Paystack Instant Checkout (Coming Soon)
              </button>
            </form>
          </div>
        )}
      </div>
    </section>
  );
}
