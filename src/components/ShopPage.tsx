import { useMemo, useState } from 'react';
import { RotateCcw, Search } from 'lucide-react';
import type { Category, Language, Product } from '../types/ecommerce.ts';
import { filterAndSortProducts, type ProductFilterOptions } from '../utils/commerce.ts';
import { getCopy } from '../i18n/translations.ts';
import { ProductCard } from './ProductCard.tsx';

interface ShopPageProps {
  lang: Language;
  categories: Category[];
  products: Product[];
  wishlist: number[];
  initialCategoryId: number | null;
  onOpenProduct: (productId: number) => void;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (productId: number) => void;
}

export function ShopPage({
  lang,
  categories,
  products,
  wishlist,
  initialCategoryId,
  onOpenProduct,
  onAddToCart,
  onToggleWishlist,
}: ShopPageProps) {
  const t = getCopy(lang);
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState<number | null>(initialCategoryId);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortBy, setSortBy] = useState<ProductFilterOptions['sortBy']>('popular');

  const filtered = useMemo(() => {
    return filterAndSortProducts(products, {
      search,
      categoryId,
      minPrice: minPrice ? Number(minPrice) : null,
      maxPrice: maxPrice ? Number(maxPrice) : null,
      sortBy,
    });
  }, [products, search, categoryId, minPrice, maxPrice, sortBy]);

  function resetFilters() {
    setSearch('');
    setCategoryId(null);
    setMinPrice('');
    setMaxPrice('');
    setSortBy('popular');
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#0A192F]">{t.shopTitle}</h1>
          <p className="text-sm text-slate-600 mt-1 font-mono-num">
            {filtered.length} {lang === 'ar' ? 'منتج متاح' : 'instruments'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search
              className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3"
              aria-hidden="true"
            />
            <label htmlFor="shop-search" className="sr-only">
              {t.searchPlaceholder}
            </label>
            <input
              id="shop-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full ps-9 pe-3 py-2.5 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:border-blue-600"
            />
          </div>

          <label htmlFor="shop-sort" className="sr-only">
            Sort products
          </label>
          <select
            id="shop-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as ProductFilterOptions['sortBy'])}
            className="px-3 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-800 focus:outline-none focus:border-blue-600"
          >
            <option value="popular">{t.sortPopular}</option>
            <option value="price_asc">{t.sortPriceAsc}</option>
            <option value="price_desc">{t.sortPriceDesc}</option>
            <option value="newest">{t.sortNewest}</option>
          </select>
        </div>
      </div>

      {/* Category & Price Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCategoryId(null)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              categoryId === null
                ? 'bg-[#0A192F] text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-400'
            }`}
          >
            {t.allCategories}
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoryId(cat.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                categoryId === cat.id
                  ? 'bg-[#0A192F] text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-400'
              }`}
            >
              {lang === 'ar' ? cat.nameAr : cat.nameEn}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="min-price" className="sr-only">
            {t.minPrice}
          </label>
          <input
            id="min-price"
            type="number"
            min="0"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder={t.minPrice}
            className="w-24 px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-mono-num"
          />
          <span className="text-slate-400">–</span>
          <label htmlFor="max-price" className="sr-only">
            {t.maxPrice}
          </label>
          <input
            id="max-price"
            type="number"
            min="0"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder={t.maxPrice}
            className="w-24 px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-mono-num"
          />
          {(search || categoryId !== null || minPrice || maxPrice) && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.clearFilters}</span>
            </button>
          )}
        </div>
      </div>

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-4">
          <p className="text-slate-600 text-sm">
            {lang === 'ar'
              ? 'لا توجد منتجات مطابقة لخيارات البحث الحالية.'
              : 'No instruments match your current filters.'}
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-5 py-2.5 rounded-lg bg-[#0A192F] text-white text-sm font-semibold"
          >
            {t.clearFilters}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((product) => (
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
      )}
    </section>
  );
}
