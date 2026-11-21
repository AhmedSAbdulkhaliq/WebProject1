import { useState, type FormEvent } from 'react';
import { Lock, Shield } from 'lucide-react';
import type { Language, User } from '../types/ecommerce.ts';
import { getCopy } from '../i18n/translations.ts';
import { apiRequest, setAuthToken } from '../utils/api.ts';

interface AuthPagesProps {
  mode: 'login' | 'signup';
  lang: Language;
  adminSetupRequired: boolean;
  envPasscodeConfigured: boolean;
  onSuccess: (user: User, wishlist: number[]) => void;
  onSwitchMode: (mode: 'login' | 'signup') => void;
}

export function AuthPages({
  mode,
  lang,
  adminSetupRequired,
  envPasscodeConfigured,
  onSuccess,
  onSwitchMode,
}: AuthPagesProps) {
  const t = getCopy(lang);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // First-Run Admin Claim state
  const [showAdminClaim, setShowAdminClaim] = useState(false);
  const [adminName, setAdminName] = useState('Store Administrator');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminPasscode, setAdminPasscode] = useState('');
  const [adminError, setAdminError] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        const res = await apiRequest<{ user: User; token: string; wishlist: number[] }>(
          '/api/auth/login',
          {
            method: 'POST',
            body: JSON.stringify({ email, password, rememberMe }),
          }
        );
        setAuthToken(res.token);
        onSuccess(res.user, res.wishlist ?? []);
      } else {
        const res = await apiRequest<{ user: User; token: string }>('/api/auth/signup', {
          method: 'POST',
          body: JSON.stringify({ fullName, email, phone, password, confirmPassword }),
        });
        setAuthToken(res.token);
        onSuccess(res.user, []);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  }

  async function handleAdminSetup(e: FormEvent) {
    e.preventDefault();
    setAdminError('');
    setLoading(true);
    try {
      const res = await apiRequest<{ user: User; token: string }>('/api/auth/admin-setup', {
        method: 'POST',
        body: JSON.stringify({
          fullName: adminName,
          email: adminEmail,
          password: adminPassword,
          passcode: adminPasscode,
        }),
      });
      setAuthToken(res.token);
      onSuccess(res.user, []);
    } catch (err) {
      setAdminError(err instanceof Error ? err.message : 'Admin setup failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="max-w-lg mx-auto px-4 sm:px-6 py-12 space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-8 space-y-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-blue-700">
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.brand}</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-[#0A192F]">
            {mode === 'login' ? t.loginTitle : t.signupTitle}
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <div>
              <label htmlFor="auth-name" className="block text-xs font-semibold text-slate-700 mb-1">
                {t.fullName}
              </label>
              <input
                id="auth-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-xs font-semibold text-slate-700 mb-1">
              {t.email}
            </label>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          {mode === 'signup' && (
            <div>
              <label htmlFor="auth-phone" className="block text-xs font-semibold text-slate-700 mb-1">
                {t.phone} ({lang === 'ar' ? 'اختياري' : 'Optional'})
              </label>
              <input
                id="auth-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-password" className="block text-xs font-semibold text-slate-700 mb-1">
              {t.password}
            </label>
            <input
              id="auth-password"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          {mode === 'signup' && (
            <div>
              <label htmlFor="auth-confirm" className="block text-xs font-semibold text-slate-700 mb-1">
                {t.confirmPassword}
              </label>
              <input
                id="auth-confirm"
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>
          )}

          {mode === 'login' && (
            <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-slate-300"
              />
              <span>{t.rememberMe}</span>
            </label>
          )}

          {error && (
            <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 rounded-lg bg-[#0A192F] hover:bg-blue-600 text-white text-sm font-semibold transition-colors disabled:opacity-50"
          >
            {mode === 'login' ? t.navLogin : t.navSignup}
          </button>
        </form>

        <div className="pt-4 border-t border-slate-100 text-xs text-slate-600 flex items-center justify-between">
          <span>{mode === 'login' ? t.noAccount : t.haveAccount}</span>
          <button
            type="button"
            onClick={() => {
              setError('');
              onSwitchMode(mode === 'login' ? 'signup' : 'login');
            }}
            className="font-semibold text-blue-600 hover:text-blue-700"
          >
            {mode === 'login' ? t.navSignup : t.navLogin}
          </button>
        </div>
      </div>

      {/* First-Run Admin Claim Panel (shown only when no admin exists yet or env passcode is configured) */}
      {(adminSetupRequired || envPasscodeConfigured) && mode === 'login' && (
        <div className="bg-slate-900 text-slate-100 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-400">
                <Shield className="w-4 h-4" aria-hidden="true" />
                <span>{t.adminSetupBannerTitle}</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{t.adminSetupBannerDesc}</p>
            </div>
            <button
              type="button"
              onClick={() => setShowAdminClaim(!showAdminClaim)}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold whitespace-nowrap shrink-0"
            >
              {showAdminClaim ? 'Hide' : t.claimAdminBtn}
            </button>
          </div>

          {showAdminClaim && (
            <form onSubmit={handleAdminSetup} className="space-y-3 pt-3 border-t border-slate-800">
              <div>
                <label htmlFor="adm-name" className="block text-xs font-medium text-slate-300 mb-1">
                  {t.fullName}
                </label>
                <input
                  id="adm-name"
                  type="text"
                  required
                  value={adminName}
                  onChange={(e) => setAdminName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-sm text-white"
                />
              </div>
              <div>
                <label htmlFor="adm-email" className="block text-xs font-medium text-slate-300 mb-1">
                  {t.email}
                </label>
                <input
                  id="adm-email"
                  type="email"
                  required
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-sm text-white"
                />
              </div>
              <div>
                <label htmlFor="adm-pass" className="block text-xs font-medium text-slate-300 mb-1">
                  {t.password}
                </label>
                <input
                  id="adm-pass"
                  type="password"
                  required
                  minLength={8}
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-sm text-white"
                />
              </div>
              {envPasscodeConfigured && (
                <div>
                  <label htmlFor="adm-code" className="block text-xs font-medium text-slate-300 mb-1">
                    {t.passcodeOptional}
                  </label>
                  <input
                    id="adm-code"
                    type="password"
                    required
                    value={adminPasscode}
                    onChange={(e) => setAdminPasscode(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-sm text-white"
                  />
                </div>
              )}
              {adminError && <p className="text-xs text-red-400">{adminError}</p>}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#0A192F] text-sm font-bold"
              >
                {t.claimAdminBtn}
              </button>
            </form>
          )}
        </div>
      )}
    </section>
  );
}
