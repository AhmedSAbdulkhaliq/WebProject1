import { useState, type FormEvent } from 'react';
import { ArrowRight, CheckCircle2, ShieldCheck, Star, Truck } from 'lucide-react';
import type { Category, Language, Product, Review } from '../types/ecommerce.ts';
import { getCopy } from '../i18n/translations.ts';
import { ProductCard } from './ProductCard.tsx';
import { apiRequest } from '../utils/api.ts';

interface HomePageProps {
  lang: Language;
  categories: Category[];
  products: Product[];
  reviews: Review[];
  wishlist: number[];
  onNavigateShop: (categoryId?: number) => void;
  onOpenProduct: (productId: number) => void;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (productId: number) => void;
}

export function HomePage({
  lang,
  categories,
  products,
  reviews,
  wishlist,
  onNavigateShop,
  onOpenProduct,
  onAddToCart,
  onToggleWishlist,
}: HomePageProps) {
  const t = getCopy(lang);
  const [collectionTab, setCollectionTab] = useState<'new' | 'best'>('new');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [newsletterError, setNewsletterError] = useState('');

  const featuredProducts = products.filter((p) => p.featured).slice(0, 3);
  const showcaseProducts =
    collectionTab === 'new'
      ? products.filter((p) => p.newArrival).slice(0, 3)
      : products.filter((p) => p.bestSeller).slice(0, 3);

  async function handleNewsletter(e: FormEvent) {
    e.preventDefault();
    setNewsletterError('');
    try {
      await apiRequest('/api/newsletter', {
        method: 'POST',
        body: JSON.stringify({ email: newsletterEmail }),
      });
      setNewsletterStatus('success');
      setNewsletterEmail('');
    } catch (err) {
      setNewsletterStatus('error');
      setNewsletterError(err instanceof Error ? err.message : 'Subscription failed');
    }
  }

  return (
    <div className="space-y-20 pb-16">
      {/* Section 1: Deep Navy Architectural Hero */}
      <section className="bg-[#0A192F] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-20">
          <div className="grid lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-xs font-medium tracking-wide text-emerald-400">
                {t.heroKicker}
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-bold leading-tight tracking-tight text-balance">
                {t.heroTitle}
              </h1>
              <p className="text-base sm:text-lg text-slate-300 max-w-xl leading-relaxed">
                {t.heroSubtitle}
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigateShop()}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <span>{t.heroPrimaryCta}</span>
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCollectionTab('best');
                    document.getElementById('showcase-section')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="inline-flex items-center px-6 py-3.5 rounded-lg border border-slate-600 hover:border-slate-400 text-slate-100 text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  {t.heroSecondaryCta}
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[280px] lg:min-h-[400px] rounded-xl overflow-hidden border border-slate-800 bg-slate-900">
                <img
                  src="/src/assets/images/hero_studio_showcase_1795277332697.jpg"
                  alt={t.heroTitle}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* 3-Column Trust Strip below hero split */}
          <div className="grid sm:grid-cols-3 gap-6 mt-12 pt-8 border-t border-slate-800 text-sm text-slate-300">
            <div className="flex items-center gap-3">
              <Truck className="w-5 h-5 text-emerald-400 shrink-0" aria-hidden="true" />
              <span>
                {lang === 'ar'
                  ? 'شحن مجاني فوق ٢٥٠$ مع الدفع عند الاستلام'
                  : 'Free express courier over $250 with COD'}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-blue-400 shrink-0" aria-hidden="true" />
              <span>
                {lang === 'ar'
                  ? 'ضمان استوديو شامل لمدة ٢٤ شهراً'
                  : '24-month studio hardware warranty'}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" aria-hidden="true" />
              <span>
                {lang === 'ar'
                  ? 'فحص جودة دقيق قبل كل عملية شحن'
                  : 'Serialized bench inspection before dispatch'}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Featured Instruments */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0A192F]">
              {t.featuredTitle}
            </h2>
            <p className="text-sm text-slate-600 mt-1">{t.featuredSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateShop()}
            className="text-sm font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 whitespace-nowrap"
          >
            <span>{t.navShop}</span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              category={categories.find((c) => c.id === product.categoryId)}
              lang={lang}
              isWishlisted={wishlist.includes(product.id)}
              onOpenProduct={onOpenProduct}
              onAddToCart={onAddToCart}
              onToggleWishlist={onToggleWishlist}
            />
          ))}
        </div>
      </section>

      {/* Section 3: Collections + Segmented New Arrivals / Best Sellers */}
      <section id="showcase-section" className="bg-white border-y border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-16">
          {/* Categories */}
          <div className="space-y-6">
            <h2 className="font-display text-2xl font-bold text-[#0A192F]">
              {t.categoriesTitle}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {categories.map((cat) => {
                const name = lang === 'ar' ? cat.nameAr : cat.nameEn;
                const desc = lang === 'ar' ? cat.descriptionAr : cat.descriptionEn;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => onNavigateShop(cat.id)}
                    className="group text-start bg-slate-50 border border-slate-200 rounded-xl overflow-hidden hover:border-blue-600 transition-colors"
                  >
                    <div className="aspect-[4/3] bg-slate-200 overflow-hidden">
                      <img
                        src={cat.imageUrl}
                        alt={name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      />
                    </div>
                    <div className="p-4">
                      <h3 className="font-display text-base font-semibold text-slate-900 group-hover:text-blue-600">
                        {name}
                      </h3>
                      <p className="text-xs text-slate-600 mt-1 line-clamp-2">{desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* New Arrivals vs Best Sellers */}
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <h2 className="font-display text-2xl font-bold text-[#0A192F]">
                {t.newArrivalsTitle}
              </h2>
              <div className="inline-flex p-1 bg-slate-100 rounded-lg border border-slate-200 self-start">
                <button
                  type="button"
                  onClick={() => setCollectionTab('new')}
                  className={`px-4 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    collectionTab === 'new'
                      ? 'bg-[#0A192F] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {lang === 'ar' ? 'وصل حديثاً' : 'New Arrivals'}
                </button>
                <button
                  type="button"
                  onClick={() => setCollectionTab('best')}
                  className={`px-4 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    collectionTab === 'best'
                      ? 'bg-[#0A192F] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {t.heroSecondaryCta}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {showcaseProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  category={categories.find((c) => c.id === product.categoryId)}
                  lang={lang}
                  isWishlisted={wishlist.includes(product.id)}
                  onOpenProduct={onOpenProduct}
                  onAddToCart={onAddToCart}
                  onToggleWishlist={onToggleWishlist}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Verified Reviews + Newsletter */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-16">
        <div className="space-y-6">
          <h2 className="font-display text-2xl font-bold text-[#0A192F]">
            {t.reviewsTitle}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.slice(0, 3).map((review) => (
              <div
                key={review.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-1 text-amber-500">
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-current" aria-hidden="true" />
                    ))}
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    “{lang === 'ar' ? review.commentAr : review.commentEn}”
                  </p>
                </div>
                <div className="text-xs text-slate-500 pt-3 border-t border-slate-100">
                  <span className="font-semibold text-slate-900">{review.authorName}</span>
                  {' · '}
                  <span>{review.createdAt.slice(0, 10)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Studio Dispatch Newsletter */}
        <div className="bg-[#0A192F] text-white rounded-2xl p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-lg space-y-2">
            <h2 className="font-display text-2xl font-bold">{t.newsletterTitle}</h2>
            <p className="text-sm text-slate-300">{t.newsletterSubtitle}</p>
          </div>
          <form onSubmit={handleNewsletter} className="w-full max-w-md space-y-2">
            <div className="flex flex-col sm:flex-row gap-3">
              <label htmlFor="newsletter-email" className="sr-only">
                {t.email}
              </label>
              <input
                id="newsletter-email"
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder={t.newsletterPlaceholder}
                className="flex-1 px-4 py-3 rounded-lg bg-slate-900 border border-slate-700 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
              />
              <button
                type="submit"
                className="px-6 py-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#0A192F] text-sm font-bold transition-colors whitespace-nowrap"
              >
                {t.newsletterBtn}
              </button>
            </div>
            {newsletterStatus === 'success' && (
              <p className="text-xs text-emerald-400">{t.newsletterSuccess}</p>
            )}
            {newsletterStatus === 'error' && (
              <p className="text-xs text-red-400">{newsletterError}</p>
            )}
          </form>
        </div>
      </section>
    </div>
  );
}
