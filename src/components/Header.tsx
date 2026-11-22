import { useState } from 'react';
import { Globe, Menu, ShoppingBag, User as UserIcon, X } from 'lucide-react';
import type { Language, User } from '../types/ecommerce.ts';
import { getCopy } from '../i18n/translations.ts';

export type AppView =
  | 'home'
  | 'shop'
  | 'product'
  | 'cart'
  | 'checkout'
  | 'contact'
  | 'login'
  | 'signup'
  | 'customer'
  | 'admin'
  | 'php-source';

interface HeaderProps {
  lang: Language;
  currentView: AppView;
  cartCount: number;
  currentUser: User | null;
  onNavigate: (view: AppView) => void;
  onToggleLanguage: () => void;
  onOpenCartDrawer: () => void;
  onLogout: () => void;
}

export function Header({
  lang,
  currentView,
  cartCount,
  currentUser,
  onNavigate,
  onToggleLanguage,
  onOpenCartDrawer,
  onLogout,
}: HeaderProps) {
  const t = getCopy(lang);
  const [mobileOpen, setMobileOpen] = useState(false);

  function go(view: AppView) {
    setMobileOpen(false);
    onNavigate(view);
  }

  return (
    <>
      {/* Slim Utility Bar */}
      <div className="bg-[#0B1020] text-[#94A3B8] border-b border-slate-800/80 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-9 flex items-center justify-between gap-4">
          <p className="truncate text-[#94A3B8]">{t.freeShippingNote}</p>
          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={onToggleLanguage}
              className="inline-flex items-center gap-1.5 text-[#F8FAFC] hover:text-[#14B8A6] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#3B82F6] rounded"
            >
              <Globe className="w-3.5 h-3.5 text-[#3B82F6]" aria-hidden="true" />
              <span>{t.switchLang}</span>
            </button>
            <span className="text-slate-700" aria-hidden="true">·</span>
            {currentUser ? (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => go(currentUser.role === 'admin' ? 'admin' : 'customer')}
                  className="inline-flex items-center gap-1 text-[#14B8A6] hover:text-teal-300 font-medium whitespace-nowrap shrink-0"
                >
                  <UserIcon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{currentUser.role === 'admin' ? t.navAdmin : t.navAccount}</span>
                </button>
                <button
                  type="button"
                  onClick={onLogout}
                  className="text-[#94A3B8] hover:text-[#F8FAFC] whitespace-nowrap shrink-0"
                >
                  {t.navLogout}
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => go('login')}
                  className="text-[#F8FAFC] hover:text-[#3B82F6] transition-colors whitespace-nowrap shrink-0"
                >
                  {t.navLogin}
                </button>
                <button
                  type="button"
                  onClick={() => go('signup')}
                  className="hidden sm:inline text-[#14B8A6] hover:text-teal-300 font-medium whitespace-nowrap shrink-0"
                >
                  {t.navSignup}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Sticky Glassmorphism Header — Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 glass-nav border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-Element Wordmark */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              go('home');
            }}
            className="font-display text-xl font-bold tracking-tight text-[#F8FAFC] hover:text-[#3B82F6] transition-colors whitespace-nowrap shrink-0"
          >
            {t.brand}
          </a>

          {/* Zone 2: 4 Single-Line Navigation Links */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#94A3B8]"
          >
            {(
              [
                ['home', t.navHome],
                ['shop', t.navShop],
                ['contact', t.navContact],
                [
                  currentUser
                    ? currentUser.role === 'admin'
                      ? 'admin'
                      : 'customer'
                    : 'login',
                  currentUser
                    ? currentUser.role === 'admin'
                      ? t.navAdmin
                      : t.navAccount
                    : t.navLogin,
                ],
              ] as Array<[AppView, string]>
            ).map(([viewKey, label]) => (
              <button
                key={viewKey}
                type="button"
                onClick={() => go(viewKey)}
                className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                  currentView === viewKey
                    ? 'border-[#3B82F6] text-[#F8FAFC] font-semibold'
                    : 'border-transparent hover:text-[#F8FAFC] hover:border-slate-600'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          {/* Zone 3: 1 Primary Action (Bag) + Mobile Menu Trigger */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenCartDrawer}
              aria-label={`${t.navBag} (${cartCount})`}
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-lg bg-[#3B82F6] hover:bg-blue-500 text-white text-sm font-semibold btn-glow whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              <span>{t.navBag}</span>
              <span className="font-mono-num text-xs bg-[#0B1020] text-[#14B8A6] font-bold px-1.5 py-0.5 rounded">
                {cartCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-slate-700 bg-[#141C2F] text-[#F8FAFC] hover:border-[#3B82F6]"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-slate-800 bg-[#10182A] px-4 py-4 space-y-2 page-fade">
            <button
              type="button"
              onClick={() => go('home')}
              className="block w-full text-start px-3 py-2.5 rounded-lg text-sm font-medium text-[#F8FAFC] hover:bg-[#141C2F]"
            >
              {t.navHome}
            </button>
            <button
              type="button"
              onClick={() => go('shop')}
              className="block w-full text-start px-3 py-2.5 rounded-lg text-sm font-medium text-[#F8FAFC] hover:bg-[#141C2F]"
            >
              {t.navShop}
            </button>
            <button
              type="button"
              onClick={() => go('cart')}
              className="block w-full text-start px-3 py-2.5 rounded-lg text-sm font-medium text-[#F8FAFC] hover:bg-[#141C2F]"
            >
              {t.cartTitle} ({cartCount})
            </button>
            <button
              type="button"
              onClick={() => go('contact')}
              className="block w-full text-start px-3 py-2.5 rounded-lg text-sm font-medium text-[#F8FAFC] hover:bg-[#141C2F]"
            >
              {t.navContact}
            </button>
            {currentUser ? (
              <>
                <button
                  type="button"
                  onClick={() => go(currentUser.role === 'admin' ? 'admin' : 'customer')}
                  className="block w-full text-start px-3 py-2.5 rounded-lg text-sm font-semibold text-[#14B8A6] hover:bg-[#141C2F]"
                >
                  {currentUser.role === 'admin' ? t.navAdmin : t.navAccount}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onLogout();
                  }}
                  className="block w-full text-start px-3 py-2.5 rounded-lg text-sm font-medium text-rose-400 hover:bg-[#141C2F]"
                >
                  {t.navLogout}
                </button>
              </>
            ) : (
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => go('login')}
                  className="flex-1 py-2.5 rounded-lg border border-slate-700 bg-[#141C2F] text-sm font-semibold text-[#F8FAFC]"
                >
                  {t.navLogin}
                </button>
                <button
                  type="button"
                  onClick={() => go('signup')}
                  className="flex-1 py-2.5 rounded-lg bg-[#3B82F6] text-sm font-semibold text-white"
                >
                  {t.navSignup}
                </button>
              </div>
            )}
          </div>
        )}
      </header>
    </>
  );
}
