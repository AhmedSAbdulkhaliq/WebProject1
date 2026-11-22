import { useEffect, useState, type FormEvent } from 'react';
import {
  Eye,
  EyeOff,
  Heart,
  LayoutDashboard,
  Package,
  ShoppingBag,
  User as UserIcon,
} from 'lucide-react';
import type { Language, Order, Product, User } from '../types/ecommerce.ts';
import { getCopy } from '../i18n/translations.ts';
import { apiRequest } from '../utils/api.ts';

interface CustomerDashboardProps {
  lang: Language;
  user: User;
  products: Product[];
  wishlist: number[];
  cartCount: number;
  onUserUpdated: (user: User) => void;
  onToggleWishlist: (productId: number) => void;
  onAddToCart: (product: Product) => void;
  onOpenProduct: (productId: number) => void;
  onOpenCart: () => void;
}

export function CustomerDashboard({
  lang,
  user,
  products,
  wishlist,
  cartCount,
  onUserUpdated,
  onToggleWishlist,
  onAddToCart,
  onOpenProduct,
  onOpenCart,
}: CustomerDashboardProps) {
  const t = getCopy(lang);
  const [tab, setTab] = useState<'overview' | 'orders' | 'wishlist' | 'profile'>('overview');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  const [fullName, setFullName] = useState(user.fullName);
  const [phone, setPhone] = useState(user.phone);
  const [profileMsg, setProfileMsg] = useState('');
  const [profileError, setProfileError] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPw, setShowNewPw] = useState(false);
  const [pwMsg, setPwMsg] = useState('');
  const [pwError, setPwError] = useState('');

  useEffect(() => {
    let mounted = true;
    apiRequest<{ orders: Order[] }>('/api/user/orders')
      .then((res) => {
        if (mounted) setOrders(res.orders);
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setLoadingOrders(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  async function handleSaveProfile(e: FormEvent) {
    e.preventDefault();
    setProfileMsg('');
    setProfileError('');
    try {
      const res = await apiRequest<{ user: User }>('/api/user/profile', {
        method: 'PUT',
        body: JSON.stringify({ fullName, phone }),
      });
      onUserUpdated(res.user);
      setProfileMsg(lang === 'ar' ? 'تم تحديث الملف الشخصي.' : 'Profile updated.');
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : 'Update failed.');
    }
  }

  async function handlePasswordChange(e: FormEvent) {
    e.preventDefault();
    setPwMsg('');
    setPwError('');
    try {
      await apiRequest('/api/user/password', {
        method: 'PUT',
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
      });
      setPwMsg(lang === 'ar' ? 'تم تغيير كلمة المرور بنجاح.' : 'Password changed.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPwError(err instanceof Error ? err.message : 'Password change failed.');
    }
  }

  const wishlistProducts = products.filter((p) => wishlist.includes(p.id));
  const inputClass =
    'w-full px-3 py-2.5 rounded-lg bg-[#10182A] border border-slate-700 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#3B82F6]';

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar */}
        <aside className="lg:col-span-3 bg-[#10182A] border border-slate-800 rounded-2xl p-4 space-y-1">
          <div className="px-3 py-3 border-b border-slate-800 mb-2">
            <p className="text-xs font-semibold text-[#14B8A6]">{t.customerDashTitle}</p>
            <p className="font-semibold text-[#F8FAFC] truncate mt-0.5">{user.fullName}</p>
          </div>
          {(
            [
              ['overview', t.dashOverview, LayoutDashboard],
              ['orders', t.dashOrders, Package],
              ['wishlist', t.dashWishlist, Heart],
              ['profile', t.dashProfile, UserIcon],
            ] as const
          ).map(([key, label, Icon]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                tab === key
                  ? 'bg-[#3B82F6] text-white shadow-sm'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#141C2F]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
          <button
            type="button"
            onClick={onOpenCart}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#141C2F] transition-colors"
          >
            <span className="flex items-center gap-3">
              <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.cartTitle}</span>
            </span>
            <span className="font-mono-num text-xs font-semibold text-[#14B8A6]">{cartCount}</span>
          </button>
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-9 space-y-6">
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="bg-[#141C2F] border border-slate-800 rounded-xl p-5">
                  <span className="text-xs text-[#94A3B8]">{t.dashOrders}</span>
                  <p className="font-mono-num text-2xl font-bold text-[#F8FAFC] mt-1">
                    {orders.length}
                  </p>
                </div>
                <div className="bg-[#141C2F] border border-slate-800 rounded-xl p-5">
                  <span className="text-xs text-[#94A3B8]">{t.dashWishlist}</span>
                  <p className="font-mono-num text-2xl font-bold text-[#3B82F6] mt-1">
                    {wishlistProducts.length}
                  </p>
                </div>
                <div className="bg-[#141C2F] border border-slate-800 rounded-xl p-5">
                  <span className="text-xs text-[#94A3B8]">{t.cartTitle}</span>
                  <p className="font-mono-num text-2xl font-bold text-[#14B8A6] mt-1">
                    {cartCount}
                  </p>
                </div>
              </div>

              <div className="bg-[#141C2F] border border-slate-800 rounded-2xl p-6 space-y-4">
                <h2 className="font-display text-lg font-bold text-[#F8FAFC]">{t.recentOrders}</h2>
                {loadingOrders ? (
                  <p className="text-sm text-[#94A3B8]">...</p>
                ) : orders.length === 0 ? (
                  <p className="text-sm text-[#94A3B8]">
                    {lang === 'ar' ? 'لا توجد طلبات سابقة بعد.' : 'No orders placed yet.'}
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-start">
                      <thead>
                        <tr className="border-b border-slate-800 text-xs text-[#94A3B8]">
                          <th className="py-2 text-start">{t.orderNumberLabel}</th>
                          <th className="py-2 text-start">Date</th>
                          <th className="py-2 text-start">Status</th>
                          <th className="py-2 text-end">{t.total}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/80">
                        {orders.slice(0, 5).map((o) => (
                          <tr key={o.id}>
                            <td className="py-3 font-mono-num font-semibold text-[#F8FAFC]">
                              {o.orderNumber}
                            </td>
                            <td className="py-3 font-mono-num text-[#94A3B8]">
                              {o.createdAt.slice(0, 10)}
                            </td>
                            <td className="py-3 font-medium text-[#3B82F6]">
                              {t.statusLabels[o.status]}
                            </td>
                            <td className="py-3 text-end font-mono-num font-semibold text-[#14B8A6]">
                              ${o.total.toFixed(2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'orders' && (
            <div className="bg-[#141C2F] border border-slate-800 rounded-2xl p-6 space-y-4">
              <h1 className="font-display text-xl font-bold text-[#F8FAFC]">{t.dashOrders}</h1>
              {orders.length === 0 ? (
                <p className="text-sm text-[#94A3B8]">
                  {lang === 'ar' ? 'لا توجد طلبات مسجلة.' : 'You have not placed any orders yet.'}
                </p>
              ) : (
                <div className="space-y-4">
                  {orders.map((order) => (
                    <div
                      key={order.id}
                      className="bg-[#10182A] border border-slate-800 rounded-xl p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                        <span className="font-mono-num font-bold text-[#F8FAFC]">
                          {order.orderNumber}
                        </span>
                        <span className="text-xs font-mono-num text-[#94A3B8]">
                          {order.createdAt.slice(0, 10)}
                        </span>
                        <span className="text-xs font-semibold text-[#3B82F6]">
                          {t.statusLabels[order.status]}
                        </span>
                        <span className="font-mono-num font-bold text-[#14B8A6]">
                          ${order.total.toFixed(2)}
                        </span>
                      </div>
                      <div className="text-xs text-[#94A3B8]">
                        {order.shippingAddress}, {order.shippingCity}
                      </div>
                      <div className="divide-y divide-slate-800 border-t border-slate-800 pt-2">
                        {order.items.map((item) => (
                          <div key={item.id} className="py-1.5 flex justify-between text-xs text-slate-300">
                            <span>
                              {lang === 'ar' ? item.productNameAr : item.productNameEn} ×{' '}
                              {item.quantity}
                            </span>
                            <span className="font-mono-num text-[#F8FAFC]">
                              ${item.lineTotal.toFixed(2)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'wishlist' && (
            <div className="bg-[#141C2F] border border-slate-800 rounded-2xl p-6 space-y-4">
              <h1 className="font-display text-xl font-bold text-[#F8FAFC]">{t.dashWishlist}</h1>
              {wishlistProducts.length === 0 ? (
                <p className="text-sm text-[#94A3B8]">
                  {lang === 'ar' ? 'قائمة المفضلة فارغة.' : 'No saved items in your wishlist.'}
                </p>
              ) : (
                <div className="grid sm:grid-cols-2 gap-4">
                  {wishlistProducts.map((p) => (
                    <div
                      key={p.id}
                      className="bg-[#10182A] border border-slate-800 rounded-xl p-4 flex gap-4 items-center"
                    >
                      <img
                        src={p.imageUrl}
                        alt={lang === 'ar' ? p.nameAr : p.nameEn}
                        referrerPolicy="no-referrer"
                        className="w-20 h-16 rounded-lg object-cover shrink-0 border border-slate-800"
                      />
                      <div className="flex-1 min-w-0">
                        <button
                          type="button"
                          onClick={() => onOpenProduct(p.id)}
                          className="font-semibold text-sm text-[#F8FAFC] hover:text-[#3B82F6] truncate block w-full text-start"
                        >
                          {lang === 'ar' ? p.nameAr : p.nameEn}
                        </button>
                        <p className="text-xs font-mono-num text-[#94A3B8] mt-0.5">
                          ${p.price.toFixed(2)}
                        </p>
                        <div className="flex gap-2 mt-2">
                          <button
                            type="button"
                            onClick={() => onAddToCart(p)}
                            className="px-3 py-1.5 rounded bg-[#3B82F6] hover:bg-blue-500 text-white text-xs font-semibold"
                          >
                            {t.addToBag}
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleWishlist(p.id)}
                            className="px-3 py-1.5 rounded border border-slate-700 text-xs text-[#94A3B8] hover:text-red-400"
                          >
                            {t.deleteAction}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'profile' && (
            <div className="grid md:grid-cols-2 gap-6">
              <form
                onSubmit={handleSaveProfile}
                className="bg-[#141C2F] border border-slate-800 rounded-2xl p-6 space-y-4"
              >
                <h2 className="font-display text-lg font-bold text-[#F8FAFC]">{t.dashProfile}</h2>
                <div>
                  <label htmlFor="prof-name" className="block text-xs font-semibold text-slate-300 mb-1">
                    {t.fullName}
                  </label>
                  <input
                    id="prof-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="prof-email" className="block text-xs font-semibold text-slate-300 mb-1">
                    {t.email}
                  </label>
                  <input
                    id="prof-email"
                    type="email"
                    disabled
                    value={user.email}
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-800 bg-[#0B1020] text-sm text-[#94A3B8]"
                  />
                </div>
                <div>
                  <label htmlFor="prof-phone" className="block text-xs font-semibold text-slate-300 mb-1">
                    {t.phone}
                  </label>
                  <input
                    id="prof-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className={inputClass}
                  />
                </div>
                {profileMsg && <p className="text-xs text-[#14B8A6]">{profileMsg}</p>}
                {profileError && <p className="text-xs text-red-400">{profileError}</p>}
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-[#3B82F6] hover:bg-blue-500 text-white text-sm font-semibold btn-glow"
                >
                  {t.saveProfile}
                </button>
              </form>

              <form
                onSubmit={handlePasswordChange}
                className="bg-[#141C2F] border border-slate-800 rounded-2xl p-6 space-y-4"
              >
                <h2 className="font-display text-lg font-bold text-[#F8FAFC]">{t.changePassword}</h2>
                <div>
                  <label htmlFor="pw-curr" className="block text-xs font-semibold text-slate-300 mb-1">
                    {t.currentPassword}
                  </label>
                  <input
                    id="pw-curr"
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="pw-new" className="block text-xs font-semibold text-slate-300 mb-1">
                    {t.newPassword}
                  </label>
                  <div className="relative">
                    <input
                      id="pw-new"
                      type={showNewPw ? 'text' : 'password'}
                      required
                      minLength={8}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className={`${inputClass} pe-10`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPw((prev) => !prev)}
                      aria-label={showNewPw ? 'Hide new password' : 'Show new password'}
                      className="absolute top-1/2 -translate-y-1/2 end-2.5 p-1 text-[#94A3B8] hover:text-[#F8FAFC]"
                    >
                      {showNewPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label htmlFor="pw-conf" className="block text-xs font-semibold text-slate-300 mb-1">
                    {t.confirmPassword}
                  </label>
                  <input
                    id="pw-conf"
                    type={showNewPw ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={inputClass}
                  />
                </div>
                {pwMsg && <p className="text-xs text-[#14B8A6]">{pwMsg}</p>}
                {pwError && <p className="text-xs text-red-400">{pwError}</p>}
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-[#3B82F6] hover:bg-blue-500 text-white text-sm font-semibold btn-glow"
                >
                  {t.updatePassword}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
