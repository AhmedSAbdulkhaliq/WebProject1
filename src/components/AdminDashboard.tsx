import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Edit3,
  FolderTree,
  Package,
  Plus,
  Search,
  Settings as SettingsIcon,
  ShoppingCart,
  Trash2,
  Users,
} from 'lucide-react';
import type {
  Category,
  Language,
  Order,
  OrderStatus,
  Product,
  StoreSettings,
  User,
} from '../types/ecommerce.ts';
import { getCopy } from '../i18n/translations.ts';
import { apiRequest } from '../utils/api.ts';

interface AdminOverviewResponse {
  analytics: {
    totalSales: number;
    totalOrders: number;
    totalProducts: number;
    totalUsers: number;
    lowStockCount: number;
    lowStockProducts: Product[];
    revenueSeries: Array<{ month: string; revenue: number }>;
  };
  orders: Order[];
  users: User[];
  products: Product[];
  categories: Category[];
  settings: StoreSettings;
}

interface AdminDashboardProps {
  lang: Language;
  onCatalogChanged: (products: Product[], categories: Category[], settings: StoreSettings) => void;
}

const IMAGE_PRESETS = [
  '/src/assets/images/prod_headphones_pro_1795277332689.jpg',
  '/src/assets/images/prod_watch_chronograph_1795277332535.jpg',
  '/src/assets/images/prod_speaker_acoustic_1795277331441.jpg',
  '/src/assets/images/prod_keyboard_aluminum_1795277334764.jpg',
  '/src/assets/images/prod_camera_lens_1795277331970.jpg',
  '/src/assets/images/hero_studio_showcase_1795277332697.jpg',
];

export function AdminDashboard({ lang, onCatalogChanged }: AdminDashboardProps) {
  const t = getCopy(lang);
  const [tab, setTab] = useState<
    'analytics' | 'products' | 'categories' | 'orders' | 'users' | 'settings'
  >('analytics');
  const [data, setData] = useState<AdminOverviewResponse | null>(null);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  // Admin Table Search / Filters
  const [productQuery, setProductQuery] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');

  // Product Form State (Add / Edit)
  const [editingProductId, setEditingProductId] = useState<number | null>(null);
  const [showProductForm, setShowProductForm] = useState(false);
  const [pNameEn, setPNameEn] = useState('');
  const [pNameAr, setPNameAr] = useState('');
  const [pSku, setPSku] = useState('');
  const [pPrice, setPPrice] = useState('');
  const [pStock, setPStock] = useState('');
  const [pCatId, setPCatId] = useState('1');
  const [pDescEn, setPDescEn] = useState('');
  const [pDescAr, setPDescAr] = useState('');
  const [pImageUrl, setPImageUrl] = useState(IMAGE_PRESETS[0]);
  const [pFeatured, setPFeatured] = useState(false);

  // Category Form State
  const [catNameEn, setCatNameEn] = useState('');
  const [catNameAr, setCatNameAr] = useState('');

  // Confirm Dialog State
  const [confirmAction, setConfirmAction] = useState<{
    message: string;
    onConfirm: () => Promise<void>;
  } | null>(null);

  // Settings State
  const [sStoreEn, setSStoreEn] = useState('');
  const [sStoreAr, setSStoreAr] = useState('');
  const [sEmail, setSEmail] = useState('');
  const [sThreshold, setSThreshold] = useState('250');
  const [sShippingFee, setSShippingFee] = useState('18');
  const [sLowStock, setSLowStock] = useState('5');

  async function refreshOverview() {
    try {
      const res = await apiRequest<AdminOverviewResponse>('/api/admin/overview');
      setData(res);
      setSStoreEn(res.settings.storeNameEn);
      setSStoreAr(res.settings.storeNameAr);
      setSEmail(res.settings.supportEmail);
      setSThreshold(String(res.settings.freeShippingThreshold));
      setSShippingFee(String(res.settings.flatShippingFee));
      setSLowStock(String(res.settings.lowStockThreshold));
      onCatalogChanged(res.products, res.categories, res.settings);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load admin overview.');
    }
  }

  useEffect(() => {
    refreshOverview();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredProducts = useMemo(() => {
    if (!data) return [];
    const q = productQuery.trim().toLowerCase();
    if (!q) return data.products;
    return data.products.filter(
      (p) =>
        p.nameEn.toLowerCase().includes(q) ||
        p.nameAr.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q)
    );
  }, [data, productQuery]);

  const filteredOrders = useMemo(() => {
    if (!data) return [];
    if (orderStatusFilter === 'all') return data.orders;
    return data.orders.filter((o) => o.status === orderStatusFilter);
  }, [data, orderStatusFilter]);

  function openAddProduct() {
    setEditingProductId(null);
    setPNameEn('');
    setPNameAr('');
    setPSku('');
    setPPrice('');
    setPStock('10');
    setPCatId(String(data?.categories[0]?.id ?? 1));
    setPDescEn('');
    setPDescAr('');
    setPImageUrl(IMAGE_PRESETS[0]);
    setPFeatured(false);
    setShowProductForm(true);
  }

  function openEditProduct(p: Product) {
    setEditingProductId(p.id);
    setPNameEn(p.nameEn);
    setPNameAr(p.nameAr);
    setPSku(p.sku);
    setPPrice(String(p.price));
    setPStock(String(p.stock));
    setPCatId(String(p.categoryId));
    setPDescEn(p.descriptionEn);
    setPDescAr(p.descriptionAr);
    setPImageUrl(p.imageUrl);
    setPFeatured(p.featured);
    setShowProductForm(true);
  }

  async function handleSaveProduct(e: FormEvent) {
    e.preventDefault();
    setError('');
    setStatusMsg('');
    const payload = {
      nameEn: pNameEn,
      nameAr: pNameAr || pNameEn,
      sku: pSku,
      price: Number(pPrice),
      stock: Number(pStock),
      categoryId: Number(pCatId),
      descriptionEn: pDescEn,
      descriptionAr: pDescAr || pDescEn,
      imageUrl: pImageUrl,
      featured: pFeatured,
    };
    try {
      if (editingProductId) {
        await apiRequest(`/api/admin/products/${editingProductId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        setStatusMsg('Product updated.');
      } else {
        await apiRequest('/api/admin/products', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setStatusMsg('Product created.');
      }
      setShowProductForm(false);
      await refreshOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save product.');
    }
  }

  async function handleAddCategory(e: FormEvent) {
    e.preventDefault();
    setError('');
    try {
      await apiRequest('/api/admin/categories', {
        method: 'POST',
        body: JSON.stringify({ nameEn: catNameEn, nameAr: catNameAr || catNameEn }),
      });
      setCatNameEn('');
      setCatNameAr('');
      await refreshOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to add category.');
    }
  }

  async function handleOrderStatus(orderId: number, status: OrderStatus) {
    setError('');
    try {
      await apiRequest(`/api/admin/orders/${orderId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });
      await refreshOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update order.');
    }
  }

  async function handleToggleUser(userId: number) {
    setError('');
    try {
      await apiRequest(`/api/admin/users/${userId}/toggle-active`, { method: 'PUT' });
      await refreshOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update user.');
    }
  }

  async function handleSaveSettings(e: FormEvent) {
    e.preventDefault();
    setError('');
    setStatusMsg('');
    try {
      await apiRequest('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify({
          storeNameEn: sStoreEn,
          storeNameAr: sStoreAr,
          supportEmail: sEmail,
          freeShippingThreshold: Number(sThreshold),
          flatShippingFee: Number(sShippingFee),
          lowStockThreshold: Number(sLowStock),
        }),
      });
      setStatusMsg('Settings saved.');
      await refreshOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save settings.');
    }
  }

  if (!data) {
    return (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        {error ? (
          <div className="p-4 rounded-xl bg-red-950/60 border border-red-500/40 text-sm text-red-300">
            {error}
          </div>
        ) : (
          <p className="text-sm text-[#94A3B8]">Loading administration console...</p>
        )}
      </section>
    );
  }

  const maxRevenue = Math.max(
    1,
    ...data.analytics.revenueSeries.map((point) => point.revenue)
  );
  const inputClass =
    'w-full px-3 py-2 rounded-lg bg-[#10182A] border border-slate-700 text-sm text-[#F8FAFC] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#3B82F6]';

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="grid lg:grid-cols-12 gap-7 items-start">
        {/* Administrative Sidebar */}
        <aside className="lg:col-span-3 bg-[#10182A] border border-slate-800 rounded-2xl p-4 space-y-1.5 shadow-xl">
          <div className="px-3 py-3 border-b border-slate-800 mb-2">
            <p className="text-xs text-[#14B8A6] font-semibold uppercase tracking-wider">
              {t.adminDashTitle}
            </p>
            <p className="text-sm font-bold text-[#F8FAFC] mt-0.5">{t.brand}</p>
          </div>
          {(
            [
              ['analytics', t.adminAnalytics, BarChart3],
              ['products', t.adminProducts, Package],
              ['categories', t.adminCategories, FolderTree],
              ['orders', t.adminOrders, ShoppingCart],
              ['users', t.adminUsers, Users],
              ['settings', t.adminSettings, SettingsIcon],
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
        </aside>

        {/* Main Workspace */}
        <div className="lg:col-span-9 space-y-6">
          {/* Administrative Top Bar */}
          <div className="bg-[#10182A] border border-slate-800 rounded-2xl px-5 py-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs text-[#94A3B8]">{t.adminDashTitle}</p>
              <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
                {tab === 'analytics'
                  ? t.adminAnalytics
                  : tab === 'products'
                    ? t.adminProducts
                    : tab === 'categories'
                      ? t.adminCategories
                      : tab === 'orders'
                        ? t.adminOrders
                        : tab === 'users'
                          ? t.adminUsers
                          : t.adminSettings}
              </h2>
            </div>
            <div className="flex items-center gap-3 text-xs font-mono-num text-[#94A3B8]">
              <span>
                {data.analytics.totalProducts} SKU · {data.analytics.totalOrders} Orders
              </span>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-red-950/60 border border-red-500/40 text-xs text-red-300"
            >
              {error}
            </div>
          )}
          {statusMsg && (
            <div className="p-3 rounded-xl bg-[#14B8A6]/15 border border-[#14B8A6]/40 text-xs text-[#14B8A6]">
              {statusMsg}
            </div>
          )}

          {tab === 'analytics' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-[#141C2F] border border-slate-800 rounded-xl p-5">
                  <span className="text-xs text-[#94A3B8]">{t.totalSales}</span>
                  <p className="font-mono-num text-2xl font-bold text-[#14B8A6] mt-1">
                    ${data.analytics.totalSales.toFixed(2)}
                  </p>
                </div>
                <div className="bg-[#141C2F] border border-slate-800 rounded-xl p-5">
                  <span className="text-xs text-[#94A3B8]">{t.totalOrders}</span>
                  <p className="font-mono-num text-2xl font-bold text-[#F8FAFC] mt-1">
                    {data.analytics.totalOrders}
                  </p>
                </div>
                <div className="bg-[#141C2F] border border-slate-800 rounded-xl p-5">
                  <span className="text-xs text-[#94A3B8]">{t.totalProducts}</span>
                  <p className="font-mono-num text-2xl font-bold text-[#3B82F6] mt-1">
                    {data.analytics.totalProducts}
                  </p>
                </div>
                <div className="bg-[#141C2F] border border-slate-800 rounded-xl p-5">
                  <span className="text-xs text-[#94A3B8]">{t.totalUsers}</span>
                  <p className="font-mono-num text-2xl font-bold text-[#8B5CF6] mt-1">
                    {data.analytics.totalUsers}
                  </p>
                </div>
              </div>

              {/* Monthly Revenue Chart + Low Stock Alerts */}
              <div className="grid lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 bg-[#141C2F] border border-slate-800 rounded-2xl p-6 space-y-4">
                  <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
                    {t.revenueOverview}
                  </h2>
                  <div className="flex items-end gap-4 h-48 pt-6">
                    {data.analytics.revenueSeries.map((pt) => {
                      const heightPct = Math.max(12, Math.round((pt.revenue / maxRevenue) * 100));
                      return (
                        <div
                          key={pt.month}
                          className="flex-1 flex flex-col items-center gap-2 h-full justify-end"
                        >
                          <span className="text-[11px] font-mono-num text-[#94A3B8]">
                            ${pt.revenue.toFixed(0)}
                          </span>
                          <div
                            className="w-full max-w-[52px] rounded-t-lg bg-gradient-to-t from-[#3B82F6] to-[#14B8A6]"
                            style={{ height: `${heightPct}%` }}
                          />
                          <span className="text-xs font-mono-num text-[#94A3B8]">{pt.month}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="lg:col-span-5 bg-[#141C2F] border border-slate-800 rounded-2xl p-6 space-y-4">
                  <div className="flex items-center gap-2 text-amber-400">
                    <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
                      {t.lowStockAlerts} ({data.analytics.lowStockCount})
                    </h2>
                  </div>
                  {data.analytics.lowStockProducts.length === 0 ? (
                    <p className="text-sm text-[#94A3B8]">All inventory levels are healthy.</p>
                  ) : (
                    <div className="divide-y divide-slate-800">
                      {data.analytics.lowStockProducts.map((p) => (
                        <div key={p.id} className="py-2.5 flex items-center justify-between text-sm">
                          <span className="text-slate-200 truncate pe-2">
                            {lang === 'ar' ? p.nameAr : p.nameEn}
                          </span>
                          <span className="font-mono-num font-bold text-amber-400 shrink-0">
                            {p.stock} left
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Recent Orders */}
              <div className="bg-[#141C2F] border border-slate-800 rounded-2xl p-6 space-y-4">
                <h2 className="font-display text-lg font-bold text-[#F8FAFC]">{t.recentOrders}</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-800 text-xs text-[#94A3B8]">
                        <th className="py-2 text-start">{t.orderNumberLabel}</th>
                        <th className="py-2 text-start">Customer</th>
                        <th className="py-2 text-start">Status</th>
                        <th className="py-2 text-end">{t.total}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80">
                      {data.orders.slice(0, 6).map((o) => (
                        <tr key={o.id}>
                          <td className="py-2.5 font-mono-num font-semibold text-[#F8FAFC]">
                            {o.orderNumber}
                          </td>
                          <td className="py-2.5 text-slate-300">{o.customerName}</td>
                          <td className="py-2.5 text-[#3B82F6] font-medium">
                            {t.statusLabels[o.status]}
                          </td>
                          <td className="py-2.5 text-end font-mono-num font-semibold text-[#14B8A6]">
                            ${o.total.toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {tab === 'products' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="relative flex-1 min-w-[220px] max-w-sm">
                  <Search
                    className="w-4 h-4 text-[#94A3B8] absolute top-1/2 -translate-y-1/2 start-3"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={productQuery}
                    onChange={(e) => setProductQuery(e.target.value)}
                    placeholder={t.searchPlaceholder}
                    className={`${inputClass} ps-9`}
                  />
                </div>
                <button
                  type="button"
                  onClick={openAddProduct}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#3B82F6] hover:bg-blue-500 text-white text-sm font-semibold btn-glow"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>{t.addProduct}</span>
                </button>
              </div>

              {showProductForm && (
                <form
                  onSubmit={handleSaveProduct}
                  className="bg-[#141C2F] border border-slate-800 rounded-2xl p-6 space-y-4"
                >
                  <h2 className="font-display text-lg font-bold text-[#F8FAFC]">
                    {editingProductId ? t.editProduct : t.addProduct}
                  </h2>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="prod-name-en" className="block text-xs font-semibold text-slate-300 mb-1">
                        Name (English)
                      </label>
                      <input
                        id="prod-name-en"
                        type="text"
                        required
                        value={pNameEn}
                        onChange={(e) => setPNameEn(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="prod-name-ar" className="block text-xs font-semibold text-slate-300 mb-1">
                        Name (Arabic)
                      </label>
                      <input
                        id="prod-name-ar"
                        type="text"
                        value={pNameAr}
                        onChange={(e) => setPNameAr(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="prod-price" className="block text-xs font-semibold text-slate-300 mb-1">
                        Price ($)
                      </label>
                      <input
                        id="prod-price"
                        type="number"
                        step="0.01"
                        min="1"
                        required
                        value={pPrice}
                        onChange={(e) => setPPrice(e.target.value)}
                        className={`${inputClass} font-mono-num`}
                      />
                    </div>
                    <div>
                      <label htmlFor="prod-stock" className="block text-xs font-semibold text-slate-300 mb-1">
                        Stock
                      </label>
                      <input
                        id="prod-stock"
                        type="number"
                        min="0"
                        required
                        value={pStock}
                        onChange={(e) => setPStock(e.target.value)}
                        className={`${inputClass} font-mono-num`}
                      />
                    </div>
                    <div>
                      <label htmlFor="prod-cat" className="block text-xs font-semibold text-slate-300 mb-1">
                        Category
                      </label>
                      <select
                        id="prod-cat"
                        value={pCatId}
                        onChange={(e) => setPCatId(e.target.value)}
                        className={inputClass}
                      >
                        {data.categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.nameEn}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="prod-sku" className="block text-xs font-semibold text-slate-300 mb-1">
                        SKU
                      </label>
                      <input
                        id="prod-sku"
                        type="text"
                        value={pSku}
                        onChange={(e) => setPSku(e.target.value)}
                        className={`${inputClass} font-mono-num`}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="prod-img" className="block text-xs font-semibold text-slate-300 mb-1">
                      Product Image Asset
                    </label>
                    <select
                      id="prod-img"
                      value={pImageUrl}
                      onChange={(e) => setPImageUrl(e.target.value)}
                      className={inputClass}
                    >
                      {IMAGE_PRESETS.map((img) => (
                        <option key={img} value={img}>
                          {img.split('/').pop()}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="prod-desc-en" className="block text-xs font-semibold text-slate-300 mb-1">
                        Description (EN)
                      </label>
                      <textarea
                        id="prod-desc-en"
                        rows={2}
                        value={pDescEn}
                        onChange={(e) => setPDescEn(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="prod-desc-ar" className="block text-xs font-semibold text-slate-300 mb-1">
                        Description (AR)
                      </label>
                      <textarea
                        id="prod-desc-ar"
                        rows={2}
                        value={pDescAr}
                        onChange={(e) => setPDescAr(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <label className="flex items-center gap-2 text-xs text-slate-300">
                    <input
                      type="checkbox"
                      checked={pFeatured}
                      onChange={(e) => setPFeatured(e.target.checked)}
                      className="accent-[#3B82F6]"
                    />
                    <span>Featured on storefront</span>
                  </label>

                  <div className="flex gap-3">
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-lg bg-[#14B8A6] text-[#0B1020] text-sm font-bold hover:bg-teal-400"
                    >
                      {t.saveProfile}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowProductForm(false)}
                      className="px-5 py-2.5 rounded-lg border border-slate-700 text-sm font-semibold text-slate-300"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              <div className="bg-[#141C2F] border border-slate-800 rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-[#10182A] border-b border-slate-800 text-xs text-[#94A3B8]">
                      <tr>
                        <th className="px-4 py-3 text-start">Product</th>
                        <th className="px-4 py-3 text-start">SKU</th>
                        <th className="px-4 py-3 text-end">Price</th>
                        <th className="px-4 py-3 text-end">Stock</th>
                        <th className="px-4 py-3 text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80">
                      {filteredProducts.map((p) => (
                        <tr key={p.id} className="hover:bg-[#10182A]/60 transition-colors">
                          <td className="px-4 py-3 font-medium text-[#F8FAFC]">
                            {lang === 'ar' ? p.nameAr : p.nameEn}
                          </td>
                          <td className="px-4 py-3 font-mono-num text-xs text-[#94A3B8]">{p.sku}</td>
                          <td className="px-4 py-3 text-end font-mono-num text-[#14B8A6]">
                            ${p.price.toFixed(2)}
                          </td>
                          <td className="px-4 py-3 text-end font-mono-num text-[#F8FAFC]">{p.stock}</td>
                          <td className="px-4 py-3 text-end">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => openEditProduct(p)}
                                aria-label={`Edit ${p.nameEn}`}
                                className="p-2 text-[#94A3B8] hover:text-[#3B82F6]"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmAction({
                                    message: `${t.confirmDeleteProduct} (${p.nameEn})`,
                                    onConfirm: async () => {
                                      await apiRequest(`/api/admin/products/${p.id}`, {
                                        method: 'DELETE',
                                      });
                                      await refreshOverview();
                                    },
                                  })
                                }
                                aria-label={`Delete ${p.nameEn}`}
                                className="p-2 text-[#94A3B8] hover:text-red-400"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {tab === 'categories' && (
            <div className="space-y-6">
              <form
                onSubmit={handleAddCategory}
                className="bg-[#141C2F] border border-slate-800 rounded-2xl p-6 grid sm:grid-cols-3 gap-4 items-end"
              >
                <div>
                  <label htmlFor="cat-en" className="block text-xs font-semibold text-slate-300 mb-1">
                    Category (EN)
                  </label>
                  <input
                    id="cat-en"
                    type="text"
                    required
                    value={catNameEn}
                    onChange={(e) => setCatNameEn(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="cat-ar" className="block text-xs font-semibold text-slate-300 mb-1">
                    Category (AR)
                  </label>
                  <input
                    id="cat-ar"
                    type="text"
                    value={catNameAr}
                    onChange={(e) => setCatNameAr(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <button
                  type="submit"
                  className="py-2.5 px-4 rounded-lg bg-[#3B82F6] hover:bg-blue-500 text-white text-sm font-semibold btn-glow"
                >
                  Add Category
                </button>
              </form>

              <div className="bg-[#141C2F] border border-slate-800 rounded-2xl divide-y divide-slate-800">
                {data.categories.map((cat) => (
                  <div key={cat.id} className="p-4 flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-[#F8FAFC]">{cat.nameEn}</p>
                      <p className="text-xs text-[#94A3B8]">{cat.nameAr}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmAction({
                          message: `${t.confirmDeleteCategory} (${cat.nameEn})`,
                          onConfirm: async () => {
                            await apiRequest(`/api/admin/categories/${cat.id}`, {
                              method: 'DELETE',
                            });
                            await refreshOverview();
                          },
                        })
                      }
                      aria-label={`Delete ${cat.nameEn}`}
                      className="p-2 text-[#94A3B8] hover:text-red-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'orders' && (
            <div className="bg-[#141C2F] border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="font-display text-xl font-bold text-[#F8FAFC]">{t.adminOrders}</h1>
                <select
                  aria-label="Filter orders by status"
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-[#10182A] border border-slate-700 text-xs text-[#F8FAFC]"
                >
                  <option value="all">{t.allCategories}</option>
                  {(['pending', 'processing', 'shipped', 'delivered', 'cancelled'] as OrderStatus[]).map(
                    (st) => (
                      <option key={st} value={st}>
                        {t.statusLabels[st]}
                      </option>
                    )
                  )}
                </select>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-800 text-xs text-[#94A3B8]">
                      <th className="py-2 text-start">Order</th>
                      <th className="py-2 text-start">Customer</th>
                      <th className="py-2 text-start">City</th>
                      <th className="py-2 text-end">Total</th>
                      <th className="py-2 text-end">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {filteredOrders.map((o) => (
                      <tr key={o.id}>
                        <td className="py-3 font-mono-num font-semibold text-[#F8FAFC]">
                          {o.orderNumber}
                        </td>
                        <td className="py-3 text-slate-300">{o.customerName}</td>
                        <td className="py-3 text-[#94A3B8]">{o.shippingCity}</td>
                        <td className="py-3 text-end font-mono-num font-semibold text-[#14B8A6]">
                          ${o.total.toFixed(2)}
                        </td>
                        <td className="py-3 text-end">
                          <select
                            aria-label={`Update status for ${o.orderNumber}`}
                            value={o.status}
                            onChange={(e) => handleOrderStatus(o.id, e.target.value as OrderStatus)}
                            className="px-2.5 py-1.5 rounded-lg bg-[#10182A] border border-slate-700 text-xs text-[#F8FAFC]"
                          >
                            {(['pending', 'processing', 'shipped', 'delivered', 'cancelled'] as OrderStatus[]).map(
                              (st) => (
                                <option key={st} value={st}>
                                  {t.statusLabels[st]}
                                </option>
                              )
                            )}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'users' && (
            <div className="bg-[#141C2F] border border-slate-800 rounded-2xl p-6 space-y-4">
              <h1 className="font-display text-xl font-bold text-[#F8FAFC]">{t.adminUsers}</h1>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-800 text-xs text-[#94A3B8]">
                      <th className="py-2 text-start">Name</th>
                      <th className="py-2 text-start">Email</th>
                      <th className="py-2 text-start">Role</th>
                      <th className="py-2 text-end">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {data.users.map((u) => (
                      <tr key={u.id}>
                        <td className="py-3 font-medium text-[#F8FAFC]">{u.fullName}</td>
                        <td className="py-3 text-[#94A3B8]">{u.email}</td>
                        <td className="py-3 font-mono-num text-xs uppercase text-[#3B82F6]">
                          {u.role}
                        </td>
                        <td className="py-3 text-end">
                          <button
                            type="button"
                            onClick={() => handleToggleUser(u.id)}
                            className={`px-3 py-1 rounded text-xs font-semibold ${
                              u.active
                                ? 'bg-[#14B8A6]/15 text-[#14B8A6] border border-[#14B8A6]/40'
                                : 'bg-slate-800 text-[#94A3B8]'
                            }`}
                          >
                            {u.active ? 'Active' : 'Suspended'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'settings' && (
            <form
              onSubmit={handleSaveSettings}
              className="bg-[#141C2F] border border-slate-800 rounded-2xl p-6 space-y-4 max-w-2xl"
            >
              <h1 className="font-display text-xl font-bold text-[#F8FAFC]">{t.adminSettings}</h1>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="set-en" className="block text-xs font-semibold text-slate-300 mb-1">
                    Store Name (EN)
                  </label>
                  <input
                    id="set-en"
                    type="text"
                    value={sStoreEn}
                    onChange={(e) => setSStoreEn(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="set-ar" className="block text-xs font-semibold text-slate-300 mb-1">
                    Store Name (AR)
                  </label>
                  <input
                    id="set-ar"
                    type="text"
                    value={sStoreAr}
                    onChange={(e) => setSStoreAr(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="set-email" className="block text-xs font-semibold text-slate-300 mb-1">
                    Support Email
                  </label>
                  <input
                    id="set-email"
                    type="email"
                    value={sEmail}
                    onChange={(e) => setSEmail(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="set-thresh" className="block text-xs font-semibold text-slate-300 mb-1">
                    Free Shipping Threshold ($)
                  </label>
                  <input
                    id="set-thresh"
                    type="number"
                    value={sThreshold}
                    onChange={(e) => setSThreshold(e.target.value)}
                    className={`${inputClass} font-mono-num`}
                  />
                </div>
                <div>
                  <label htmlFor="set-fee" className="block text-xs font-semibold text-slate-300 mb-1">
                    Flat Shipping Fee ($)
                  </label>
                  <input
                    id="set-fee"
                    type="number"
                    value={sShippingFee}
                    onChange={(e) => setSShippingFee(e.target.value)}
                    className={`${inputClass} font-mono-num`}
                  />
                </div>
                <div>
                  <label htmlFor="set-low" className="block text-xs font-semibold text-slate-300 mb-1">
                    Low-Stock Alert Threshold
                  </label>
                  <input
                    id="set-low"
                    type="number"
                    value={sLowStock}
                    onChange={(e) => setSLowStock(e.target.value)}
                    className={`${inputClass} font-mono-num`}
                  />
                </div>
              </div>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-lg bg-[#3B82F6] hover:bg-blue-500 text-white text-sm font-semibold btn-glow"
              >
                {t.saveProfile}
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Destructive Action Confirmation Dialog */}
      {confirmAction && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1020]/80 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-[#141C2F] border border-slate-700 rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl">
            <h2 className="font-display text-lg font-bold text-[#F8FAFC]">Confirm Action</h2>
            <p className="text-sm text-slate-300">{confirmAction.message}</p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="px-4 py-2 rounded-lg border border-slate-700 text-sm font-semibold text-slate-300 hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  const fn = confirmAction.onConfirm;
                  setConfirmAction(null);
                  await fn();
                }}
                className="px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-semibold hover:bg-red-500"
              >
                {t.deleteAction}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
