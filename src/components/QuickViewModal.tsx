import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, Heart, Minus, Plus, ShoppingBag, Star, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { calculateDiscountPercent } from '../services/storeEngine';
import { ProductArtwork } from './ProductArtwork';

export const QuickViewModal: React.FC = () => {
  const {
    state,
    quickViewProductId,
    setQuickViewProductId,
    addToCart,
    toggleFavorite,
    navigate,
    formatPrice,
    t,
  } = useStore();

  const product = state.products.find((p) => p.id === quickViewProductId) || null;
  const [selectedVariant, setSelectedVariant] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState<string | null>(null);

  useEffect(() => {
    if (product) {
      setSelectedVariant(product.variants[0] || 'Standard');
      setQuantity(1);
      setActiveImage(product.image || product.gallery?.[0] || null);
    }
  }, [product]);

  if (!product) return null;

  const isFav = state.favorites.includes(product.id);
  const discount = calculateDiscountPercent(product.price, product.oldPrice);
  const gallery = Array.from(
    new Set([product.image, ...(product.gallery || [])].filter((u): u is string => Boolean(u)))
  );
  const category = state.categories.find((c) => c.slug === product.categorySlug);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-up"
      onClick={() => setQuickViewProductId(null)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={product.name}
        className="relative w-full max-w-4xl bg-[#101010] border border-[#d4af37]/25 overflow-hidden grid md:grid-cols-2 shadow-[0_30px_90px_rgba(0,0,0,0.85)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => setQuickViewProductId(null)}
          aria-label={t.common.close}
          className="absolute top-4 right-4 z-20 h-9 w-9 flex items-center justify-center bg-black/70 border border-white/15 text-[#f5f2ea] hover:border-[#d4af37] hover:text-[#d4af37] transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Visual Pane */}
        <div className="bg-[#090909] relative flex flex-col">
          <div className="aspect-square w-full relative overflow-hidden">
            <ProductArtwork
              image={activeImage || undefined}
              artworkKey={product.artworkKey}
              alt={product.name}
            />
            <div className="absolute top-4 left-4 flex flex-col gap-1.5">
              {discount > 0 && (
                <span className="bg-[#d4af37] text-[#090909] text-[10px] font-semibold uppercase tracking-[0.18em] px-2.5 py-1">
                  -{discount}%
                </span>
              )}
              {product.isNew && (
                <span className="bg-black/80 border border-white/15 text-[#f5f2ea] text-[10px] uppercase tracking-[0.18em] px-2.5 py-1">
                  {t.common.newTag}
                </span>
              )}
            </div>
          </div>

          {gallery.length > 1 && (
            <div className="flex gap-2 p-3 border-t border-white/10 overflow-x-auto">
              {gallery.map((src) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setActiveImage(src)}
                  className={`h-14 w-14 shrink-0 overflow-hidden border transition-colors cursor-pointer ${
                    activeImage === src ? 'border-[#d4af37]' : 'border-white/10 hover:border-white/30'
                  }`}
                >
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details Pane */}
        <div className="p-7 md:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3 pr-8">
              <span className="text-[11px] uppercase tracking-[0.2em] text-[#d4af37]">
                {product.brand} {category ? `· ${category.name}` : ''}
              </span>
              <span className="flex items-center gap-1 text-xs text-[#f5f2ea]">
                <Star className="h-3.5 w-3.5 fill-[#d4af37] text-[#d4af37]" />
                {product.rating.toFixed(1)}
                <span className="text-[#8f897d]">({product.reviewCount})</span>
              </span>
            </div>

            <h2 className="font-display text-3xl text-[#f5f2ea] leading-tight">
              {product.name}
            </h2>

            <div className="flex items-baseline gap-3">
              <span className="font-mono text-xl text-[#f3d98b] tabular-nums">
                {formatPrice(product.price)}
              </span>
              {product.oldPrice && product.oldPrice > product.price && (
                <span className="font-mono text-sm text-[#7f7a70] line-through tabular-nums">
                  {formatPrice(product.oldPrice)}
                </span>
              )}
            </div>

            <p className="text-sm text-[#b4aea2] leading-relaxed line-clamp-3">
              {product.description}
            </p>

            {/* Stock Indicator */}
            <div className="flex items-center gap-2 text-xs">
              {product.stock <= 0 ? (
                <span className="text-rose-400">{t.common.outOfStock}</span>
              ) : product.stock <= 5 ? (
                <span className="text-amber-300">
                  {t.common.limitedStock} ({product.stock})
                </span>
              ) : (
                <span className="flex items-center gap-1.5 text-emerald-400">
                  <Check className="h-3.5 w-3.5" />
                  {t.common.inStock} ({product.stock})
                </span>
              )}
            </div>

            {/* Variants */}
            {product.variants.length > 0 && (
              <div className="space-y-2 pt-1">
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#9e998e]">Edition</p>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((variant) => (
                    <button
                      key={variant}
                      type="button"
                      onClick={() => setSelectedVariant(variant)}
                      className={`px-3.5 py-2 text-xs border transition-colors cursor-pointer ${
                        selectedVariant === variant
                          ? 'border-[#d4af37] text-[#f3d98b] bg-[#d4af37]/10'
                          : 'border-white/15 text-[#c8c2b7] hover:border-white/35'
                      }`}
                    >
                      {variant}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            {product.stock > 0 && (
              <div className="flex items-center gap-4 pt-1">
                <span className="text-[11px] uppercase tracking-[0.18em] text-[#9e998e]">Qty</span>
                <div className="flex items-center border border-white/15">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="h-9 w-9 flex items-center justify-center text-[#c8c2b7] hover:text-[#d4af37] cursor-pointer"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-10 text-center font-mono text-sm tabular-nums">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                    className="h-9 w-9 flex items-center justify-center text-[#c8c2b7] hover:text-[#d4af37] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="space-y-3 pt-4 border-t border-white/10">
            <div className="flex gap-2.5">
              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() => {
                  addToCart(product.id, selectedVariant, quantity, true);
                  setQuickViewProductId(null);
                }}
                className="flex-1 flex items-center justify-center gap-2 py-3.5 bg-[#d4af37] text-[#090909] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#f3d98b] transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <ShoppingBag className="h-4 w-4" />
                {product.stock <= 0 ? t.common.outOfStock : t.common.addToBag}
              </button>
              <button
                type="button"
                onClick={() => toggleFavorite(product.id)}
                aria-label={isFav ? 'Remove favorite' : 'Save favorite'}
                className={`h-12 w-12 flex items-center justify-center border transition-colors cursor-pointer ${
                  isFav
                    ? 'border-[#d4af37] text-[#d4af37] bg-[#d4af37]/10'
                    : 'border-white/15 text-[#c8c2b7] hover:border-[#d4af37] hover:text-[#d4af37]'
                }`}
              >
                <Heart className={`h-4 w-4 ${isFav ? 'fill-[#d4af37]' : ''}`} />
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                setQuickViewProductId(null);
                navigate({ page: 'product', id: product.id });
              }}
              className="w-full py-2.5 text-xs uppercase tracking-[0.2em] text-[#b4aea2] hover:text-[#f3d98b] flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              View Full Specifications
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
