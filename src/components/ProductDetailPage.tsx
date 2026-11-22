import { useState, type FormEvent } from 'react';
import { ArrowLeft, Check, Heart, Minus, Plus, ShoppingBag, Star } from 'lucide-react';
import type { Category, Language, Product, Review, User } from '../types/ecommerce.ts';
import { getCopy } from '../i18n/translations.ts';
import { apiRequest } from '../utils/api.ts';

interface ProductDetailPageProps {
  lang: Language;
  product: Product;
  category?: Category;
  reviews: Review[];
  isWishlisted: boolean;
  currentUser: User | null;
  onBackToShop: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
  onToggleWishlist: (productId: number) => void;
  onReviewAdded: (review: Review, updatedProduct: Product) => void;
}

export function ProductDetailPage({
  lang,
  product,
  category,
  reviews,
  isWishlisted,
  currentUser,
  onBackToShop,
  onAddToCart,
  onToggleWishlist,
  onReviewAdded,
}: ProductDetailPageProps) {
  const t = getCopy(lang);
  const [selectedImage, setSelectedImage] = useState(product.imageUrl);
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const [authorName, setAuthorName] = useState(currentUser?.fullName ?? '');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const title = lang === 'ar' ? product.nameAr : product.nameEn;
  const description = lang === 'ar' ? product.descriptionAr : product.descriptionEn;
  const specs = lang === 'ar' ? product.specsAr : product.specsEn;
  const catName = category ? (lang === 'ar' ? category.nameAr : category.nameEn) : '';
  const gallery = product.gallery.length > 0 ? product.gallery : [product.imageUrl];
  const productReviews = reviews.filter((r) => r.productId === product.id);
  const outOfStock = product.stock <= 0;

  function handleAdd() {
    if (outOfStock) return;
    onAddToCart(product, quantity);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1500);
  }

  async function handleReviewSubmit(e: FormEvent) {
    e.preventDefault();
    setReviewError('');
    setSubmittingReview(true);
    try {
      const data = await apiRequest<{ review: Review; product: Product }>(
        `/api/products/${product.id}/reviews`,
        {
          method: 'POST',
          body: JSON.stringify({
            authorName: currentUser ? currentUser.fullName : authorName,
            rating,
            comment,
          }),
        }
      );
      onReviewAdded(data.review, data.product);
      setComment('');
      if (!currentUser) setAuthorName('');
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : 'Unable to post review');
    } finally {
      setSubmittingReview(false);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-16">
      <button
        type="button"
        onClick={onBackToShop}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#94A3B8] hover:text-[#F8FAFC] transition-colors"
      >
        <ArrowLeft className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
        <span>{t.backToShop}</span>
      </button>

      {/* Contiguous Purchase Module */}
      <div className="grid lg:grid-cols-12 gap-10 items-start">
        {/* Gallery Left */}
        <div className="lg:col-span-7 space-y-4">
          <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-[#10182A] border border-slate-800 shadow-2xl">
            <img
              src={selectedImage}
              alt={title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          {gallery.length > 1 && (
            <div className="flex gap-3">
              {gallery.map((img) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => setSelectedImage(img)}
                  aria-label="Preview product angle"
                  className={`w-24 aspect-[4/3] rounded-lg overflow-hidden border-2 transition-colors ${
                    selectedImage === img
                      ? 'border-[#3B82F6]'
                      : 'border-slate-800 opacity-75 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img}
                    alt={title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Sticky Purchase Panel Right */}
        <div className="lg:col-span-5 bg-[#141C2F] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6 lg:sticky lg:top-24 shadow-xl">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-[#94A3B8]">
              <span>
                {catName} · {product.sku}
              </span>
              <span className="inline-flex items-center gap-1 font-mono-num text-slate-200">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                {product.ratingAvg.toFixed(1)} ({product.reviewCount})
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F8FAFC]">{title}</h1>
          </div>

          <div className="flex items-baseline gap-3 font-mono-num">
            <span className="text-2xl font-bold text-[#F8FAFC]">${product.price.toFixed(2)}</span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-sm text-[#94A3B8] line-through">
                ${product.compareAtPrice.toFixed(2)}
              </span>
            )}
            <span
              className={`ms-auto text-xs font-sans font-semibold ${
                outOfStock
                  ? 'text-red-400'
                  : product.stock <= 5
                    ? 'text-amber-400'
                    : 'text-[#14B8A6]'
              }`}
            >
              {outOfStock ? t.outOfStock : `${t.inStock} (${product.stock})`}
            </span>
          </div>

          <p className="text-sm text-slate-300 leading-relaxed">{description}</p>

          {/* Specs */}
          <div className="pt-4 border-t border-slate-800 space-y-2">
            <h2 className="text-xs font-semibold text-[#F8FAFC] uppercase tracking-wider">
              {t.specifications}
            </h2>
            <ul className="space-y-1.5 text-sm text-[#94A3B8]">
              {specs.map((spec, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#14B8A6] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{spec}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Quantity & Actions */}
          <div className="pt-4 border-t border-slate-800 space-y-4">
            <div className="flex items-center gap-4">
              <div className="inline-flex items-center border border-slate-700 rounded-lg bg-[#10182A]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-11 h-11 flex items-center justify-center text-slate-200 hover:bg-slate-800 rounded-s-lg transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-mono-num font-semibold text-[#F8FAFC]">
                  {quantity}
                </span>
                <button
                  type="button"
                  disabled={quantity >= product.stock}
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  aria-label="Increase quantity"
                  className="w-11 h-11 flex items-center justify-center text-slate-200 hover:bg-slate-800 rounded-e-lg disabled:opacity-40 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock}
                onClick={handleAdd}
                className={`flex-1 inline-flex items-center justify-center gap-2 py-3 px-5 min-h-[44px] rounded-lg text-sm font-semibold transition-all ${
                  outOfStock
                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    : addedFeedback
                      ? 'bg-[#14B8A6] text-[#0B1020]'
                      : 'bg-[#3B82F6] hover:bg-blue-500 text-white btn-glow'
                }`}
              >
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                <span>{addedFeedback ? t.addedToBag : t.addToBag}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => onToggleWishlist(product.id)}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg border border-slate-700 bg-[#10182A] text-sm font-medium text-slate-200 hover:border-slate-500 transition-colors"
            >
              <Heart
                className={`w-4 h-4 ${isWishlisted ? 'fill-[#14B8A6] text-[#14B8A6]' : ''}`}
                aria-hidden="true"
              />
              <span>{isWishlisted ? t.removeFromWishlist : t.addToWishlist}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="pt-10 border-t border-slate-800 grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-6">
          <h2 className="font-display text-2xl font-bold text-[#F8FAFC]">
            {t.customerReviews} ({productReviews.length})
          </h2>
          {productReviews.length === 0 ? (
            <p className="text-sm text-[#94A3B8]">
              {lang === 'ar'
                ? 'لا توجد تقييمات لهذا المنتج بعد.'
                : 'No reviews yet for this instrument.'}
            </p>
          ) : (
            <div className="space-y-4">
              {productReviews.map((review) => (
                <div
                  key={review.id}
                  className="bg-[#141C2F] border border-slate-800 rounded-xl p-5 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-[#F8FAFC]">
                      {review.authorName}
                    </span>
                    <span className="text-xs text-[#94A3B8] font-mono-num">
                      {review.createdAt.slice(0, 10)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-amber-400">
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <Star key={idx} className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                    ))}
                  </div>
                  <p className="text-sm text-slate-300">
                    {lang === 'ar' ? review.commentAr : review.commentEn}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <form
          onSubmit={handleReviewSubmit}
          className="lg:col-span-5 bg-[#141C2F] border border-slate-800 rounded-xl p-6 space-y-4 self-start"
        >
          <h3 className="font-display text-lg font-bold text-[#F8FAFC]">{t.writeReview}</h3>
          {!currentUser && (
            <div>
              <label htmlFor="review-author" className="block text-xs font-semibold text-slate-300 mb-1">
                {t.yourName}
              </label>
              <input
                id="review-author"
                type="text"
                required
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-[#10182A] border border-slate-700 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#3B82F6]"
              />
            </div>
          )}
          <div>
            <label htmlFor="review-rating" className="block text-xs font-semibold text-slate-300 mb-1">
              {t.ratingLabel}
            </label>
            <select
              id="review-rating"
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="w-full px-3 py-2.5 rounded-lg bg-[#10182A] border border-slate-700 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#3B82F6]"
            >
              <option value={5}>5 / 5</option>
              <option value={4}>4 / 5</option>
              <option value={3}>3 / 5</option>
              <option value={2}>2 / 5</option>
              <option value={1}>1 / 5</option>
            </select>
          </div>
          <div>
            <label htmlFor="review-comment" className="block text-xs font-semibold text-slate-300 mb-1">
              {t.reviewComment}
            </label>
            <textarea
              id="review-comment"
              rows={3}
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg bg-[#10182A] border border-slate-700 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#3B82F6]"
            />
          </div>
          {reviewError && <p className="text-xs text-red-400">{reviewError}</p>}
          <button
            type="submit"
            disabled={submittingReview}
            className="w-full py-2.5 px-4 rounded-lg bg-[#3B82F6] hover:bg-blue-500 text-white text-sm font-semibold btn-glow disabled:opacity-50"
          >
            {t.submitReview}
          </button>
        </form>
      </section>
    </div>
  );
}
