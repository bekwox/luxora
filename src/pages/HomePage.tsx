import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Check,
  Copy,
  RotateCcw,
  ShieldCheck,
  Star,
  Truck,
  Wallet,
} from 'lucide-react';
import { HERO_EDITORIAL_IMAGE } from '../data/seedCatalog';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { CategoryIcon } from '../components/CategoryIcon';
import { ProductArtwork } from '../components/ProductArtwork';

type ShowcaseTab = 'trending' | 'new' | 'bestsellers' | 'offers';

export const HomePage: React.FC = () => {
  const { state, navigate, notify, formatPrice, t } = useStore();
  const [activeTab, setActiveTab] = useState<ShowcaseTab>('trending');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [spotlightIndex, setSpotlightIndex] = useState(0);

  const heroBanner = useMemo(
    () => state.banners.find((b) => b.active) || state.banners[0] || null,
    [state.banners]
  );

  const spotlightProducts = useMemo(() => {
    const withPhotos = state.products.filter((p) => Boolean(p.image));
    return (withPhotos.length > 0 ? withPhotos : state.products).slice(0, 4);
  }, [state.products]);

  const activeSpotlight = spotlightProducts[spotlightIndex % spotlightProducts.length] || null;

  const featuredProducts = useMemo(() => {
    const flagged = state.products.filter((p) => p.featured);
    return (flagged.length >= 4 ? flagged : state.products).slice(0, 4);
  }, [state.products]);

  const showcaseProducts = useMemo(() => {
    if (activeTab === 'trending') {
      const flagged = state.products.filter((p) => p.trending || p.isBestSeller);
      return (flagged.length >= 6 ? flagged : [...state.products].sort((a, b) => b.popularity - a.popularity)).slice(0, 6);
    }
    if (activeTab === 'new') {
      return [...state.products]
        .filter((p) => p.isNew)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 6);
    }
    if (activeTab === 'bestsellers') {
      return [...state.products]
        .sort((a, b) => b.popularity - a.popularity)
        .slice(0, 6);
    }
    return state.products
      .filter((p) => p.oldPrice && p.oldPrice > p.price)
      .sort((a, b) => {
        const da = a.oldPrice ? (a.oldPrice - a.price) / a.oldPrice : 0;
        const db = b.oldPrice ? (b.oldPrice - b.price) / b.oldPrice : 0;
        return db - da;
      })
      .slice(0, 6);
  }, [state.products, activeTab]);

  const recommendedProducts = useMemo(
    () =>
      [...state.products]
        .sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount)
        .slice(0, 4),
    [state.products]
  );

  const recentlyViewedProducts = useMemo(
    () =>
      state.recentlyViewed
        .map((id) => state.products.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p))
        .slice(0, 4),
    [state.recentlyViewed, state.products]
  );

  const topPromo = useMemo(
    () => state.promotions.find((p) => p.active) || null,
    [state.promotions]
  );

  const spotlightReviews = useMemo(() => state.reviews.slice(0, 3), [state.reviews]);

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      notify(`Copied promo code ${code}.`, 'gold');
      window.setTimeout(() => setCopiedCode(null), 2000);
    } catch {
      notify(`Use code ${code} at checkout.`, 'gold');
    }
  };

  const trustPillars = [
    { icon: ShieldCheck, title: t.home.trust1Title, desc: t.home.trust1Desc },
    { icon: Award, title: t.home.trust2Title, desc: t.home.trust2Desc },
    { icon: RotateCcw, title: t.home.trust3Title, desc: t.home.trust3Desc },
    { icon: Wallet, title: t.home.trust4Title, desc: t.home.trust4Desc },
    { icon: Truck, title: t.home.trust5Title, desc: t.home.trust5Desc },
  ];

  return (
    <div className="bg-[#080808] text-[#f5f2ea]">
      {/* 1. EDITORIAL HERO WITH ROTATING SPOTLIGHT */}
      <section className="relative w-full overflow-hidden border-b border-white/[0.06] bg-[#080808]">
        <div className="relative max-w-[1440px] mx-auto min-h-[540px] sm:min-h-[600px] lg:min-h-[650px] flex items-center">
          <img
            src={HERO_EDITORIAL_IMAGE}
            alt="LUXORA editorial campaign showcasing luxury fashion and gold accessories"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-[72%_20%] opacity-85"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#080808] via-[#080808]/88 to-[#080808]/25"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080808] via-transparent to-black/30"
            aria-hidden="true"
          />

          <div className="relative z-10 w-full max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 py-14 sm:py-16 grid lg:grid-cols-12 gap-10 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-7 max-w-[650px]">
              <p className="text-[11px] sm:text-[12px] tracking-[0.26em] text-[#d4af37] uppercase mb-5">
                {heroBanner ? heroBanner.kicker : t.hero.kicker}
              </p>
              <h1 className="font-display text-[clamp(2.8rem,5.8vw,5rem)] font-medium leading-[1.02] tracking-[-0.01em] text-[#f5f2ea] text-balance">
                {heroBanner ? heroBanner.headline : t.hero.headlineLine1}{' '}
                <span className="italic gold-gradient-text font-medium">
                  {heroBanner ? heroBanner.headlineAccent : t.hero.headlineAccent}
                </span>
              </h1>
              <p className="mt-6 text-[15px] sm:text-[17px] text-[#d4cec2] leading-relaxed max-w-[500px]">
                {heroBanner ? heroBanner.subtitle : t.hero.subtitle}
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() =>
                    heroBanner?.targetCategory
                      ? navigate({ page: 'category', slug: heroBanner.targetCategory })
                      : navigate({ page: 'shop' })
                  }
                  className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-[3px] gold-gradient-bg text-[#090909] text-[12px] font-semibold tracking-[0.14em] uppercase hover:brightness-105 transition cursor-pointer"
                >
                  {heroBanner ? heroBanner.ctaLabel : t.hero.primaryCta}
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'shop', tab: 'offers' })}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-[3px] border border-[#d4af37]/45 text-[#f5f2ea] text-[12px] font-medium tracking-[0.12em] uppercase hover:bg-[#d4af37]/10 hover:border-[#d4af37] transition cursor-pointer"
                >
                  {t.hero.secondaryCta}
                </button>
              </div>
            </div>

            {/* Right Rotating Signature Spotlight Card */}
            {activeSpotlight && (
              <div className="hidden lg:flex lg:col-span-5 justify-end">
                <div className="w-[330px] bg-[#101010]/90 backdrop-blur-md border border-[#d4af37]/25 p-5 shadow-[0_25px_70px_rgba(0,0,0,0.8)]">
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.22em] text-[#d4af37] mb-3">
                    <span>{t.hero.spotlightLabel}</span>
                    <span className="font-mono text-[#9e998e]">
                      0{(spotlightIndex % spotlightProducts.length) + 1} / 0{spotlightProducts.length}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'product', id: activeSpotlight.id })}
                    className="group block w-full aspect-square overflow-hidden bg-[#161616] mb-4 cursor-pointer"
                  >
                    <ProductArtwork
                      image={activeSpotlight.image}
                      artworkKey={activeSpotlight.artworkKey}
                      alt={activeSpotlight.name}
                    />
                  </button>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-[#9e998e]">
                    {activeSpotlight.brand}
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'product', id: activeSpotlight.id })}
                    className="block text-left font-display text-[22px] text-[#f5f2ea] hover:text-[#f3d98b] transition-colors mt-0.5 truncate w-full cursor-pointer"
                  >
                    {activeSpotlight.name}
                  </button>
                  <div className="mt-3 pt-3 border-t border-white/[0.08] flex items-center justify-between">
                    <span className="font-mono text-[15px] text-[#f3d98b] tabular-nums">
                      {formatPrice(activeSpotlight.price)}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {spotlightProducts.map((p, idx) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setSpotlightIndex(idx)}
                          aria-label={`Spotlight ${p.name}`}
                          className={`h-1.5 rounded-full transition-all cursor-pointer ${
                            idx === spotlightIndex % spotlightProducts.length
                              ? 'w-5 bg-[#d4af37]'
                              : 'w-1.5 bg-white/25 hover:bg-white/50'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 5-Item Service Commitment Bar */}
        <div className="border-t border-white/[0.06] bg-[#0b0b0b]">
          <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {trustPillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div key={pillar.title} className="flex items-start gap-3">
                  <Icon className="w-4 h-4 text-[#d4af37] shrink-0 mt-0.5" strokeWidth={1.6} />
                  <div>
                    <p className="text-[12px] font-semibold text-[#f5f2ea]">{pillar.title}</p>
                    <p className="text-[11px] text-[#8d887e] mt-0.5 leading-snug">{pillar.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. FEATURED COLLECTIONS */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-18">
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-[12px] text-[#d4af37] tracking-[0.18em] uppercase mb-1.5">
              {t.home.featuredKicker}
            </p>
            <h2 className="font-display text-[30px] sm:text-[38px] font-semibold text-[#f5f2ea] leading-tight">
              {t.home.featuredTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate({ page: 'shop' })}
            className="hidden sm:inline-flex items-center gap-1.5 text-[13px] text-[#d4af37] hover:text-[#f3dc8a] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {t.common.viewAll}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 3. THE HOUSE SELECTION (4 Interactive Tabs) */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 pb-16 sm:pb-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-[12px] text-[#d4af37] tracking-[0.18em] uppercase mb-1.5">
              {t.home.showcaseKicker}
            </p>
            <h2 className="font-display text-[30px] sm:text-[38px] font-semibold text-[#f5f2ea] leading-tight">
              {t.home.showcaseTitle}
            </h2>
          </div>

          <div
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-[5px] bg-[#141414] border border-white/[0.08] self-start md:self-auto"
            role="tablist"
            aria-label="Filter collection showcase"
          >
            {[
              { id: 'trending' as const, label: t.home.tabTrending },
              { id: 'new' as const, label: t.home.tabNew },
              { id: 'bestsellers' as const, label: t.home.tabBest },
              { id: 'offers' as const, label: t.home.tabOffers },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 text-[12px] font-medium rounded-[3px] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-[#d4af37] text-[#090909]'
                    : 'text-[#b6b1a6] hover:text-[#f5f2ea]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {showcaseProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 4. 14 UNIVERSAL DEPARTMENTS */}
      <section className="bg-[#0e0e0e] border-y border-white/[0.06] py-16 sm:py-20">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-[12px] text-[#d4af37] tracking-[0.18em] uppercase mb-1.5">
                {t.home.categoriesKicker}
              </p>
              <h2 className="font-display text-[30px] sm:text-[38px] font-semibold text-[#f5f2ea] leading-tight">
                {t.home.categoriesTitle}
              </h2>
            </div>
            <span className="text-[12px] text-[#9e998e] tabular-nums hidden sm:inline">
              {state.categories.length} Departments · {state.products.length} Pieces
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-3">
            {state.categories.map((cat) => {
              const count = state.products.filter((p) => p.categorySlug === cat.slug).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => navigate({ page: 'category', slug: cat.slug })}
                  className="group text-left p-4 rounded-[6px] bg-[#141414] border border-white/[0.07] hover:border-[#d4af37]/45 transition-all duration-200 cursor-pointer flex flex-col justify-between gap-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[#d4af37]">
                      <CategoryIcon iconKey={cat.iconKey} className="w-5 h-5" />
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#6d6960] group-hover:text-[#d4af37] group-hover:translate-x-0.5 transition-all" />
                  </div>
                  <div>
                    <h3 className="text-[13px] font-semibold text-[#f5f2ea] group-hover:text-[#e8cc73] transition-colors line-clamp-2 leading-snug">
                      {cat.name}
                    </h3>
                    <p className="text-[11px] text-[#8d887e] mt-1 tabular-nums">{count}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. BRAND STORY SPLIT SECTION */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-16 sm:py-20">
        <div className="grid lg:grid-cols-12 gap-10 items-center bg-[#101010] border border-[#d4af37]/15 p-8 sm:p-12 rounded-[8px]">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-[12px] tracking-[0.22em] text-[#d4af37] uppercase">
              {t.home.storyKicker}
            </p>
            <h2 className="font-display text-[34px] sm:text-[44px] font-medium text-[#f5f2ea] leading-[1.08]">
              {t.home.storyTitle}
            </h2>
            <p className="text-[15px] text-[#b5b0a5] leading-relaxed max-w-[560px]">
              {t.home.storyBody}
            </p>
            <button
              type="button"
              onClick={() => navigate({ page: 'shop' })}
              className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#d4af37] hover:text-[#f3d98b] pt-2 cursor-pointer"
            >
              {t.home.storyCta}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="lg:col-span-5 grid grid-cols-2 gap-4">
            <div className="p-5 bg-[#161616] border border-white/[0.06]">
              <p className="font-display text-[36px] text-[#d4af37] leading-none">
                {state.categories.length}
              </p>
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#9e998e] mt-2">
                Curated Departments
              </p>
            </div>
            <div className="p-5 bg-[#161616] border border-white/[0.06]">
              <p className="font-display text-[36px] text-[#d4af37] leading-none">
                {state.products.length}+
              </p>
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#9e998e] mt-2">
                Inspected Pieces
              </p>
            </div>
            <div className="p-5 bg-[#161616] border border-white/[0.06]">
              <p className="font-display text-[36px] text-[#d4af37] leading-none">4.9</p>
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#9e998e] mt-2">
                Client Rating
              </p>
            </div>
            <div className="p-5 bg-[#161616] border border-white/[0.06]">
              <p className="font-display text-[36px] text-[#d4af37] leading-none">30d</p>
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#9e998e] mt-2">
                Return Window
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. RECOMMENDED FOR YOU */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 pb-16">
        <div className="mb-8">
          <p className="text-[12px] text-[#d4af37] tracking-[0.18em] uppercase mb-1.5">
            {t.home.recommendedKicker}
          </p>
          <h2 className="font-display text-[30px] sm:text-[36px] font-semibold text-[#f5f2ea]">
            {t.home.recommendedTitle}
          </h2>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {recommendedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 7. RECENTLY VIEWED */}
      {recentlyViewedProducts.length > 0 && (
        <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 pb-16">
          <h2 className="font-display text-[26px] sm:text-[32px] font-semibold text-[#f5f2ea] mb-6">
            {t.home.recentlyViewedTitle}
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {recentlyViewedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* 8. PROMO BANNER */}
      {topPromo && (
        <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 pb-16">
          <div className="relative overflow-hidden rounded-[8px] bg-[#141414] border border-[#d4af37]/25 px-6 sm:px-12 py-12 sm:py-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-0 top-0 bottom-0 w-1/2 opacity-40"
              style={{
                background: 'radial-gradient(circle at 80% 50%, rgba(212,175,55,0.22) 0%, transparent 65%)',
              }}
            />
            <div className="relative max-w-[600px]">
              <p className="text-[12px] tracking-[0.18em] text-[#d4af37] uppercase mb-2">
                {topPromo.title}
              </p>
              <h2 className="font-display text-[30px] sm:text-[40px] font-semibold text-[#f5f2ea] leading-[1.1] text-balance">
                {topPromo.type === 'percent'
                  ? `Save ${topPromo.value}% on curated orders`
                  : `Receive ${formatPrice(topPromo.value)} off your order`}
              </h2>
              <p className="text-[14px] sm:text-[15px] text-[#b5b0a5] mt-3">
                {topPromo.description} Valid through {topPromo.expiresAt}.
              </p>
            </div>

            <div className="relative flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => handleCopyCode(topPromo.code)}
                className="inline-flex items-center gap-2.5 h-12 px-5 rounded-[4px] bg-[#090909] border border-[#d4af37]/50 text-[#d4af37] font-mono text-[13px] tracking-[0.1em] hover:border-[#d4af37] transition-colors cursor-pointer"
              >
                {copiedCode === topPromo.code ? (
                  <>
                    <Check className="w-4 h-4" />
                    Copied
                  </>
                ) : (
                  <>
                    {topPromo.code}
                    <Copy className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => navigate({ page: 'shop', tab: 'offers' })}
                className="h-12 px-7 rounded-[4px] gold-gradient-bg text-[#090909] text-[12px] font-semibold tracking-[0.12em] uppercase hover:brightness-105 cursor-pointer"
              >
                {t.nav.offers}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* 9. VERIFIED REVIEWS */}
      <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 pb-20">
        <div className="mb-10">
          <p className="text-[12px] text-[#d4af37] tracking-[0.18em] uppercase mb-1.5">
            {t.home.reviewsKicker}
          </p>
          <h2 className="font-display text-[30px] sm:text-[38px] font-semibold text-[#f5f2ea] leading-tight">
            {t.home.reviewsTitle}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {spotlightReviews.map((review) => {
            const product = state.products.find((p) => p.id === review.productId);
            return (
              <div
                key={review.id}
                className="p-6 sm:p-7 rounded-[6px] bg-[#141414] border border-white/[0.07] flex flex-col justify-between gap-6"
              >
                <div>
                  <div className="flex items-center gap-1 mb-4" aria-label={`${review.rating} out of 5 stars`}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className="w-3.5 h-3.5 text-[#d4af37]"
                        fill={n <= review.rating ? '#d4af37' : 'none'}
                      />
                    ))}
                  </div>
                  <h3 className="text-[16px] font-semibold text-[#f5f2ea] mb-2">{review.title}</h3>
                  <p className="text-[14px] text-[#a39e93] leading-relaxed">“{review.comment}”</p>
                </div>

                <div className="pt-4 border-t border-white/[0.06] flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[13px] font-medium text-[#f5f2ea]">{review.authorName}</p>
                    <p className="text-[12px] text-[#78746c]">
                      {review.verifiedPurchase ? 'Verified Buyer' : 'Client Review'}
                    </p>
                  </div>
                  {product && (
                    <button
                      type="button"
                      onClick={() => navigate({ page: 'product', id: product.id })}
                      className="text-[12px] text-[#d4af37] hover:text-[#f3dc8a] truncate max-w-[130px] cursor-pointer"
                    >
                      {product.name}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
