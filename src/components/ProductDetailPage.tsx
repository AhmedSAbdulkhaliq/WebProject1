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
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-[#0A192F]"
      >
        <ArrowLeft className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
        <span>{t.backToShop}</span>
      </button>

      {/* Contiguous Purchase Module */}
      <div className="grid lg:grid-cols-12 gap-10 items-start">
        {/* Gallery Left */}
        <div className="lg:col-span-7 space-y-4">
          <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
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
                    selectedImage === img ? 'border-blue-600' : 'border-slate-200 opacity-75 hover:opacity-100'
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
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6 lg:sticky lg:top-24">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>
                {catName} · {product.sku}
              </span>
              <span className="inline-flex items-center gap-1 font-mono-num text-slate-700">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                {product.ratingAvg.toFixed(1)} ({product.reviewCount})
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0A192F]">{title}</h1>
          </div>

          <div className="flex items-baseline gap-3 font-mono-num">
            <span className="text-2xl font-bold text-[#0A192F]">${product.price.toFixed(2)}</span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-sm text-slate-400 line-through">
                ${product.compareAtPrice.toFixed(2)}
              </span>
            )}
            <span
              className={`ms-auto text-xs font-sans font-semibold ${
                outOfStock
                  ? 'text-red-600'
                  : product.stock <= 5
                    ? 'text-amber-700'
                    : 'text-emerald-700'
              }`}
            >
              {outOfStock
                ? t.outOfStock
                : `${t.inStock} (${product.stock})`}
            </span>
          </div>

          <p className="text-sm text-slate-700 leading-relaxed">{description}</p>

          {/* Specs */}
          <div className="pt-4 border-t border-slate-100 space-y-2">
            <h2 className="text-xs font-semibold text-slate-900 uppercase tracking-wider">
              {t.specifications}
            </h2>
            <ul className="space-y-1.5 text-sm text-slate-600">
              {specs.map((spec, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{spec}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Quantity & Actions */}
          <div className="pt-4 border-t border-slate-100 space-y-4">
            <div className="flex items-center gap-4">
              <div className="inline-flex items-center border border-slate-300 rounded-lg bg-slate-50">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-11 h-11 flex items-center justify-center text-slate-700 hover:bg-slate-200 rounded-s-lg"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-mono-num font-semibold">
                  {quantity}
                </span>
                <button
                  type="button"
                  disabled={quantity >= product.stock}
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  aria-label="Increase quantity"
                  className="w-11 h-11 flex items-center justify-center text-slate-700 hover:bg-slate-200 rounded-e-lg disabled:opacity-40"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock}
                onClick={handleAdd}
                className={`flex-1 inline-flex items-center justify-center gap-2 py-3 px-5 min-h-[44px] rounded-lg text-sm font-semibold transition-colors ${
                  outOfStock
                    ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                    : addedFeedback
                      ? 'bg-emerald-600 text-white'
                      : 'bg-[#0A192F] text-white hover:bg-blue-600'
                }`}
              >
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                <span>{addedFeedback ? t.addedToBag : t.addToBag}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => onToggleWishlist(product.id)}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <Heart
                className={`w-4 h-4 ${isWishlisted ? 'fill-emerald-600 text-emerald-600' : ''}`}
                aria-hidden="true"
              />
              <span>{isWishlisted ? t.removeFromWishlist : t.addToWishlist}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="pt-10 border-t border-slate-200 grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-6">
          <h2 className="font-display text-2xl font-bold text-[#0A192F]">
            {t.customerReviews} ({productReviews.length})
          </h2>
          {productReviews.length === 0 ? (
            <p className="text-sm text-slate-500">
              {lang === 'ar'
                ? 'لا توجد تقييمات لهذا المنتج بعد.'
                : 'No reviews yet for this instrument.'}
            </p>
          ) : (
            <div className="space-y-4">
              {productReviews.map((review) => (
                <div
                  key={review.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-slate-900">
                      {review.authorName}
                    </span>
                    <span className="text-xs text-slate-500 font-mono-num">
                      {review.createdAt.slice(0, 10)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-amber-500">
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <Star key={idx} className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                    ))}
                  </div>
                  <p className="text-sm text-slate-700">
                    {lang === 'ar' ? review.commentAr : review.commentEn}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <form
          onSubmit={handleReviewSubmit}
          className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4 self-start"
        >
          <h3 className="font-display text-lg font-bold text-[#0A192F]">{t.writeReview}</h3>
          {!currentUser && (
            <div>
              <label htmlFor="review-author" className="block text-xs font-semibold text-slate-700 mb-1">
                {t.yourName}
              </label>
              <input
                id="review-author"
                type="text"
                required
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>
          )}
          <div>
            <label htmlFor="review-rating" className="block text-xs font-semibold text-slate-700 mb-1">
              {t.ratingLabel}
            </label>
            <select
              id="review-rating"
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm"
            >
              <option value={5}>5 / 5</option>
              <option value={4}>4 / 5</option>
              <option value={3}>3 / 5</option>
              <option value={2}>2 / 5</option>
              <option value={1}>1 / 5</option>
            </select>
          </div>
          <div>
            <label htmlFor="review-comment" className="block text-xs font-semibold text-slate-700 mb-1">
              {t.reviewComment}
            </label>
            <textarea
              id="review-comment"
              rows={3}
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          {reviewError && <p className="text-xs text-red-600">{reviewError}</p>}
          <button
            type="submit"
            disabled={submittingReview}
            className="w-full py-2.5 px-4 rounded-lg bg-[#0A192F] hover:bg-blue-600 text-white text-sm font-semibold transition-colors disabled:opacity-50"
          >
            {t.submitReview}
          </button>
        </form>
      </section>
    </div>
  );
}
