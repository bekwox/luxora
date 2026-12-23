import React from 'react';
import { Eye, Heart, ShoppingBag, Star } from 'lucide-react';
import { Product } from '../types/store';
import { useStore } from '../context/StoreContext';
import { calculateDiscountPercent } from '../services/storeEngine';
import { ProductArtwork } from './ProductArtwork';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const {
    state,
    navigate,
    addToCart,
    toggleFavorite,
    setQuickViewProductId,
    formatPrice,
    t,
  } = useStore();

  const isFav = state.favorites.includes(product.id);
  const discount = calculateDiscountPercent(product.price, product.oldPrice);
  const category = state.categories.find((c) => c.slug === product.categorySlug);
  const isOutOfStock = product.stock <= 0;

  let subtleTag: string | null = null;
  if (isOutOfStock) subtleTag = t.common.outOfStock;
  else if (discount > 0) subtleTag = `−${discount}%`;
  else if (product.isNew) subtleTag = t.common.newTag;

  return (
    <article className="group surface-card surface-card-hover flex flex-col h-full overflow-hidden rounded-[6px]">
      <div className="relative aspect-square w-full overflow-hidden bg-[#121212]">
        <button
          type="button"
          onClick={() => navigate({ page: 'product', id: product.id })}
          className="block w-full h-full cursor-pointer text-left"
          aria-label={`View ${product.name}`}
        >
          <ProductArtwork
            image={product.image}
            artworkKey={product.artworkKey}
            alt={product.name}
          />
        </button>

        {subtleTag && (
          <span
            className={`pointer-events-none absolute top-3.5 left-3.5 text-[11px] font-medium tracking-[0.06em] px-2 py-0.5 rounded-[2px] ${
              isOutOfStock
                ? 'bg-[#090909]/85 text-[#a39e93] border border-white/10'
                : 'bg-[#090909]/80 text-[#d4af37] border border-[#d4af37]/35'
            }`}
          >
            {subtleTag}
          </span>
        )}

        <div className="absolute top-3 right-3 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => toggleFavorite(product.id)}
            aria-label={isFav ? `Remove ${product.name} from favorites` : `Save ${product.name} to favorites`}
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer border ${
              isFav
                ? 'bg-[#d4af37] border-[#d4af37] text-[#090909]'
                : 'bg-[#090909]/70 border-white/15 text-[#f5f2ea] hover:border-[#d4af37]/60 hover:text-[#d4af37]'
            }`}
          >
            <Heart className="w-4 h-4" fill={isFav ? 'currentColor' : 'none'} strokeWidth={1.7} />
          </button>

          <button
            type="button"
            onClick={() => setQuickViewProductId(product.id)}
            aria-label={`${t.common.quickView}: ${product.name}`}
            className="w-9 h-9 rounded-full flex items-center justify-center bg-[#090909]/70 border border-white/15 text-[#f5f2ea] hover:border-[#d4af37]/60 hover:text-[#d4af37] opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-all cursor-pointer"
          >
            <Eye className="w-4 h-4" strokeWidth={1.7} />
          </button>
        </div>

        {!isOutOfStock && (
          <button
            type="button"
            onClick={() => addToCart(product.id, product.variants[0], 1, true)}
            className="hidden sm:flex absolute inset-x-3 bottom-3 items-center justify-center gap-2 py-2.5 px-4 rounded-[4px] bg-[#090909]/92 border border-[#d4af37]/50 text-[#f5f2ea] text-[12px] font-medium tracking-[0.08em] hover:bg-[#d4af37] hover:text-[#090909] opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 focus-visible:opacity-100 focus-visible:translate-y-0 transition-all duration-200 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.8} />
            {t.common.addToBag}
          </button>
        )}
      </div>

      <div className="flex flex-col flex-1 p-4 sm:p-5 gap-2">
        <div className="flex items-center justify-between gap-2 text-[12px] text-[#9e998e]">
          <span className="truncate">{category?.name || product.brand}</span>
          <span className="inline-flex items-center gap-1 shrink-0 tabular-nums text-[#cfc9bc]">
            <Star className="w-3 h-3 text-[#d4af37]" fill="#d4af37" strokeWidth={1.5} />
            {product.rating.toFixed(1)}
          </span>
        </div>

        <button
          type="button"
          onClick={() => navigate({ page: 'product', id: product.id })}
          className="text-left cursor-pointer"
        >
          <h3 className="text-[15px] sm:text-[16px] font-semibold text-[#f5f2ea] leading-snug line-clamp-1 group-hover:text-[#e8cc73] transition-colors">
            {product.name}
          </h3>
        </button>

        <p className="text-[13px] text-[#9e998e] leading-relaxed line-clamp-1">{product.brand}</p>

        <div className="mt-auto pt-3 border-t border-white/[0.06] flex items-center justify-between gap-2">
          <div className="min-w-0 flex flex-col">
            <span className="font-mono text-[14px] sm:text-[15px] font-semibold text-[#f5f2ea] tabular-nums truncate">
              {formatPrice(product.price)}
            </span>
            {product.oldPrice && product.oldPrice > product.price && (
              <span className="font-mono text-[11px] text-[#78746c] line-through tabular-nums truncate">
                {formatPrice(product.oldPrice)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={isOutOfStock}
            onClick={() => addToCart(product.id, product.variants[0], 1, false)}
            aria-label={`Add ${product.name} to bag`}
            className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#d4af37] hover:text-[#f3dc8a] disabled:text-[#66625a] disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.7} />
            <span>{isOutOfStock ? t.common.outOfStock : t.common.addToBag.split(' ')[0]}</span>
          </button>
        </div>
      </div>
    </article>
  );
};
