import { useEffect, useState } from 'react';
import type {
  CartItem,
  Category,
  Language,
  Product,
  Review,
  StoreSettings,
  User,
} from './types/ecommerce.ts';
import { apiRequest, setAuthToken } from './utils/api.ts';
import { getCopy } from './i18n/translations.ts';
import { Header, type AppView } from './components/Header.tsx';
import { Footer } from './components/Footer.tsx';
import { CartDrawer } from './components/CartDrawer.tsx';
import { HomePage } from './components/HomePage.tsx';
import { ShopPage } from './components/ShopPage.tsx';
import { ProductDetailPage } from './components/ProductDetailPage.tsx';
import { CartPage, CheckoutPage } from './components/CartCheckoutPages.tsx';
import { AuthPages } from './components/AuthPages.tsx';
import { CustomerDashboard } from './components/CustomerDashboard.tsx';
import { AdminDashboard } from './components/AdminDashboard.tsx';
import { ContactPage, PhpSourceExplorerPage } from './components/ContactAndPhpPages.tsx';

interface BootstrapPayload {
  categories: Category[];
  products: Product[];
  reviews: Review[];
  settings: StoreSettings;
  currentUser: User | null;
  wishlist: number[];
  adminSetupRequired: boolean;
  envPasscodeConfigured: boolean;
}

const DEFAULT_SETTINGS: StoreSettings = {
  storeNameEn: 'Vespera Commerce',
  storeNameAr: 'فيسبيرا كوميرس',
  supportEmail: 'concierge@vesperacommerce.example',
  supportPhone: '+971 4 550 8200',
  freeShippingThreshold: 250,
  flatShippingFee: 18,
  lowStockThreshold: 5,
  codEnabled: true,
};

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = window.localStorage.getItem('vespera_lang');
      return saved === 'ar' ? 'ar' : 'en';
    } catch {
      return 'en';
    }
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = window.localStorage.getItem('vespera_cart');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  const [view, setView] = useState<AppView>('home');
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [selectedProductId, setSelectedProductId] = useState<number | null>(null);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);

  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [adminSetupRequired, setAdminSetupRequired] = useState(false);
  const [envPasscodeConfigured, setEnvPasscodeConfigured] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  // Sync RTL / LTR direction & language preference
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try {
      window.localStorage.setItem('vespera_lang', lang);
    } catch {
      // ignore
    }
  }, [lang]);

  // Persist shopping cart
  useEffect(() => {
    try {
      window.localStorage.setItem('vespera_cart', JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  // Initial Storefront Bootstrap
  useEffect(() => {
    apiRequest<BootstrapPayload>('/api/store')
      .then((data) => {
        setCategories(data.categories);
        setProducts(data.products);
        setReviews(data.reviews);
        setSettings(data.settings);
        setCurrentUser(data.currentUser);
        setWishlist(data.wishlist ?? []);
        setAdminSetupRequired(data.adminSetupRequired);
        setEnvPasscodeConfigured(data.envPasscodeConfigured);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  function notify(msg: string) {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2800);
  }

  function navigateTo(nextView: AppView, resolvedUser?: User | null) {
    const activeUser = resolvedUser !== undefined ? resolvedUser : currentUser;
    if (nextView === 'admin' && activeUser?.role !== 'admin') {
      notify(
        lang === 'ar'
          ? 'لوحة الإدارة مخصصة للمديرين المصرح لهم فقط.'
          : 'Administrator privileges are required to view this console.'
      );
      setView(activeUser ? 'customer' : 'login');
      return;
    }
    if (nextView === 'customer' && !activeUser) {
      setView('login');
      return;
    }
    setToast(null);
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleAddToCart(product: Product, qty = 1) {
    if (product.stock <= 0) return;
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        const nextQty = Math.min(product.stock, existing.quantity + qty);
        return prev.map((item) =>
          item.productId === product.id ? { ...item, quantity: nextQty } : item
        );
      }
      return [...prev, { productId: product.id, quantity: Math.min(product.stock, qty) }];
    });
    const t = getCopy(lang);
    notify(`${t.addedToBag}: ${lang === 'ar' ? product.nameAr : product.nameEn}`);
  }

  function handleUpdateCartQuantity(productId: number, quantity: number) {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((item) => item.productId !== productId));
      return;
    }
    const product = products.find((p) => p.id === productId);
    const maxQty = product ? product.stock : quantity;
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId ? { ...item, quantity: Math.min(maxQty, quantity) } : item
      )
    );
  }

  function handleRemoveCartItem(productId: number) {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  }

  async function handleToggleWishlist(productId: number) {
    if (!currentUser) {
      notify(
        lang === 'ar'
          ? 'يرجى تسجيل الدخول لحفظ المنتجات في المفضلة.'
          : 'Please sign in to save items to your wishlist.'
      );
      setView('login');
      return;
    }
    try {
      const res = await apiRequest<{ wishlist: number[] }>('/api/user/wishlist/toggle', {
        method: 'POST',
        body: JSON.stringify({ productId }),
      });
      setWishlist(res.wishlist);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to update wishlist.');
    }
  }

  async function handleLogout() {
    await apiRequest('/api/auth/logout', { method: 'POST' }).catch(() => {});
    setAuthToken(null);
    setCurrentUser(null);
    setWishlist([]);
    if (view === 'admin' || view === 'customer') {
      setView('home');
    }
  }

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const selectedProduct = products.find((p) => p.id === selectedProductId) ?? products[0] ?? null;

  return (
    <div className="min-h-screen flex flex-col bg-[#0B1020] text-[#F8FAFC]">
      <Header
        lang={lang}
        currentView={view}
        cartCount={cartCount}
        currentUser={currentUser}
        onNavigate={navigateTo}
        onToggleLanguage={() => setLang((prev) => (prev === 'en' ? 'ar' : 'en'))}
        onOpenCartDrawer={() => setCartDrawerOpen(true)}
        onLogout={handleLogout}
      />

      {toast && (
        <div
          role="status"
          className="fixed top-20 end-5 z-50 px-4 py-3 rounded-xl bg-[#141C2F] text-[#F8FAFC] text-xs font-semibold shadow-2xl border border-[#14B8A6]/70"
        >
          {toast}
        </div>
      )}

      <main key={view} className="flex-1 page-fade">
        {loading ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-24 text-center space-y-3">
            <div className="w-8 h-8 rounded-full border-2 border-[#3B82F6] border-t-transparent animate-spin mx-auto" />
            <p className="text-sm text-[#94A3B8]">Loading catalog...</p>
          </div>
        ) : view === 'home' ? (
          <HomePage
            lang={lang}
            categories={categories}
            products={products}
            reviews={reviews}
            wishlist={wishlist}
            onNavigateShop={(catId) => {
              setSelectedCategoryId(catId ?? null);
              navigateTo('shop');
            }}
            onOpenProduct={(id) => {
              setSelectedProductId(id);
              navigateTo('product');
            }}
            onAddToCart={(p) => handleAddToCart(p, 1)}
            onToggleWishlist={handleToggleWishlist}
          />
        ) : view === 'shop' ? (
          <ShopPage
            lang={lang}
            categories={categories}
            products={products}
            wishlist={wishlist}
            initialCategoryId={selectedCategoryId}
            onOpenProduct={(id) => {
              setSelectedProductId(id);
              navigateTo('product');
            }}
            onAddToCart={(p) => handleAddToCart(p, 1)}
            onToggleWishlist={handleToggleWishlist}
          />
        ) : view === 'product' && selectedProduct ? (
          <ProductDetailPage
            lang={lang}
            product={selectedProduct}
            category={categories.find((c) => c.id === selectedProduct.categoryId)}
            reviews={reviews}
            isWishlisted={wishlist.includes(selectedProduct.id)}
            currentUser={currentUser}
            onBackToShop={() => navigateTo('shop')}
            onAddToCart={(p, qty) => handleAddToCart(p, qty)}
            onToggleWishlist={handleToggleWishlist}
            onReviewAdded={(newReview, updatedProd) => {
              setReviews((prev) => [newReview, ...prev]);
              setProducts((prev) =>
                prev.map((p) => (p.id === updatedProd.id ? updatedProd : p))
              );
            }}
          />
        ) : view === 'cart' ? (
          <CartPage
            lang={lang}
            cart={cart}
            products={products}
            settings={settings}
            onUpdateQuantity={handleUpdateCartQuantity}
            onRemoveItem={handleRemoveCartItem}
            onProceedCheckout={() => navigateTo('checkout')}
            onNavigateShop={() => navigateTo('shop')}
          />
        ) : view === 'checkout' ? (
          <CheckoutPage
            lang={lang}
            cart={cart}
            products={products}
            settings={settings}
            currentUser={currentUser}
            onOrderCompleted={(_order, updatedProducts) => {
              setCart([]);
              setProducts(updatedProducts);
            }}
            onNavigateShop={() => navigateTo('shop')}
            onTrackInDashboard={() =>
              navigateTo(currentUser?.role === 'admin' ? 'admin' : 'customer')
            }
          />
        ) : view === 'login' || view === 'signup' ? (
          <AuthPages
            mode={view}
            lang={lang}
            adminSetupRequired={adminSetupRequired}
            envPasscodeConfigured={envPasscodeConfigured}
            onSuccess={(user, userWishlist) => {
              setCurrentUser(user);
              setWishlist(userWishlist);
              if (user.role === 'admin') {
                setAdminSetupRequired(false);
                navigateTo('admin', user);
              } else {
                navigateTo('customer', user);
              }
            }}
            onSwitchMode={(nextMode) => setView(nextMode)}
          />
        ) : view === 'customer' && currentUser ? (
          <CustomerDashboard
            lang={lang}
            user={currentUser}
            products={products}
            wishlist={wishlist}
            cartCount={cartCount}
            onUserUpdated={(updated) => setCurrentUser(updated)}
            onToggleWishlist={handleToggleWishlist}
            onAddToCart={(p) => handleAddToCart(p, 1)}
            onOpenProduct={(id) => {
              setSelectedProductId(id);
              navigateTo('product');
            }}
            onOpenCart={() => navigateTo('cart')}
          />
        ) : view === 'admin' && currentUser?.role === 'admin' ? (
          <AdminDashboard
            lang={lang}
            onCatalogChanged={(nextProds, nextCats, nextSettings) => {
              setProducts(nextProds);
              setCategories(nextCats);
              setSettings(nextSettings);
            }}
          />
        ) : view === 'contact' ? (
          <ContactPage lang={lang} settings={settings} />
        ) : view === 'php-source' ? (
          <PhpSourceExplorerPage />
        ) : null}
      </main>

      <Footer
        lang={lang}
        settings={settings}
        onNavigate={navigateTo}
        onToggleLanguage={() => setLang((prev) => (prev === 'en' ? 'ar' : 'en'))}
      />

      <CartDrawer
        open={cartDrawerOpen}
        lang={lang}
        cart={cart}
        products={products}
        settings={settings}
        onClose={() => setCartDrawerOpen(false)}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onProceedCheckout={() => navigateTo('checkout')}
        onViewCartPage={() => navigateTo('cart')}
      />
    </div>
  );
}
