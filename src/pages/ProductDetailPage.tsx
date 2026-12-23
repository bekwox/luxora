import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronRight,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { calculateDiscountPercent, FREE_SHIPPING_THRESHOLD } from '../services/storeEngine';
import { ProductArtwork } from '../components/ProductArtwork';
import { ProductCard } from '../components/ProductCard';

interface ProductDetailPageProps {
  productId: string;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({ productId }) => {
  const {
    state,
    currentUser,
    navigate,
    addToCart,
    toggleFavorite,
    markRecentlyViewed,
    submitReview,
    formatPrice,
  } = useStore();

  const product = state.products.find((p) => p.id === productId);
  const [selectedVariant, setSelectedVariant] = useState(product?.variants[0] || '');
  const [activeImage, setActiveImage] = useState<string | undefined>(product?.image || product?.gallery?.[0]);
  const [qty, setQty] = useState(1);

  // Review form state
  const [authorName, setAuthorName] = useState(currentUser?.fullName || '');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewError, setReviewError] = useState<string | null>(null);

  useEffect(() => {
    if (product) {
      setSelectedVariant(product.variants[0] || 'Standard');
      setActiveImage(product.image || product.gallery?.[0]);
      setQty(1);
      markRecentlyViewed(product.id);
    }
  }, [product?.id, markRecentlyViewed]);

  useEffect(() => {
    if (currentUser?.fullName && !authorName) {
      setAuthorName(currentUser.fullName);
    }
  }, [currentUser?.fullName, authorName]);

  const category = useMemo(
    () => state.categories.find((c) => c.slug === product?.categorySlug),
    [state.categories, product?.categorySlug]
  );

  const productReviews = useMemo(
    () =>
      state.reviews
        .filter((r) => r.productId === productId)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [state.reviews, productId]
  );

  const related = useMemo(() => {
    if (!product) return [];
    const sameCat = state.products.filter(
      (p) => p.categorySlug === product.categorySlug && p.id !== product.id
    );
    const others = state.products.filter(
      (p) => p.categorySlug !== product.categorySlug && p.id !== product.id
    );
    return [...sameCat, ...others].slice(0, 4);
  }, [state.products, product]);

  if (!product) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-6 text-center">
        <h1 className="font-display text-[36px] text-[#f5f2ea]">Product Not Found</h1>
        <p className="text-[14px] text-[#9e998e] mt-2">
          This piece may have been archived or removed from the catalog.
        </p>
        <button
          type="button"
          onClick={() => navigate({ page: 'shop' })}
          className="mt-6 px-6 py-3 rounded-[4px] gold-gradient-bg text-[#090909] text-[12px] font-semibold tracking-[0.1em] uppercase cursor-pointer"
        >
          Return to Catalog
        </button>
      </div>
    );
  }

  const isFav = state.favorites.includes(product.id);
  const discount = calculateDiscountPercent(product.price, product.oldPrice);
  const isOutOfStock = product.stock <= 0;

  const handleBuyNow = () => {
    addToCart(product.id, selectedVariant, qty, false);
    navigate({ page: 'checkout' });
  };

  const handleReviewSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const res = submitReview({
      productId: product.id,
      authorName,
      rating: reviewRating,
      title: reviewTitle,
      comment: reviewComment,
    });
    if (!res.ok) {
      setReviewError(res.error || 'Could not submit review.');
      return;
    }
    setReviewError(null);
    setReviewTitle('');
    setReviewComment('');
    setReviewRating(5);
  };

  return (
    <div className="bg-[#090909] py-10 sm:py-14">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Breadcrumb */}
        <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#8d887e] mb-8">
          <button type="button" onClick={() => navigate({ page: 'home' })} className="hover:text-[#d4af37] cursor-pointer">
            Home
          </button>
          <ChevronRight className="w-3.5 h-3.5" />
          <button
            type="button"
            onClick={() => navigate({ page: 'category', slug: product.categorySlug })}
            className="hover:text-[#d4af37] cursor-pointer"
          >
            {category?.name || 'Catalog'}
          </button>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#d4af37]">{product.name}</span>
        </div>

        {/* Sticky Split Product Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Studio Gallery */}
          <div className="lg:col-span-6 lg:sticky lg:top-[108px] space-y-3">
            <div className="aspect-square w-full rounded-[8px] overflow-hidden bg-[#141414] border border-white/[0.08]">
              <ProductArtwork
                image={activeImage}
                artworkKey={product.artworkKey}
                alt={product.name}
              />
            </div>
            {(() => {
              const gallery = Array.from(
                new Set([product.image, ...(product.gallery || [])].filter((u): u is string => Boolean(u)))
              );
              if (gallery.length <= 1) return null;
              return (
                <div className="flex gap-2.5 overflow-x-auto pb-1">
                  {gallery.map((src) => (
                    <button
                      key={src}
                      type="button"
                      onClick={() => setActiveImage(src)}
                      className={`h-18 w-18 shrink-0 rounded-[4px] overflow-hidden border transition-colors cursor-pointer ${
                        activeImage === src ? 'border-[#d4af37]' : 'border-white/10 hover:border-white/30'
                      }`}
                    >
                      <img src={src} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              );
            })()}
          </div>

          {/* Right Contiguous Purchase Module */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <p className="text-[12px] text-[#d4af37] tracking-[0.14em] uppercase">
                {product.brand} · {category?.name || 'Edition'} · {product.sku}
              </p>
              <h1 className="font-display text-[36px] sm:text-[46px] font-semibold text-[#f5f2ea] leading-[1.08] mt-2">
                {product.name}
              </h1>

              <div className="flex items-center gap-3 mt-3 text-[13px] text-[#c9c4b8]">
                <span className="inline-flex items-center gap-1 tabular-nums">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      className="w-3.5 h-3.5 text-[#d4af37]"
                      fill={n <= Math.round(product.rating) ? '#d4af37' : 'none'}
                    />
                  ))}
                  <span className="ml-1 font-medium text-[#f5f2ea]">{product.rating.toFixed(1)}</span>
                </span>
                <span aria-hidden="true" className="text-[#66625a]">·</span>
                <span>
                  {productReviews.length} {productReviews.length === 1 ? 'review' : 'reviews'}
                </span>
              </div>
            </div>

            {/* Pricing */}
            <div className="flex flex-wrap items-baseline gap-3 pb-6 border-b border-white/[0.08] tabular-nums">
              <span className="font-mono text-[28px] sm:text-[32px] font-semibold text-[#f3d98b]">
                {formatPrice(product.price)}
              </span>
              {product.oldPrice && product.oldPrice > product.price && (
                <>
                  <span className="font-mono text-[17px] text-[#78746c] line-through">
                    {formatPrice(product.oldPrice)}
                  </span>
                  <span className="text-[13px] font-medium text-[#d4af37]">
                    Save {discount}%
                  </span>
                </>
              )}
            </div>

            <p className="text-[15px] text-[#c9c4b8] leading-relaxed">{product.description}</p>

            {/* Stock State */}
            <div className="text-[13px]">
              {isOutOfStock ? (
                <span className="text-rose-400 font-medium">Currently out of stock</span>
              ) : product.stock <= 5 ? (
                <span className="text-amber-300 font-medium tabular-nums">
                  Limited stock — only {product.stock} remaining
                </span>
              ) : (
                <span className="text-emerald-400 font-medium tabular-nums">
                  In stock ({product.stock} available) · Ready to dispatch
                </span>
              )}
            </div>

            {/* Variants */}
            {product.variants.length > 0 && (
              <div>
                <p className="text-[12px] uppercase tracking-[0.12em] text-[#9e998e] mb-2.5">
                  Selection: <span className="text-[#f5f2ea]">{selectedVariant}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((variant) => (
                    <button
                      key={variant}
                      type="button"
                      onClick={() => setSelectedVariant(variant)}
                      className={`px-4 py-2 rounded-[4px] text-[13px] transition-colors cursor-pointer border ${
                        selectedVariant === variant
                          ? 'border-[#d4af37] bg-[#d4af37]/12 text-[#d4af37]'
                          : 'border-white/12 bg-[#141414] text-[#c9c4b8] hover:border-white/30'
                      }`}
                    >
                      {variant}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity & Action Buttons */}
            <div className="pt-2 space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center h-12 rounded-[4px] bg-[#141414] border border-white/12">
                  <button
                    type="button"
                    disabled={isOutOfStock}
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-11 h-full flex items-center justify-center text-[#c9c4b8] hover:text-[#d4af37] disabled:opacity-40 cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center text-[14px] font-semibold text-[#f5f2ea] tabular-nums">
                    {qty}
                  </span>
                  <button
                    type="button"
                    disabled={isOutOfStock || qty >= product.stock}
                    onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                    aria-label="Increase quantity"
                    className="w-11 h-full flex items-center justify-center text-[#c9c4b8] hover:text-[#d4af37] disabled:opacity-40 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={isOutOfStock}
                  onClick={() => addToCart(product.id, selectedVariant, qty, true)}
                  className="flex-1 min-w-[180px] h-12 px-6 rounded-[4px] gold-gradient-bg text-[#090909] text-[12px] font-semibold tracking-[0.12em] uppercase inline-flex items-center justify-center gap-2 hover:brightness-105 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  {isOutOfStock ? 'Out of Stock' : 'Add to Bag'}
                </button>

                <button
                  type="button"
                  onClick={() => toggleFavorite(product.id)}
                  aria-label={isFav ? 'Remove from favorites' : 'Save to favorites'}
                  className={`w-12 h-12 rounded-[4px] flex items-center justify-center border transition-colors cursor-pointer ${
                    isFav
                      ? 'bg-[#d4af37]/15 border-[#d4af37] text-[#d4af37]'
                      : 'bg-[#141414] border-white/12 text-[#f5f2ea] hover:border-[#d4af37]/60'
                  }`}
                >
                  <Heart className="w-5 h-5" fill={isFav ? 'currentColor' : 'none'} />
                </button>
              </div>

              {!isOutOfStock && (
                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="w-full h-12 rounded-[4px] border border-[#d4af37]/50 text-[#f5f2ea] text-[12px] font-semibold tracking-[0.12em] uppercase hover:bg-[#d4af37]/10 transition-colors cursor-pointer"
                >
                  Buy Now · Cash on Delivery
                </button>
              )}
            </div>

            {/* Service Commitments */}
            <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-[13px] text-[#a39e93]">
              <div className="flex items-start gap-3">
                <Truck className="w-4 h-4 text-[#d4af37] shrink-0 mt-0.5" />
                <span>Complimentary express shipping on orders above {formatPrice(FREE_SHIPPING_THRESHOLD)}.</span>
              </div>
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-4 h-4 text-[#d4af37] shrink-0 mt-0.5" />
                <span>Pay securely upon inspection with Cash on Delivery.</span>
              </div>
            </div>

            {/* Specifications Table */}
            {product.specs.length > 0 && (
              <div className="pt-6 border-t border-white/[0.08]">
                <h2 className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#d4af37] mb-4">
                  Specifications
                </h2>
                <dl className="divide-y divide-white/[0.06]">
                  {product.specs.map((spec) => (
                    <div key={spec.label} className="py-3 flex justify-between gap-4 text-[13px]">
                      <dt className="text-[#8d887e]">{spec.label}</dt>
                      <dd className="text-[#f5f2ea] text-right font-medium">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
        </div>

        {/* Customer Reviews & Submission Form */}
        <section className="mt-20 pt-14 border-t border-white/[0.07]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-7 space-y-6">
              <div>
                <p className="text-[12px] text-[#d4af37] tracking-[0.16em] uppercase mb-1">
                  Client Perspectives
                </p>
                <h2 className="font-display text-[32px] font-semibold text-[#f5f2ea]">
                  Reviews ({productReviews.length})
                </h2>
              </div>

              {productReviews.length === 0 ? (
                <div className="p-8 rounded-[6px] bg-[#141414] border border-white/[0.07]">
                  <p className="text-[14px] text-[#9e998e]">
                    No reviews yet for this piece. Be the first to share your experience.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {productReviews.map((review) => (
                    <div
                      key={review.id}
                      className="p-6 rounded-[6px] bg-[#141414] border border-white/[0.07]"
                    >
                      <div className="flex items-center justify-between gap-4 mb-2.5">
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <Star
                              key={n}
                              className="w-3.5 h-3.5 text-[#d4af37]"
                              fill={n <= review.rating ? '#d4af37' : 'none'}
                            />
                          ))}
                        </div>
                        <span className="text-[12px] text-[#78746c] tabular-nums">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <h3 className="text-[15px] font-semibold text-[#f5f2ea]">{review.title}</h3>
                      <p className="text-[14px] text-[#a39e93] leading-relaxed mt-1.5">
                        {review.comment}
                      </p>
                      <p className="text-[12px] text-[#8d887e] mt-3">
                        {review.authorName}
                        {review.verifiedPurchase ? ' · Verified Purchase' : ''}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-5">
              <form
                onSubmit={handleReviewSubmit}
                className="p-6 sm:p-7 rounded-[6px] bg-[#141414] border border-white/[0.08] space-y-4"
              >
                <h3 className="font-display text-[26px] font-semibold text-[#f5f2ea]">
                  Write a Review
                </h3>

                <div>
                  <label className="block text-[12px] text-[#9e998e] mb-1.5">Your Rating</label>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setReviewRating(n)}
                        aria-label={`Rate ${n} stars`}
                        className="p-1 cursor-pointer"
                      >
                        <Star
                          className="w-5 h-5 text-[#d4af37]"
                          fill={n <= reviewRating ? '#d4af37' : 'none'}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[12px] text-[#9e998e] mb-1.5">Full Name</label>
                  <input
                    type="text"
                    required
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="e.g., Sophia Laurent"
                    className="w-full h-11 px-3.5 rounded-[4px] bg-[#0e0e0e] border border-white/10 focus:border-[#d4af37]/60 text-[13px] text-[#f5f2ea] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[12px] text-[#9e998e] mb-1.5">Headline</label>
                  <input
                    type="text"
                    required
                    value={reviewTitle}
                    onChange={(e) => setReviewTitle(e.target.value)}
                    placeholder="Summarize your impression"
                    className="w-full h-11 px-3.5 rounded-[4px] bg-[#0e0e0e] border border-white/10 focus:border-[#d4af37]/60 text-[13px] text-[#f5f2ea] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[12px] text-[#9e998e] mb-1.5">Review</label>
                  <textarea
                    required
                    rows={4}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Share thoughts on craftsmanship, fit, or performance..."
                    className="w-full p-3.5 rounded-[4px] bg-[#0e0e0e] border border-white/10 focus:border-[#d4af37]/60 text-[13px] text-[#f5f2ea] outline-none resize-none"
                  />
                </div>

                {reviewError && <p className="text-[12px] text-rose-400">{reviewError}</p>}

                <button
                  type="submit"
                  className="w-full h-11 rounded-[4px] gold-gradient-bg text-[#090909] text-[12px] font-semibold tracking-[0.1em] uppercase hover:brightness-105 cursor-pointer"
                >
                  Submit Review
                </button>
              </form>
            </div>
          </div>
        </section>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-20 pt-14 border-t border-white/[0.07]">
            <h2 className="font-display text-[32px] font-semibold text-[#f5f2ea] mb-8">
              You May Also Consider
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
