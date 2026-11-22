import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, Lock, Shield } from 'lucide-react';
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
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // First-Run Admin Claim state
  const [showAdminClaim, setShowAdminClaim] = useState(false);
  const [adminName, setAdminName] = useState('Store Administrator');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showAdminPassword, setShowAdminPassword] = useState(false);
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

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-lg bg-[#10182A] border border-slate-700 text-sm text-[#F8FAFC] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#3B82F6] focus:ring-2 focus:ring-[#3B82F6]/20 transition-colors';

  return (
    <section className="hero-atmosphere min-h-[75vh] flex flex-col justify-center py-14 px-4 sm:px-6">
      <div className="max-w-lg w-full mx-auto space-y-6">
        <div className="glass-card rounded-2xl p-7 sm:p-9 space-y-6 shadow-2xl">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#14B8A6]">
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.brand}</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F8FAFC]">
              {mode === 'login' ? t.loginTitle : t.signupTitle}
            </h1>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label htmlFor="auth-name" className="block text-xs font-semibold text-slate-300 mb-1.5">
                  {t.fullName}
                </label>
                <input
                  id="auth-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className={inputClass}
                />
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-xs font-semibold text-slate-300 mb-1.5">
                {t.email}
              </label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
              />
            </div>

            {mode === 'signup' && (
              <div>
                <label htmlFor="auth-phone" className="block text-xs font-semibold text-slate-300 mb-1.5">
                  {t.phone} ({lang === 'ar' ? 'اختياري' : 'Optional'})
                </label>
                <input
                  id="auth-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={inputClass}
                />
              </div>
            )}

            <div>
              <label htmlFor="auth-password" className="block text-xs font-semibold text-slate-300 mb-1.5">
                {t.password}
              </label>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`${inputClass} pe-11`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute top-1/2 -translate-y-1/2 end-2.5 p-1.5 rounded-md text-[#94A3B8] hover:text-[#F8FAFC] transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {mode === 'signup' && (
              <div>
                <label htmlFor="auth-confirm" className="block text-xs font-semibold text-slate-300 mb-1.5">
                  {t.confirmPassword}
                </label>
                <div className="relative">
                  <input
                    id="auth-confirm"
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={`${inputClass} pe-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    className="absolute top-1/2 -translate-y-1/2 end-2.5 p-1.5 rounded-md text-[#94A3B8] hover:text-[#F8FAFC] transition-colors"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            )}

            {mode === 'login' && (
              <label className="flex items-center gap-2 text-xs text-[#94A3B8] cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-slate-600 bg-[#10182A] accent-[#3B82F6]"
                />
                <span>{t.rememberMe}</span>
              </label>
            )}

            {error && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-red-950/60 border border-red-500/40 text-xs text-red-300"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-lg bg-[#3B82F6] hover:bg-blue-500 text-white text-sm font-semibold btn-glow disabled:opacity-50"
            >
              {mode === 'login' ? t.navLogin : t.navSignup}
            </button>
          </form>

          <div className="pt-4 border-t border-slate-800 text-xs text-[#94A3B8] flex items-center justify-between">
            <span>{mode === 'login' ? t.noAccount : t.haveAccount}</span>
            <button
              type="button"
              onClick={() => {
                setError('');
                onSwitchMode(mode === 'login' ? 'signup' : 'login');
              }}
              className="font-semibold text-[#3B82F6] hover:text-[#14B8A6] transition-colors"
            >
              {mode === 'login' ? t.navSignup : t.navLogin}
            </button>
          </div>
        </div>

        {/* First-Run Admin Claim Panel */}
        {(adminSetupRequired || envPasscodeConfigured) && mode === 'login' && (
          <div className="bg-[#10182A] text-[#F8FAFC] border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#14B8A6]">
                  <Shield className="w-4 h-4" aria-hidden="true" />
                  <span>{t.adminSetupBannerTitle}</span>
                </div>
                <p className="text-xs text-[#94A3B8] leading-relaxed">{t.adminSetupBannerDesc}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowAdminClaim(!showAdminClaim)}
                className="px-3 py-1.5 rounded-lg bg-[#141C2F] border border-slate-700 hover:border-slate-500 text-xs font-semibold whitespace-nowrap shrink-0"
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
                    className={inputClass}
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
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="adm-pass" className="block text-xs font-medium text-slate-300 mb-1">
                    {t.password}
                  </label>
                  <div className="relative">
                    <input
                      id="adm-pass"
                      type={showAdminPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      className={`${inputClass} pe-11`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowAdminPassword((prev) => !prev)}
                      aria-label={showAdminPassword ? 'Hide admin password' : 'Show admin password'}
                      className="absolute top-1/2 -translate-y-1/2 end-2.5 p-1.5 rounded-md text-[#94A3B8] hover:text-[#F8FAFC] transition-colors"
                    >
                      {showAdminPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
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
                      className={inputClass}
                    />
                  </div>
                )}
                {adminError && <p className="text-xs text-red-400">{adminError}</p>}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 px-4 rounded-lg bg-[#14B8A6] hover:bg-teal-400 text-[#0B1020] text-sm font-bold btn-teal-glow"
                >
                  {t.claimAdminBtn}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
