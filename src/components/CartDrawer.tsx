import React from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { FREE_SHIPPING_THRESHOLD } from '../services/storeEngine';
import { ProductArtwork } from './ProductArtwork';

export const CartDrawer: React.FC = () => {
  const {
    isCartDrawerOpen,
    setCartDrawerOpen,
    cartSummary,
    updateCartQty,
    removeFromCart,
    navigate,
    formatPrice,
    t,
  } = useStore();

  if (!isCartDrawerOpen) return null;

  const progress = Math.min(
    100,
    Math.round(((FREE_SHIPPING_THRESHOLD - cartSummary.remainingForFreeShipping) / FREE_SHIPPING_THRESHOLD) * 100)
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping Bag">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-[2px]"
        onClick={() => setCartDrawerOpen(false)}
      />

      {/* Drawer Panel */}
      <aside className="relative w-full max-w-[420px] h-full bg-[#0e0e0e] border-l border-white/[0.08] flex flex-col animate-drawer-in">
        <div className="px-6 py-5 border-b border-white/[0.07] flex items-center justify-between">
          <div>
            <h2 className="font-display text-[24px] font-semibold text-[#f5f2ea] leading-none">
              Shopping Bag
            </h2>
            <p className="text-[12px] text-[#9e998e] mt-1 tabular-nums">
              {cartSummary.itemCount} {cartSummary.itemCount === 1 ? 'item' : 'items'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCartDrawerOpen(false)}
            aria-label="Close shopping bag"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#9e998e] hover:text-[#f5f2ea] hover:bg-white/[0.06] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Progress */}
        {cartSummary.detailedItems.length > 0 && (
          <div className="px-6 py-3.5 bg-[#141414] border-b border-white/[0.06]">
            <p className="text-[12px] text-[#cfc9bc]">
              {cartSummary.remainingForFreeShipping > 0 ? (
                <>
                  Add{' '}
                  <span className="text-[#d4af37] font-semibold font-mono tabular-nums">
                    {formatPrice(cartSummary.remainingForFreeShipping)}
                  </span>{' '}
                  more for complimentary express shipping.
                </>
              ) : (
                <span className="text-[#d4af37]">Complimentary express shipping unlocked.</span>
              )}
            </p>
            <div className="mt-2 h-[2px] w-full bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full gold-gradient-bg transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {cartSummary.detailedItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-14 h-14 rounded-full bg-[#141414] border border-white/10 flex items-center justify-center mb-4">
                <ShoppingBag className="w-6 h-6 text-[#d4af37]" strokeWidth={1.5} />
              </div>
              <p className="font-display text-[22px] text-[#f5f2ea]">Your bag is empty</p>
              <p className="text-[13px] text-[#9e998e] mt-1.5 max-w-[260px]">
                Explore curated watches, electronics, fashion, and home objects across LUXORA.
              </p>
              <button
                type="button"
                onClick={() => navigate({ page: 'shop' })}
                className="mt-6 px-6 py-2.5 rounded-[4px] gold-gradient-bg text-[#090909] text-[12px] font-semibold tracking-[0.08em] cursor-pointer"
              >
                Explore Catalog
              </button>
            </div>
          ) : (
            cartSummary.detailedItems.map((entry) => (
              <div
                key={`${entry.productId}-${entry.variant}`}
                className="flex gap-4 pb-4 border-b border-white/[0.06]"
              >
                <button
                  type="button"
                  onClick={() => navigate({ page: 'product', id: entry.productId })}
                  className="w-20 h-20 rounded-[5px] overflow-hidden shrink-0 cursor-pointer"
                >
                  <ProductArtwork
                    image={entry.product.image}
                    artworkKey={entry.product.artworkKey}
                    alt={entry.product.name}
                  />
                </button>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => navigate({ page: 'product', id: entry.productId })}
                      className="text-left cursor-pointer"
                    >
                      <p className="text-[14px] font-medium text-[#f5f2ea] truncate hover:text-[#d4af37]">
                        {entry.product.name}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFromCart(entry.productId, entry.variant)}
                      aria-label={`Remove ${entry.product.name}`}
                      className="text-[#78746c] hover:text-rose-400 transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-[12px] text-[#9e998e] mt-0.5">{entry.variant}</p>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center border border-white/10 rounded-[4px] bg-[#141414]">
                      <button
                        type="button"
                        onClick={() => updateCartQty(entry.productId, entry.variant, entry.quantity - 1)}
                        aria-label="Decrease quantity"
                        className="w-7 h-7 flex items-center justify-center text-[#c9c4b8] hover:text-[#d4af37] cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-7 text-center text-[12px] font-medium text-[#f5f2ea] tabular-nums">
                        {entry.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(entry.productId, entry.variant, entry.quantity + 1)}
                        aria-label="Increase quantity"
                        className="w-7 h-7 flex items-center justify-center text-[#c9c4b8] hover:text-[#d4af37] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="text-[14px] font-mono font-semibold text-[#f5f2ea] tabular-nums">
                      {formatPrice(entry.lineTotal)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Drawer Footer */}
        {cartSummary.detailedItems.length > 0 && (
          <div className="p-6 bg-[#141414] border-t border-white/[0.07] space-y-3">
            <div className="flex items-center justify-between text-[13px] text-[#a39e93]">
              <span>Subtotal</span>
              <span className="font-mono tabular-nums text-[#f5f2ea]">{formatPrice(cartSummary.subtotal)}</span>
            </div>
            {cartSummary.promoDiscount > 0 && (
              <div className="flex items-center justify-between text-[13px] text-emerald-400">
                <span>Promo ({cartSummary.appliedPromo?.code})</span>
                <span className="font-mono tabular-nums">−{formatPrice(cartSummary.promoDiscount)}</span>
              </div>
            )}
            <div className="flex items-center justify-between text-[13px] text-[#a39e93]">
              <span>Shipping</span>
              <span className="font-mono tabular-nums text-[#f5f2ea]">
                {cartSummary.shippingFee === 0 ? t.common.free : formatPrice(cartSummary.shippingFee)}
              </span>
            </div>
            <div className="pt-3 border-t border-white/[0.08] flex items-center justify-between">
              <span className="text-[14px] font-medium text-[#f5f2ea]">Estimated Total</span>
              <span className="font-mono text-[18px] font-semibold text-[#d4af37] tabular-nums">
                {formatPrice(cartSummary.total)}
              </span>
            </div>

            <div className="pt-2 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => navigate({ page: 'cart' })}
                className="py-3 rounded-[4px] border border-white/15 text-[#f5f2ea] text-[12px] font-semibold tracking-[0.06em] hover:border-[#d4af37]/60 transition-colors cursor-pointer"
              >
                View Bag
              </button>
              <button
                type="button"
                onClick={() => navigate({ page: 'checkout' })}
                className="py-3 rounded-[4px] gold-gradient-bg text-[#090909] text-[12px] font-semibold tracking-[0.06em] hover:brightness-105 transition cursor-pointer"
              >
                Checkout
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
