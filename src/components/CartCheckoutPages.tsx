import { useState, type FormEvent } from 'react';
import { CheckCircle2, Minus, Plus, ShoppingBag, Trash2, Truck } from 'lucide-react';
import type { CartItem, Language, Order, Product, StoreSettings, User } from '../types/ecommerce.ts';
import { calculateCartTotals } from '../utils/commerce.ts';
import { getCopy } from '../i18n/translations.ts';
import { apiRequest } from '../utils/api.ts';

interface CartPageProps {
  lang: Language;
  cart: CartItem[];
  products: Product[];
  settings: StoreSettings;
  onUpdateQuantity: (productId: number, quantity: number) => void;
  onRemoveItem: (productId: number) => void;
  onProceedCheckout: () => void;
  onNavigateShop: () => void;
}

export function CartPage({
  lang,
  cart,
  products,
  settings,
  onUpdateQuantity,
  onRemoveItem,
  onProceedCheckout,
  onNavigateShop,
}: CartPageProps) {
  const t = getCopy(lang);
  const totals = calculateCartTotals(cart, products, settings);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <h1 className="font-display text-3xl font-bold text-[#F8FAFC]">{t.cartTitle}</h1>

      {cart.length === 0 ? (
        <div className="bg-[#141C2F] border border-slate-800 rounded-2xl p-12 text-center space-y-4">
          <ShoppingBag className="w-12 h-12 mx-auto text-slate-600" aria-hidden="true" />
          <p className="text-[#94A3B8]">{t.emptyCart}</p>
          <button
            type="button"
            onClick={onNavigateShop}
            className="px-6 py-3 rounded-lg bg-[#3B82F6] hover:bg-blue-500 text-white text-sm font-semibold btn-glow"
          >
            {t.continueShopping}
          </button>
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 bg-[#141C2F] border border-slate-800 rounded-2xl divide-y divide-slate-800">
            {cart.map((item) => {
              const product = products.find((p) => p.id === item.productId);
              if (!product) return null;
              const name = lang === 'ar' ? product.nameAr : product.nameEn;
              return (
                <div key={product.id} className="p-5 flex flex-col sm:flex-row sm:items-center gap-4">
                  <img
                    src={product.imageUrl}
                    alt={name}
                    referrerPolicy="no-referrer"
                    className="w-24 h-20 rounded-xl object-cover bg-[#10182A] border border-slate-800 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h2 className="font-semibold text-[#F8FAFC]">{name}</h2>
                    <p className="text-xs text-[#94A3B8] font-mono-num mt-0.5">
                      {product.sku} · ${product.price.toFixed(2)}
                    </p>
                  </div>
                  <div className="flex items-center justify-between sm:justify-end gap-4">
                    <div className="inline-flex items-center border border-slate-700 bg-[#10182A] rounded-lg">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(product.id, item.quantity - 1)}
                        aria-label={`Decrease quantity for ${name}`}
                        className="w-9 h-9 flex items-center justify-center text-slate-200 hover:bg-slate-800 rounded-s-lg"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-9 text-center text-sm font-mono-num font-semibold text-[#F8FAFC]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={item.quantity >= product.stock}
                        onClick={() => onUpdateQuantity(product.id, item.quantity + 1)}
                        aria-label={`Increase quantity for ${name}`}
                        className="w-9 h-9 flex items-center justify-center text-slate-200 hover:bg-slate-800 rounded-e-lg disabled:opacity-40"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <span className="font-mono-num font-semibold text-[#F8FAFC] w-24 text-end">
                      ${(product.price * item.quantity).toFixed(2)}
                    </span>

                    <button
                      type="button"
                      onClick={() => onRemoveItem(product.id)}
                      aria-label={`Remove ${name}`}
                      className="p-2 text-[#94A3B8] hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <aside className="lg:col-span-4 bg-[#141C2F] border border-slate-800 rounded-2xl p-6 space-y-5 shadow-xl">
            <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
              {lang === 'ar' ? 'ملخص الطلب' : 'Order Summary'}
            </h2>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between text-[#94A3B8]">
                <span>{t.subtotal}</span>
                <span className="font-mono-num text-[#F8FAFC]">${totals.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[#94A3B8]">
                <span>{t.shipping}</span>
                <span className="font-mono-num text-[#14B8A6] font-medium">
                  {totals.shippingFee === 0 ? t.freeShipping : `$${totals.shippingFee.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#F8FAFC] pt-3 border-t border-slate-800">
                <span>{t.total}</span>
                <span className="font-mono-num">${totals.total.toFixed(2)}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={onProceedCheckout}
              className="w-full py-3 px-4 rounded-lg bg-[#14B8A6] hover:bg-teal-400 text-[#0B1020] text-sm font-bold btn-teal-glow"
            >
              {t.proceedCheckout}
            </button>
          </aside>
        </div>
      )}
    </section>
  );
}

interface CheckoutPageProps {
  lang: Language;
  cart: CartItem[];
  products: Product[];
  settings: StoreSettings;
  currentUser: User | null;
  onOrderCompleted: (order: Order, updatedProducts: Product[]) => void;
  onNavigateShop: () => void;
  onTrackInDashboard: () => void;
}

export function CheckoutPage({
  lang,
  cart,
  products,
  settings,
  currentUser,
  onOrderCompleted,
  onNavigateShop,
  onTrackInDashboard,
}: CheckoutPageProps) {
  const t = getCopy(lang);
  const totals = calculateCartTotals(cart, products, settings);

  const [customerName, setCustomerName] = useState(currentUser?.fullName ?? '');
  const [customerEmail, setCustomerEmail] = useState(currentUser?.email ?? '');
  const [customerPhone, setCustomerPhone] = useState(currentUser?.phone ?? '');
  const [shippingAddress, setShippingAddress] = useState('');
  const [shippingCity, setShippingCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  if (confirmedOrder) {
    return (
      <section className="max-w-2xl mx-auto px-4 sm:px-6 py-14">
        <div className="bg-[#141C2F] border border-slate-800 rounded-2xl p-8 space-y-6 shadow-2xl">
          <div className="flex items-center gap-3 text-[#14B8A6]">
            <CheckCircle2 className="w-8 h-8 shrink-0" aria-hidden="true" />
            <div>
              <h1 className="font-display text-2xl font-bold text-[#F8FAFC]">
                {t.orderConfirmedTitle}
              </h1>
              <p className="text-sm text-[#94A3B8]">{t.orderConfirmedMsg}</p>
            </div>
          </div>

          <div className="bg-[#10182A] border border-slate-800 rounded-xl p-5 grid sm:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-xs text-[#94A3B8] block">{t.orderNumberLabel}</span>
              <span className="font-mono-num font-bold text-[#F8FAFC]">
                {confirmedOrder.orderNumber}
              </span>
            </div>
            <div>
              <span className="text-xs text-[#94A3B8] block">{t.paymentMethodTitle}</span>
              <span className="font-semibold text-[#F8FAFC]">{t.codLabel}</span>
            </div>
            <div>
              <span className="text-xs text-[#94A3B8] block">{t.fullName}</span>
              <span className="text-[#F8FAFC]">{confirmedOrder.customerName}</span>
            </div>
            <div>
              <span className="text-xs text-[#94A3B8] block">{t.total}</span>
              <span className="font-mono-num font-bold text-[#14B8A6]">
                ${confirmedOrder.total.toFixed(2)}
              </span>
            </div>
          </div>

          <div className="divide-y divide-slate-800 border-t border-slate-800">
            {confirmedOrder.items.map((item) => (
              <div key={item.id} className="py-3 flex justify-between text-sm">
                <span className="text-slate-200">
                  {lang === 'ar' ? item.productNameAr : item.productNameEn} × {item.quantity}
                </span>
                <span className="font-mono-num font-medium text-[#F8FAFC]">
                  ${item.lineTotal.toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={onNavigateShop}
              className="px-5 py-2.5 rounded-lg bg-[#3B82F6] hover:bg-blue-500 text-white text-sm font-semibold btn-glow"
            >
              {t.continueShopping}
            </button>
            {currentUser && (
              <button
                type="button"
                onClick={onTrackInDashboard}
                className="px-5 py-2.5 rounded-lg border border-slate-700 bg-[#10182A] text-sm font-semibold text-[#F8FAFC] hover:border-slate-500"
              >
                {t.trackInDashboard}
              </button>
            )}
          </div>
        </div>
      </section>
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const data = await apiRequest<{ order: Order; products: Product[] }>('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          shippingAddress,
          shippingCity,
          postalCode,
          notes,
          items: cart,
        }),
      });
      setConfirmedOrder(data.order);
      onOrderCompleted(data.order, data.products);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout failed.');
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-lg bg-[#10182A] border border-slate-700 text-sm text-[#F8FAFC] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#3B82F6] focus:ring-2 focus:ring-[#3B82F6]/20';

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <h1 className="font-display text-3xl font-bold text-[#F8FAFC]">{t.checkoutTitle}</h1>

      {cart.length === 0 ? (
        <div className="bg-[#141C2F] border border-slate-800 rounded-2xl p-10 text-center space-y-4">
          <p className="text-[#94A3B8]">{t.emptyCart}</p>
          <button
            type="button"
            onClick={onNavigateShop}
            className="px-5 py-2.5 rounded-lg bg-[#3B82F6] text-white text-sm font-semibold"
          >
            {t.continueShopping}
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 bg-[#141C2F] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
            <h2 className="font-display text-lg font-bold text-[#F8FAFC]">{t.shippingDetails}</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="chk-name" className="block text-xs font-semibold text-slate-300 mb-1">
                  {t.fullName}
                </label>
                <input
                  id="chk-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="chk-email" className="block text-xs font-semibold text-slate-300 mb-1">
                  {t.email}
                </label>
                <input
                  id="chk-email"
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="chk-phone" className="block text-xs font-semibold text-slate-300 mb-1">
                  {t.phone}
                </label>
                <input
                  id="chk-phone"
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="chk-city" className="block text-xs font-semibold text-slate-300 mb-1">
                  {t.city}
                </label>
                <input
                  id="chk-city"
                  type="text"
                  required
                  value={shippingCity}
                  onChange={(e) => setShippingCity(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label htmlFor="chk-addr" className="block text-xs font-semibold text-slate-300 mb-1">
                  {t.address}
                </label>
                <input
                  id="chk-addr"
                  type="text"
                  required
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="chk-zip" className="block text-xs font-semibold text-slate-300 mb-1">
                  {t.postalCode}
                </label>
                <input
                  id="chk-zip"
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label htmlFor="chk-notes" className="block text-xs font-semibold text-slate-300 mb-1">
                {t.orderNotes}
              </label>
              <textarea
                id="chk-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className={inputClass}
              />
            </div>

            <div className="pt-4 border-t border-slate-800 space-y-2">
              <h3 className="text-xs font-semibold text-[#F8FAFC] uppercase tracking-wider">
                {t.paymentMethodTitle}
              </h3>
              <div className="flex items-start gap-3 p-4 rounded-xl border border-[#14B8A6]/40 bg-[#14B8A6]/10">
                <Truck className="w-5 h-5 text-[#14B8A6] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-[#F8FAFC]">{t.codLabel}</p>
                  <p className="text-xs text-[#94A3B8] mt-0.5">{t.codHint}</p>
                </div>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-red-950/60 border border-red-500/40 text-xs text-red-300"
              >
                {error}
              </div>
            )}
          </div>

          <aside className="lg:col-span-5 bg-[#141C2F] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-5 shadow-xl">
            <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
              {lang === 'ar' ? 'العناصر المطلوبة' : 'Order Items'}
            </h2>
            <div className="divide-y divide-slate-800">
              {cart.map((item) => {
                const p = products.find((prod) => prod.id === item.productId);
                if (!p) return null;
                return (
                  <div key={p.id} className="py-3 flex justify-between gap-3 text-sm">
                    <span className="text-slate-300">
                      {lang === 'ar' ? p.nameAr : p.nameEn} × {item.quantity}
                    </span>
                    <span className="font-mono-num font-medium text-[#F8FAFC]">
                      ${(p.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="space-y-2 text-sm pt-3 border-t border-slate-800">
              <div className="flex justify-between text-[#94A3B8]">
                <span>{t.subtotal}</span>
                <span className="font-mono-num text-[#F8FAFC]">${totals.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[#94A3B8]">
                <span>{t.shipping}</span>
                <span className="font-mono-num text-[#14B8A6]">
                  {totals.shippingFee === 0 ? t.freeShipping : `$${totals.shippingFee.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#F8FAFC] pt-2 border-t border-slate-800">
                <span>{t.total}</span>
                <span className="font-mono-num">${totals.total.toFixed(2)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 px-4 rounded-lg bg-[#14B8A6] hover:bg-teal-400 text-[#0B1020] text-sm font-bold btn-teal-glow disabled:opacity-50"
            >
              {submitting ? '...' : t.placeOrder}
            </button>
          </aside>
        </form>
      )}
    </section>
  );
}
