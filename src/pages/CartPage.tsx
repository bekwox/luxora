import React, { useState } from 'react';
import { ArrowRight, Heart, Minus, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { FREE_SHIPPING_THRESHOLD } from '../services/storeEngine';
import { ProductArtwork } from '../components/ProductArtwork';

export const CartPage: React.FC = () => {
  const {
    state,
    cartSummary,
    updateCartQty,
    removeFromCart,
    toggleFavorite,
    applyPromoCode,
    removePromoCode,
    navigate,
    formatPrice,
    t,
  } = useStore();

  const [promoInput, setPromoInput] = useState(state.appliedPromoCode || '');
  const [promoFeedback, setPromoFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  const handleApplyPromo = (event: React.FormEvent) => {
    event.preventDefault();
    const res = applyPromoCode(promoInput);
    setPromoFeedback(res);
  };

  if (cartSummary.detailedItems.length === 0) {
    return (
      <div className="bg-[#090909] min-h-[70vh] flex flex-col items-center justify-center px-6 py-20 text-center">
        <div className="w-16 h-16 rounded-full bg-[#141414] border border-white/10 flex items-center justify-center mb-5">
          <ShoppingBag className="w-7 h-7 text-[#d4af37]" strokeWidth={1.5} />
        </div>
        <h1 className="font-display text-[38px] font-semibold text-[#f5f2ea]">Your Bag Is Empty</h1>
        <p className="text-[14px] text-[#9e998e] mt-2 max-w-[380px]">
          Discover watches, flagship electronics, furniture, gaming gear, and home objects curated across {state.categories.length} departments.
        </p>
        <button
          type="button"
          onClick={() => navigate({ page: 'shop' })}
          className="mt-7 px-8 py-3.5 rounded-[4px] gold-gradient-bg text-[#090909] text-[12px] font-semibold tracking-[0.12em] uppercase cursor-pointer"
        >
          Start Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="bg-[#090909] min-h-screen py-10 sm:py-14">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="pb-6 border-b border-white/[0.07] mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-[12px] text-[#d4af37] tracking-[0.16em] uppercase mb-1">Review Selection</p>
            <h1 className="font-display text-[38px] sm:text-[44px] font-semibold text-[#f5f2ea] leading-none">
              Shopping Bag
            </h1>
          </div>
          <p className="text-[13px] text-[#9e998e] tabular-nums">
            {cartSummary.itemCount} {cartSummary.itemCount === 1 ? 'item' : 'items'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Items Column */}
          <div className="lg:col-span-8 space-y-4">
            {cartSummary.detailedItems.map((entry) => {
              const isFav = state.favorites.includes(entry.productId);
              return (
                <div
                  key={`${entry.productId}-${entry.variant}`}
                  className="p-4 sm:p-5 rounded-[6px] bg-[#141414] border border-white/[0.07] flex gap-4 sm:gap-6"
                >
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'product', id: entry.productId })}
                    className="w-24 h-24 sm:w-28 sm:h-28 rounded-[5px] overflow-hidden shrink-0 cursor-pointer"
                  >
                    <ProductArtwork
                      image={entry.product.image}
                      artworkKey={entry.product.artworkKey}
                      alt={entry.product.name}
                    />
                  </button>

                  <div className="flex-1 min-w-0 flex flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[11px] uppercase tracking-[0.1em] text-[#9e998e]">
                          {entry.product.brand}
                        </p>
                        <button
                          type="button"
                          onClick={() => navigate({ page: 'product', id: entry.productId })}
                          className="text-left cursor-pointer"
                        >
                          <h2 className="text-[16px] sm:text-[18px] font-semibold text-[#f5f2ea] hover:text-[#d4af37] truncate">
                            {entry.product.name}
                          </h2>
                        </button>
                        <p className="text-[13px] text-[#9e998e] mt-0.5">{entry.variant}</p>
                      </div>

                      <p className="font-mono text-[16px] sm:text-[18px] font-semibold text-[#f5f2ea] tabular-nums shrink-0">
                        {formatPrice(entry.lineTotal)}
                      </p>
                    </div>

                    <div className="mt-auto pt-4 flex flex-wrap items-center justify-between gap-3">
                      <div className="inline-flex items-center h-9 rounded-[4px] bg-[#0e0e0e] border border-white/12">
                        <button
                          type="button"
                          onClick={() => updateCartQty(entry.productId, entry.variant, entry.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="w-9 h-full flex items-center justify-center text-[#c9c4b8] hover:text-[#d4af37] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center text-[13px] font-semibold text-[#f5f2ea] tabular-nums">
                          {entry.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(entry.productId, entry.variant, entry.quantity + 1)}
                          aria-label="Increase quantity"
                          className="w-9 h-full flex items-center justify-center text-[#c9c4b8] hover:text-[#d4af37] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-4 text-[12px]">
                        <button
                          type="button"
                          onClick={() => toggleFavorite(entry.productId)}
                          className="inline-flex items-center gap-1.5 text-[#a39e93] hover:text-[#d4af37] cursor-pointer"
                        >
                          <Heart className="w-3.5 h-3.5" fill={isFav ? '#d4af37' : 'none'} />
                          {isFav ? 'Saved' : 'Save'}
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFromCart(entry.productId, entry.variant)}
                          className="inline-flex items-center gap-1.5 text-[#a39e93] hover:text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Summary Column */}
          <aside className="lg:col-span-4 lg:sticky lg:top-[92px] p-6 sm:p-7 rounded-[6px] bg-[#141414] border border-white/[0.08] space-y-5">
            <h2 className="font-display text-[26px] font-semibold text-[#f5f2ea]">Order Summary</h2>

            {/* Promo Code Form */}
            <form onSubmit={handleApplyPromo} className="space-y-2">
              <label className="text-[12px] text-[#9e998e] flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-[#d4af37]" />
                Promo Code
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                  placeholder="LUXORA15"
                  className="flex-1 min-w-0 h-10 px-3 rounded-[4px] bg-[#0e0e0e] border border-white/10 focus:border-[#d4af37]/60 text-[13px] text-[#f5f2ea] font-mono outline-none"
                />
                <button
                  type="submit"
                  className="px-4 h-10 rounded-[4px] border border-[#d4af37]/50 text-[#d4af37] text-[12px] font-semibold hover:bg-[#d4af37]/10 cursor-pointer"
                >
                  Apply
                </button>
              </div>
              {cartSummary.appliedPromo && (
                <div className="flex items-center justify-between text-[12px] text-emerald-400 pt-1">
                  <span>Applied: {cartSummary.appliedPromo.code}</span>
                  <button
                    type="button"
                    onClick={() => {
                      removePromoCode();
                      setPromoInput('');
                      setPromoFeedback(null);
                    }}
                    className="inline-flex items-center gap-1 text-[#9e998e] hover:text-[#f5f2ea] cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                    Remove
                  </button>
                </div>
              )}
              {promoFeedback && !promoFeedback.ok && (
                <p className="text-[12px] text-rose-400">{promoFeedback.message}</p>
              )}
            </form>

            {/* Totals Breakdown */}
            <div className="pt-4 border-t border-white/[0.08] space-y-2.5 text-[14px]">
              <div className="flex justify-between text-[#a39e93]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums text-[#f5f2ea]">{formatPrice(cartSummary.subtotal)}</span>
              </div>
              {cartSummary.savingsFromSale > 0 && (
                <div className="flex justify-between text-[#d4af37]">
                  <span>Catalog Markdowns</span>
                  <span className="font-mono tabular-nums">−{formatPrice(cartSummary.savingsFromSale)}</span>
                </div>
              )}
              {cartSummary.promoDiscount > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>Promo Discount</span>
                  <span className="font-mono tabular-nums">−{formatPrice(cartSummary.promoDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#a39e93]">
                <span>Delivery</span>
                <span className="font-mono tabular-nums text-[#f5f2ea]">
                  {cartSummary.shippingFee === 0 ? t.common.free : formatPrice(cartSummary.shippingFee)}
                </span>
              </div>
              {cartSummary.remainingForFreeShipping > 0 && (
                <p className="text-[11px] text-[#8d887e]">
                  Free shipping unlocks on orders over {formatPrice(FREE_SHIPPING_THRESHOLD)}.
                </p>
              )}
            </div>

            <div className="pt-4 border-t border-white/[0.08] flex items-baseline justify-between">
              <span className="text-[15px] font-medium text-[#f5f2ea]">Total</span>
              <span className="font-mono text-[22px] font-semibold text-[#d4af37] tabular-nums">
                {formatPrice(cartSummary.total)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => navigate({ page: 'checkout' })}
              className="w-full h-12 rounded-[4px] gold-gradient-bg text-[#090909] text-[12px] font-semibold tracking-[0.12em] uppercase inline-flex items-center justify-center gap-2 hover:brightness-105 cursor-pointer"
            >
              Proceed to Checkout
              <ArrowRight className="w-4 h-4" />
            </button>
          </aside>
        </div>
      </div>
    </div>
  );
};
