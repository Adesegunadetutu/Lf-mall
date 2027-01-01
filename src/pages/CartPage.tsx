import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Upload, CheckCircle2, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { formatNaira } from '../data/brandConfig';
import { useCart } from '../context/CartContext';

const DELIVERY_ZONES = {
  pickup: { label: '🏬 In-Mall Pickup (Isolu, Abeokuta)', fee: 0 },
  abeokuta: { label: '🛵 Doorstep Delivery — Within Abeokuta (₦1,500)', fee: 1500 },
  nationwide: { label: '🚚 Doorstep Delivery — Lagos & Nationwide (₦4,500)', fee: 4500 },
} as const;

type FulfillmentZone = keyof typeof DELIVERY_ZONES;

export default function CartPage() {
  const { cart, updateQty, clearCart, subtotal } = useCart();
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [fulfillment, setFulfillment] = useState<FulfillmentZone>('pickup');
  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const selectedZone = DELIVERY_ZONES[fulfillment];
  const deliveryFee = selectedZone.fee;
  const grandTotal = subtotal + deliveryFee;

  const handleWhatsAppCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    setSubmitting(true);
    const orderCode = 'LFM-' + Math.floor(1000 + Math.random() * 9000);
    let receiptUrl: string | null = null;

    if (supabase) {
      if (receiptFile) {
        const ext = receiptFile.name.split('.').pop();
        const fileName = `receipt-${orderCode}-${Date.now()}.${ext}`;
        const { error: uploadErr } = await supabase.storage
          .from('product-images')
          .upload(fileName, receiptFile);

        if (!uploadErr) {
          const { data } = supabase.storage
            .from('product-images')
            .getPublicUrl(fileName);
          receiptUrl = data.publicUrl;
        }
      }

      await supabase.from('orders').insert([
        {
          order_code: orderCode,
          customer_name: customerName || 'Mall Customer',
          customer_phone: customerPhone,
          fulfillment_type: fulfillment,
          delivery_address:
            fulfillment === 'pickup'
              ? 'In-Mall Pickup (Isolu, Abeokuta)'
              : `${address} (${selectedZone.label})`,
          note: receiptUrl ? `${note} | Receipt: ${receiptUrl}` : note,
          items: cart,
          total_amount: grandTotal,
          payment_method: 'whatsapp',
        },
      ]);
    }

    const lines = [
      `Hello *LF Lifestyle Mall*! 👋 New Order *#${orderCode}*`,
      ``,
      `*Customer:* ${customerName || 'Mall Customer'}`,
      customerPhone ? `*Phone:* ${customerPhone}` : null,
      `*Fulfillment:* ${selectedZone.label}`,
      fulfillment !== 'pickup' ? `*Address:* ${address}` : null,
      ``,
      `*ORDER ITEMS:*`,
      ...cart.map(
        (item, idx) =>
          `${idx + 1}. *[${item.brandName}]* ${item.name} (${item.option}) x${
            item.qty
          } — ${formatNaira(item.price * item.qty)}`
      ),
      ``,
      `*Items Subtotal:* ${formatNaira(subtotal)}`,
      `*Delivery Fee:* ${deliveryFee === 0 ? 'FREE' : formatNaira(deliveryFee)}`,
      `*GRAND TOTAL: ${formatNaira(grandTotal)}*`,
      note ? `*Note:* ${note}` : null,
      receiptUrl
        ? `*Payment Receipt:* ${receiptUrl}`
        : receiptFile
        ? `*Payment Receipt:* Attached (${receiptFile.name}) — sending screenshot here`
        : `*Payment Receipt:* Will attach transfer screenshot here`,
    ].filter(Boolean);

    const whatsappNumber =
      (import.meta.env.VITE_WHATSAPP_NUMBER as string) || '2348000000000';
    const url =
      'https://whatsapp.com' +
      whatsappNumber +
      '&text=' +
      encodeURIComponent(lines.join('\n'));

    setSubmitting(false);
    clearCart();
    setReceiptFile(null);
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
          Cart &amp; Checkout 🛍️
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
                      setFulfillment(e.target.value as FulfillmentZone)
                    }
                    className="w-full bg-slate-50 border border-slate-200 text-slate-900 dark:bg-[#0e1118] dark:border-white/15 dark:text-white rounded-xl px-3 py-2 text-xs font-semibold"
                  >
                    <option value="pickup">
                      🏬 In-Mall Pickup (Isolu, Abeokuta) — Free
                    </option>
                    <option value="abeokuta">
                      🛵 Doorstep Delivery (Within Abeokuta) — ₦1,500
                    </option>
                    <option value="nationwide">
                      🚚 Doorstep Delivery (Lagos &amp; Nationwide) — ₦4,500
                    </option>
                  </select>
                </div>

                {fulfillment !== 'pickup' && (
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

                {/* Payment Receipt Upload Section */}
                <div className="pt-1">
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">
                    Upload Payment Receipt (Optional)
                  </label>
                  <label className="flex items-center justify-between gap-2 w-full cursor-pointer bg-slate-50 hover:bg-slate-100 border border-dashed border-slate-300 dark:bg-[#0e1118] dark:hover:bg-white/5 dark:border-white/20 rounded-xl px-3 py-2.5 text-xs transition">
                    <span className="flex items-center gap-2 truncate text-slate-600 dark:text-slate-300 font-medium">
                      {receiptFile ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                          <span className="truncate font-bold text-emerald-600 dark:text-emerald-400">
                            {receiptFile.name}
                          </span>
                        </>
                      ) : (
                        <>
                          <Upload className="w-4 h-4 text-pink-500 shrink-0" />
                          <span>Choose transfer receipt (JPG, PNG, PDF)</span>
                        </>
                      )}
                    </span>
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={(e) =>
                        setReceiptFile(e.target.files?.[0] || null)
                      }
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Payment Confirmation Notice */}
              <div className="flex items-start gap-2.5 bg-amber-50 border border-amber-200 text-amber-900 dark:bg-amber-500/10 dark:border-amber-500/25 dark:text-amber-200 rounded-2xl p-3 text-[11px] leading-relaxed">
                <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <span>
                  <strong>Please Note:</strong> Orders will be packed and
                  processed only after confirming receipt of payment.
                </span>
              </div>

              {/* Totals Breakdown */}
              <div className="border-t border-slate-100 dark:border-white/10 pt-3 space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>Items Subtotal</span>
                  <span className="font-bold text-slate-700 dark:text-slate-200">
                    {formatNaira(subtotal)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>Delivery Fee</span>
                  <span className="font-bold text-slate-700 dark:text-slate-200">
                    {deliveryFee === 0 ? 'FREE' : formatNaira(deliveryFee)}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-1.5 border-t border-slate-100 dark:border-white/10">
                  <span className="text-sm font-bold text-slate-600 dark:text-slate-400">
                    Grand Total
                  </span>
                  <span className="text-xl font-extrabold">
                    {formatNaira(grandTotal)}
                  </span>
                </div>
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
