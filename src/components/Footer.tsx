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
    <footer className="bg-[#0A192F] text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-8 text-sm">
        <div className="space-y-3">
          <p className="font-display text-lg font-bold text-white">{t.brand}</p>
          <p className="text-xs text-slate-400 leading-relaxed">{t.tagline}</p>
        </div>

        <div className="space-y-2.5">
          <p className="text-xs font-semibold text-white uppercase tracking-wider">
            {t.navShop}
          </p>
          <ul className="space-y-2 text-xs">
            <li>
              <button type="button" onClick={() => onNavigate('home')} className="hover:text-white">
                {t.navHome}
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('shop')} className="hover:text-white">
                {t.navShop}
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('cart')} className="hover:text-white">
                {t.cartTitle}
              </button>
            </li>
          </ul>
        </div>

        <div className="space-y-2.5">
          <p className="text-xs font-semibold text-white uppercase tracking-wider">
            {t.navAccount}
          </p>
          <ul className="space-y-2 text-xs">
            <li>
              <button type="button" onClick={() => onNavigate('login')} className="hover:text-white">
                {t.navLogin}
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('signup')} className="hover:text-white">
                {t.navSignup}
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate('contact')} className="hover:text-white">
                {t.navContact}
              </button>
            </li>
          </ul>
        </div>

        <div className="space-y-2.5">
          <p className="text-xs font-semibold text-white uppercase tracking-wider">
            {lang === 'ar' ? 'المطورون واللغة' : 'Resources & Language'}
          </p>
          <ul className="space-y-2 text-xs">
            <li>
              <button
                type="button"
                onClick={() => onNavigate('php-source')}
                className="text-emerald-400 hover:text-emerald-300 font-medium"
              >
                {t.phpDeliverableLink}
              </button>
            </li>
            <li>
              <button type="button" onClick={onToggleLanguage} className="hover:text-white">
                {t.switchLang}
              </button>
            </li>
            <li className="text-slate-400">{settings.supportEmail}</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
          <span>© {new Date().getFullYear()} {t.footerRights}</span>
          <span>{t.codLabel}</span>
        </div>
      </div>
    </footer>
  );
}
