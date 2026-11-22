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
    <div className="space-y-20 pb-20">
      {/* Section 1: Dark Atmospheric Hero */}
      <section className="hero-atmosphere border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 lg:py-22">
          <div className="grid lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-xs font-semibold tracking-wider uppercase text-[#14B8A6]">
                {t.heroKicker}
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-bold leading-tight tracking-tight text-balance text-[#F8FAFC]">
                {t.heroTitle}
              </h1>
              <p className="text-base sm:text-lg text-[#94A3B8] max-w-xl leading-relaxed">
                {t.heroSubtitle}
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigateShop()}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#3B82F6] hover:bg-blue-500 text-white text-sm font-semibold btn-glow whitespace-nowrap"
                >
                  <span>{t.heroPrimaryCta}</span>
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCollectionTab('best');
                    document
                      .getElementById('showcase-section')
                      ?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="inline-flex items-center px-6 py-3.5 rounded-lg border border-slate-700 bg-[#141C2F]/80 hover:border-[#8B5CF6]/60 text-[#F8FAFC] text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  {t.heroSecondaryCta}
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[280px] lg:min-h-[410px] rounded-2xl overflow-hidden border border-slate-800 bg-[#141C2F] shadow-2xl">
                <img
                  src="/src/assets/images/hero_studio_showcase_1795277332697.jpg"
                  alt={t.heroTitle}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1020]/50 via-transparent to-transparent" />
              </div>
            </div>
          </div>

          {/* 3-Column Trust Strip */}
          <div className="grid sm:grid-cols-3 gap-6 mt-12 pt-8 border-t border-slate-800/80 text-sm text-[#94A3B8]">
            <div className="flex items-center gap-3">
              <Truck className="w-5 h-5 text-[#14B8A6] shrink-0" aria-hidden="true" />
              <span>
                {lang === 'ar'
                  ? 'شحن مجاني فوق ٢٥٠$ مع الدفع عند الاستلام'
                  : 'Free express courier over $250 with COD'}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-[#3B82F6] shrink-0" aria-hidden="true" />
              <span>
                {lang === 'ar'
                  ? 'ضمان استوديو شامل لمدة ٢٤ شهراً'
                  : '24-month studio hardware warranty'}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#8B5CF6] shrink-0" aria-hidden="true" />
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
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F8FAFC]">
              {t.featuredTitle}
            </h2>
            <p className="text-sm text-[#94A3B8] mt-1">{t.featuredSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateShop()}
            className="text-sm font-semibold text-[#3B82F6] hover:text-[#14B8A6] transition-colors inline-flex items-center gap-1 whitespace-nowrap"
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
      <section id="showcase-section" className="bg-[#10182A] border-y border-slate-800/80 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-16">
          {/* Categories */}
          <div className="space-y-6">
            <h2 className="font-display text-2xl font-bold text-[#F8FAFC]">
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
                    className="group text-start bg-[#141C2F] border border-slate-800 rounded-xl overflow-hidden card-hover"
                  >
                    <div className="aspect-[4/3] bg-[#0B1020] overflow-hidden">
                      <img
                        src={cat.imageUrl}
                        alt={name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-300"
                      />
                    </div>
                    <div className="p-4">
                      <h3 className="font-display text-base font-semibold text-[#F8FAFC] group-hover:text-[#3B82F6] transition-colors">
                        {name}
                      </h3>
                      <p className="text-xs text-[#94A3B8] mt-1 line-clamp-2">{desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* New Arrivals vs Best Sellers */}
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <h2 className="font-display text-2xl font-bold text-[#F8FAFC]">
                {t.newArrivalsTitle}
              </h2>
              <div className="inline-flex p-1 bg-[#141C2F] rounded-lg border border-slate-800 self-start">
                <button
                  type="button"
                  onClick={() => setCollectionTab('new')}
                  className={`px-4 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    collectionTab === 'new'
                      ? 'bg-[#3B82F6] text-white shadow-sm'
                      : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`}
                >
                  {lang === 'ar' ? 'وصل حديثاً' : 'New Arrivals'}
                </button>
                <button
                  type="button"
                  onClick={() => setCollectionTab('best')}
                  className={`px-4 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                    collectionTab === 'best'
                      ? 'bg-[#3B82F6] text-white shadow-sm'
                      : 'text-[#94A3B8] hover:text-[#F8FAFC]'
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
          <h2 className="font-display text-2xl font-bold text-[#F8FAFC]">
            {t.reviewsTitle}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.slice(0, 3).map((review) => (
              <div
                key={review.id}
                className="bg-[#141C2F] border border-slate-800 rounded-xl p-6 flex flex-col justify-between gap-4 card-hover"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-1 text-amber-400">
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-current" aria-hidden="true" />
                    ))}
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed">
                    “{lang === 'ar' ? review.commentAr : review.commentEn}”
                  </p>
                </div>
                <div className="text-xs text-[#94A3B8] pt-3 border-t border-slate-800">
                  <span className="font-semibold text-[#F8FAFC]">{review.authorName}</span>
                  {' · '}
                  <span className="font-mono-num">{review.createdAt.slice(0, 10)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Studio Dispatch Newsletter */}
        <div className="relative overflow-hidden bg-gradient-to-br from-[#141C2F] via-[#10182A] to-[#141C2F] border border-slate-800 rounded-2xl p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8 shadow-xl">
          <div className="max-w-lg space-y-2">
            <h2 className="font-display text-2xl font-bold text-[#F8FAFC]">
              {t.newsletterTitle}
            </h2>
            <p className="text-sm text-[#94A3B8]">{t.newsletterSubtitle}</p>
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
                className="flex-1 px-4 py-3 rounded-lg bg-[#0B1020] border border-slate-700 text-sm text-[#F8FAFC] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#3B82F6] focus:ring-2 focus:ring-[#3B82F6]/20"
              />
              <button
                type="submit"
                className="px-6 py-3 rounded-lg bg-[#14B8A6] hover:bg-teal-400 text-[#0B1020] text-sm font-bold btn-teal-glow whitespace-nowrap"
              >
                {t.newsletterBtn}
              </button>
            </div>
            {newsletterStatus === 'success' && (
              <p className="text-xs text-[#14B8A6]">{t.newsletterSuccess}</p>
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
