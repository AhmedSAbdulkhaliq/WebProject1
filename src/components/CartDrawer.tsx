import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import type { CartItem, Language, Product, StoreSettings } from '../types/ecommerce.ts';
import { calculateCartTotals } from '../utils/commerce.ts';
import { getCopy } from '../i18n/translations.ts';

interface CartDrawerProps {
  open: boolean;
  lang: Language;
  cart: CartItem[];
  products: Product[];
  settings: StoreSettings;
  onClose: () => void;
  onUpdateQuantity: (productId: number, quantity: number) => void;
  onRemoveItem: (productId: number) => void;
  onProceedCheckout: () => void;
  onViewCartPage: () => void;
}

export function CartDrawer({
  open,
  lang,
  cart,
  products,
  settings,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onProceedCheckout,
  onViewCartPage,
}: CartDrawerProps) {
  if (!open) return null;

  const t = getCopy(lang);
  const totals = calculateCartTotals(cart, products, settings);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={t.cartTitle}
    >
      <div className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl border-s border-slate-200">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#0A192F]" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              {t.cartTitle} ({totals.itemCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag"
            className="w-10 h-10 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {cart.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <ShoppingBag className="w-10 h-10 mx-auto text-slate-300" aria-hidden="true" />
              <p className="text-sm text-slate-600">{t.emptyCart}</p>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-lg bg-[#0A192F] text-white text-sm font-semibold hover:bg-blue-600 transition-colors"
              >
                {t.continueShopping}
              </button>
            </div>
          ) : (
            cart.map((item) => {
              const product = products.find((p) => p.id === item.productId);
              if (!product) return null;
              const name = lang === 'ar' ? product.nameAr : product.nameEn;
              return (
                <div
                  key={product.id}
                  className="flex gap-4 pb-4 border-b border-slate-100 items-start"
                >
                  <img
                    src={product.imageUrl}
                    alt={name}
                    referrerPolicy="no-referrer"
                    className="w-20 h-16 rounded-lg object-cover bg-slate-100 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold text-slate-900 truncate">{name}</h3>
                    <p className="text-xs font-mono-num text-slate-500 mt-0.5">
                      ${product.price.toFixed(2)}
                    </p>
                    <div className="flex items-center justify-between mt-3">
                      <div className="inline-flex items-center border border-slate-200 rounded-lg">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(product.id, item.quantity - 1)}
                          aria-label={`Decrease quantity for ${name}`}
                          className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-100"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2.5 text-xs font-mono-num font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={item.quantity >= product.stock}
                          onClick={() => onUpdateQuantity(product.id, item.quantity + 1)}
                          aria-label={`Increase quantity for ${name}`}
                          className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(product.id)}
                        aria-label={`Remove ${name} from bag`}
                        className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-6 border-t border-slate-200 bg-slate-50 space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>{t.subtotal}</span>
                <span className="font-mono-num font-medium">${totals.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>{t.shipping}</span>
                <span className="font-mono-num font-medium text-emerald-700">
                  {totals.shippingFee === 0 ? t.freeShipping : `$${totals.shippingFee.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-slate-900 pt-2 border-t border-slate-200">
                <span>{t.total}</span>
                <span className="font-mono-num">${totals.total.toFixed(2)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onViewCartPage();
                }}
                className="py-3 px-4 rounded-lg border border-slate-300 bg-white text-slate-800 text-sm font-semibold hover:bg-slate-100 transition-colors"
              >
                {t.cartTitle}
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onProceedCheckout();
                }}
                className="py-3 px-4 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors"
              >
                {t.proceedCheckout}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
