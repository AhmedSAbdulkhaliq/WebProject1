import { useState } from 'react';
import { Heart, Package, ShoppingBag, Star } from 'lucide-react';
import type { Category, Language, Product } from '../types/ecommerce.ts';
import { getCopy } from '../i18n/translations.ts';

interface ProductCardProps {
  product: Product;
  category?: Category;
  lang: Language;
  isWishlisted: boolean;
  onOpenProduct: (productId: number) => void;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (productId: number) => void;
}

export function ProductCard({
  product,
  category,
  lang,
  isWishlisted,
  onOpenProduct,
  onAddToCart,
  onToggleWishlist,
}: ProductCardProps) {
  const t = getCopy(lang);
  const [imgError, setImgError] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const title = lang === 'ar' ? product.nameAr : product.nameEn;
  const catName = category ? (lang === 'ar' ? category.nameAr : category.nameEn) : '';
  const outOfStock = product.stock <= 0;
  const lowStock = product.stock > 0 && product.stock <= 5;

  function handleAdd() {
    if (outOfStock) return;
    onAddToCart(product);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  }

  return (
    <article className="group flex flex-col bg-[#141C2F] border border-slate-800/90 rounded-2xl overflow-hidden card-hover">
      <div className="relative aspect-[4/3] bg-[#10182A] overflow-hidden">
        {!imgError ? (
          <img
            src={product.imageUrl}
            alt={title}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#10182A] to-[#141C2F] text-[#94A3B8] p-4 text-center">
            <Package className="w-8 h-8 mb-2 text-slate-500" aria-hidden="true" />
            <span className="text-xs font-medium">{title}</span>
          </div>
        )}

        <button
          type="button"
          onClick={() => onToggleWishlist(product.id)}
          aria-label={isWishlisted ? `${t.removeFromWishlist}: ${title}` : `${t.addToWishlist}: ${title}`}
          className={`absolute top-3 end-3 w-10 h-10 rounded-full flex items-center justify-center bg-[#0B1020]/80 backdrop-blur border border-slate-700/80 shadow-md transition-colors focus-visible:outline-2 focus-visible:outline-[#3B82F6] ${
            isWishlisted ? 'text-[#14B8A6] border-[#14B8A6]/60' : 'text-[#F8FAFC] hover:text-[#3B82F6]'
          }`}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} aria-hidden="true" />
        </button>
      </div>

      <div className="flex-1 flex flex-col p-5 gap-3">
        <div className="flex items-center justify-between gap-2 text-xs text-[#94A3B8]">
          <span className="truncate">
            {catName}
            {catName ? ' · ' : ''}
            {product.sku}
          </span>
          <span className="inline-flex items-center gap-1 font-mono-num shrink-0 text-[#F8FAFC]">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
            {product.ratingAvg.toFixed(1)}
          </span>
        </div>

        <h3 className="text-base font-semibold text-[#F8FAFC] leading-snug tracking-[0.01em]">
          <button
            type="button"
            onClick={() => onOpenProduct(product.id)}
            className="text-start hover:text-[#3B82F6] transition-colors focus-visible:outline-2 focus-visible:outline-[#3B82F6] rounded"
          >
            {title}
          </button>
        </h3>

        <div className="mt-auto pt-3 border-t border-slate-800/80 flex items-center justify-between gap-3">
          <div>
            <div className="flex items-baseline gap-2 font-mono-num">
              <span className="text-base font-semibold text-[#F8FAFC]">
                ${product.price.toFixed(2)}
              </span>
              {product.compareAtPrice && product.compareAtPrice > product.price && (
                <span className="text-xs text-slate-500 line-through">
                  ${product.compareAtPrice.toFixed(2)}
                </span>
              )}
            </div>
            <div className="text-xs mt-0.5">
              {outOfStock ? (
                <span className="text-rose-400 font-medium">{t.outOfStock}</span>
              ) : lowStock ? (
                <span className="text-amber-400 font-medium">
                  {t.lowStock} ({product.stock})
                </span>
              ) : (
                <span className="text-[#14B8A6] font-medium">{t.inStock}</span>
              )}
            </div>
          </div>

          <button
            type="button"
            disabled={outOfStock}
            onClick={handleAdd}
            aria-label={`${t.addToBag}: ${title}`}
            className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[40px] rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 btn-glow focus-visible:outline-2 focus-visible:outline-[#3B82F6] ${
              outOfStock
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                : justAdded
                  ? 'bg-[#14B8A6] text-[#0B1020]'
                  : 'bg-[#3B82F6] text-white hover:bg-blue-500'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{justAdded ? t.addedToBag : t.addToBag}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
