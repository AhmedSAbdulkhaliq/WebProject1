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
      <h1 className="font-display text-3xl font-bold text-[#0A192F]">{t.cartTitle}</h1>

      {cart.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-4">
          <ShoppingBag className="w-12 h-12 mx-auto text-slate-300" aria-hidden="true" />
          <p className="text-slate-600">{t.emptyCart}</p>
          <button
            type="button"
            onClick={onNavigateShop}
            className="px-6 py-3 rounded-lg bg-[#0A192F] text-white text-sm font-semibold hover:bg-blue-600 transition-colors"
          >
            {t.continueShopping}
          </button>
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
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
                    className="w-24 h-20 rounded-xl object-cover bg-slate-100 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h2 className="font-semibold text-slate-900">{name}</h2>
                    <p className="text-xs text-slate-500 font-mono-num mt-0.5">
                      {product.sku} · ${product.price.toFixed(2)}
                    </p>
                  </div>
                  <div className="flex items-center justify-between sm:justify-end gap-4">
                    <div className="inline-flex items-center border border-slate-200 rounded-lg">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(product.id, item.quantity - 1)}
                        aria-label={`Decrease quantity for ${name}`}
                        className="w-9 h-9 flex items-center justify-center hover:bg-slate-100"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-9 text-center text-sm font-mono-num font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={item.quantity >= product.stock}
                        onClick={() => onUpdateQuantity(product.id, item.quantity + 1)}
                        aria-label={`Increase quantity for ${name}`}
                        className="w-9 h-9 flex items-center justify-center hover:bg-slate-100 disabled:opacity-40"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <span className="font-mono-num font-semibold text-slate-900 w-24 text-end">
                      ${(product.price * item.quantity).toFixed(2)}
                    </span>

                    <button
                      type="button"
                      onClick={() => onRemoveItem(product.id)}
                      aria-label={`Remove ${name}`}
                      className="p-2 text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
            <h2 className="font-display text-lg font-bold text-[#0A192F]">
              {lang === 'ar' ? 'ملخص الطلب' : 'Order Summary'}
            </h2>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>{t.subtotal}</span>
                <span className="font-mono-num">${totals.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>{t.shipping}</span>
                <span className="font-mono-num text-emerald-700 font-medium">
                  {totals.shippingFee === 0 ? t.freeShipping : `$${totals.shippingFee.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-slate-900 pt-3 border-t border-slate-200">
                <span>{t.total}</span>
                <span className="font-mono-num">${totals.total.toFixed(2)}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={onProceedCheckout}
              className="w-full py-3 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors"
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
        <div className="bg-white border border-slate-200 rounded-2xl p-8 space-y-6">
          <div className="flex items-center gap-3 text-emerald-700">
            <CheckCircle2 className="w-8 h-8 shrink-0" aria-hidden="true" />
            <div>
              <h1 className="font-display text-2xl font-bold text-[#0A192F]">
                {t.orderConfirmedTitle}
              </h1>
              <p className="text-sm text-slate-600">{t.orderConfirmedMsg}</p>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 grid sm:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-xs text-slate-500 block">{t.orderNumberLabel}</span>
              <span className="font-mono-num font-bold text-[#0A192F]">
                {confirmedOrder.orderNumber}
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">{t.paymentMethodTitle}</span>
              <span className="font-semibold text-slate-900">{t.codLabel}</span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">{t.fullName}</span>
              <span className="text-slate-900">{confirmedOrder.customerName}</span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">{t.total}</span>
              <span className="font-mono-num font-bold text-emerald-700">
                ${confirmedOrder.total.toFixed(2)}
              </span>
            </div>
          </div>

          <div className="divide-y divide-slate-100 border-t border-slate-200">
            {confirmedOrder.items.map((item) => (
              <div key={item.id} className="py-3 flex justify-between text-sm">
                <span className="text-slate-800">
                  {lang === 'ar' ? item.productNameAr : item.productNameEn} × {item.quantity}
                </span>
                <span className="font-mono-num font-medium">${item.lineTotal.toFixed(2)}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={onNavigateShop}
              className="px-5 py-2.5 rounded-lg bg-[#0A192F] text-white text-sm font-semibold hover:bg-blue-600"
            >
              {t.continueShopping}
            </button>
            {currentUser && (
              <button
                type="button"
                onClick={onTrackInDashboard}
                className="px-5 py-2.5 rounded-lg border border-slate-300 text-sm font-semibold text-slate-800 hover:bg-slate-50"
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

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <h1 className="font-display text-3xl font-bold text-[#0A192F]">{t.checkoutTitle}</h1>

      {cart.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-4">
          <p className="text-slate-600">{t.emptyCart}</p>
          <button
            type="button"
            onClick={onNavigateShop}
            className="px-5 py-2.5 rounded-lg bg-[#0A192F] text-white text-sm font-semibold"
          >
            {t.continueShopping}
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
            <h2 className="font-display text-lg font-bold text-[#0A192F]">{t.shippingDetails}</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="chk-name" className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.fullName}
                </label>
                <input
                  id="chk-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label htmlFor="chk-email" className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.email}
                </label>
                <input
                  id="chk-email"
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label htmlFor="chk-phone" className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.phone}
                </label>
                <input
                  id="chk-phone"
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label htmlFor="chk-city" className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.city}
                </label>
                <input
                  id="chk-city"
                  type="text"
                  required
                  value={shippingCity}
                  onChange={(e) => setShippingCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label htmlFor="chk-addr" className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.address}
                </label>
                <input
                  id="chk-addr"
                  type="text"
                  required
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label htmlFor="chk-zip" className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.postalCode}
                </label>
                <input
                  id="chk-zip"
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="chk-notes" className="block text-xs font-semibold text-slate-700 mb-1">
                {t.orderNotes}
              </label>
              <textarea
                id="chk-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            <div className="pt-4 border-t border-slate-100 space-y-2">
              <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-wider">
                {t.paymentMethodTitle}
              </h3>
              <div className="flex items-start gap-3 p-4 rounded-xl border border-emerald-200 bg-emerald-50/60">
                <Truck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-slate-900">{t.codLabel}</p>
                  <p className="text-xs text-slate-600 mt-0.5">{t.codHint}</p>
                </div>
              </div>
            </div>

            {error && (
              <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                {error}
              </div>
            )}
          </div>

          <aside className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
            <h2 className="font-display text-lg font-bold text-[#0A192F]">
              {lang === 'ar' ? 'العناصر المطلوبة' : 'Order Items'}
            </h2>
            <div className="divide-y divide-slate-100">
              {cart.map((item) => {
                const p = products.find((prod) => prod.id === item.productId);
                if (!p) return null;
                return (
                  <div key={p.id} className="py-3 flex justify-between gap-3 text-sm">
                    <span className="text-slate-700">
                      {lang === 'ar' ? p.nameAr : p.nameEn} × {item.quantity}
                    </span>
                    <span className="font-mono-num font-medium">
                      ${(p.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="space-y-2 text-sm pt-3 border-t border-slate-200">
              <div className="flex justify-between text-slate-600">
                <span>{t.subtotal}</span>
                <span className="font-mono-num">${totals.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>{t.shipping}</span>
                <span className="font-mono-num text-emerald-700">
                  {totals.shippingFee === 0 ? t.freeShipping : `$${totals.shippingFee.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-slate-900 pt-2 border-t border-slate-200">
                <span>{t.total}</span>
                <span className="font-mono-num">${totals.total.toFixed(2)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors disabled:opacity-50"
            >
              {submitting ? '...' : t.placeOrder}
            </button>
          </aside>
        </form>
      )}
    </section>
  );
}
