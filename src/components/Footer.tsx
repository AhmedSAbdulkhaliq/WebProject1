import type { Language, StoreSettings } from '../types/ecommerce.ts';
import { getCopy } from '../i18n/translations.ts';
import type { AppView } from './Header.tsx';

interface FooterProps {
  lang: Language;
  settings: StoreSettings;
  onNavigate: (view: AppView) => void;
  onToggleLanguage: () => void;
}

export function Footer({ lang, settings, onNavigate, onToggleLanguage }: FooterProps) {
  const t = getCopy(lang);

  return (
    <footer className="bg-[#10182A] text-[#94A3B8] border-t border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-8 text-sm">
        <div className="space-y-3">
          <p className="font-display text-lg font-bold text-[#F8FAFC]">{t.brand}</p>
          <p className="text-xs text-[#94A3B8] leading-relaxed">{t.tagline}</p>
        </div>

        <div className="space-y-2.5">
          <p className="text-xs font-semibold text-[#F8FAFC] uppercase tracking-wider">
            {t.navShop}
          </p>
          <ul className="space-y-2 text-xs">
            <li>
              <button type="button" onClick={() => onNavigate('home')} className="hover:text-[#F8FAFC] transition-colors">
                {t.navHome}
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('shop')} className="hover:text-[#F8FAFC] transition-colors">
                {t.navShop}
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('cart')} className="hover:text-[#F8FAFC] transition-colors">
                {t.cartTitle}
              </button>
            </li>
          </ul>
        </div>

        <div className="space-y-2.5">
          <p className="text-xs font-semibold text-[#F8FAFC] uppercase tracking-wider">
            {t.navAccount}
          </p>
          <ul className="space-y-2 text-xs">
            <li>
              <button type="button" onClick={() => onNavigate('login')} className="hover:text-[#F8FAFC] transition-colors">
                {t.navLogin}
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('signup')} className="hover:text-[#F8FAFC] transition-colors">
                {t.navSignup}
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('contact')} className="hover:text-[#F8FAFC] transition-colors">
                {t.navContact}
              </button>
            </li>
          </ul>
        </div>

        <div className="space-y-2.5">
          <p className="text-xs font-semibold text-[#F8FAFC] uppercase tracking-wider">
            {lang === 'ar' ? 'المطورون واللغة' : 'Resources & Language'}
          </p>
          <ul className="space-y-2 text-xs">
            <li>
              <button
                type="button"
                onClick={() => onNavigate('php-source')}
                className="text-[#14B8A6] hover:text-teal-300 font-medium transition-colors"
              >
                {t.phpDeliverableLink}
              </button>
            </li>
            <li>
              <button type="button" onClick={onToggleLanguage} className="hover:text-[#F8FAFC] transition-colors">
                {t.switchLang}
              </button>
            </li>
            <li className="text-[#94A3B8]">{settings.supportEmail}</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800/80 bg-[#0B1020]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#94A3B8]">
          <span>© {new Date().getFullYear()} {t.footerRights}</span>
          <span className="text-[#14B8A6]">{t.codLabel}</span>
        </div>
      </div>
    </footer>
  );
}
