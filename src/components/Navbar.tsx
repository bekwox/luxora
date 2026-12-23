import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  Clock,
  Grid2x2,
  Heart,
  Home,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Locale } from '../i18n/translations';
import { BrandMark } from './BrandMark';
import { CategoryIcon } from './CategoryIcon';
import { ProductArtwork } from './ProductArtwork';
import { PWAInstallButton } from './PWAControls';

const POPULAR_SEARCHES = ['Aurora Watch', 'Smartphone', 'Headphones', 'Lounge Chair', 'Controller', 'Parfum'];

export const Navbar: React.FC = () => {
  const {
    state,
    route,
    currentUser,
    isAdmin,
    cartSummary,
    isSearchOpen,
    cartPulseKey,
    t,
    formatPrice,
    setCartDrawerOpen,
    setSearchOpen,
    setAssistantOpen,
    setLocale,
    setCurrency,
    addSearchHistory,
    clearSearchHistory,
    navigate,
  } = useStore();

  const [searchInput, setSearchInput] = useState('');
  const [pulseClass, setPulseClass] = useState(false);
  const [isMegaMenuOpen, setMegaMenuOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const megaRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isSearchOpen) {
      setMegaMenuOpen(false);
      window.setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [isSearchOpen]);

  useEffect(() => {
    if (cartPulseKey === 0) return;
    setPulseClass(true);
    const timer = window.setTimeout(() => setPulseClass(false), 360);
    return () => window.clearTimeout(timer);
  }, [cartPulseKey]);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (megaRef.current && !megaRef.current.contains(e.target as Node)) {
        setMegaMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const liveMatches = useMemo(() => {
    const q = searchInput.trim().toLowerCase();
    if (!q) return state.products.slice(0, 4);
    return state.products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.categorySlug.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [searchInput, state.products]);

  const handleSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const q = searchInput.trim();
    if (q) addSearchHistory(q);
    navigate({ page: 'shop', query: q || undefined });
    setSearchOpen(false);
  };

  const applyQuickQuery = (q: string) => {
    setSearchInput(q);
    addSearchHistory(q);
    navigate({ page: 'shop', query: q });
    setSearchOpen(false);
  };

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of state.products) {
      counts[p.categorySlug] = (counts[p.categorySlug] || 0) + 1;
    }
    return counts;
  }, [state.products]);

  if (route.page === 'admin') {
    return null;
  }

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-[#080808]/95 backdrop-blur-md border-b border-white/[0.07]">
        {/* Top Utility Strip (Language, Currency, PWA Install) */}
        <div className="hidden md:block border-b border-white/[0.05] bg-[#060606]">
          <div className="max-w-[1380px] mx-auto px-6 lg:px-10 h-8 flex items-center justify-between text-[11px] text-[#8d887e]">
            <span className="tracking-[0.14em] uppercase">{t.hero.kicker}</span>
            <div className="flex items-center gap-4">
              <PWAInstallButton />
              <div className="flex items-center gap-1 border-l border-white/10 pl-4">
                {(['uz', 'en', 'ru'] as Locale[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLocale(code)}
                    className={`px-1.5 py-0.5 uppercase tracking-[0.08em] transition-colors cursor-pointer ${
                      state.locale === code
                        ? 'text-[#d4af37] font-semibold'
                        : 'text-[#8d887e] hover:text-[#f5f2ea]'
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setCurrency(state.currency === 'UZS' ? 'USD' : 'UZS')}
                className="border-l border-white/10 pl-4 uppercase tracking-[0.08em] text-[#cfc9bc] hover:text-[#d4af37] transition-colors cursor-pointer"
                title="Switch display currency (static reference rate)"
              >
                {state.currency === 'UZS' ? "UZS (so'm)" : 'USD ($)'}
              </button>
            </div>
          </div>
        </div>

        {/* Main Header Bar */}
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 h-[66px] flex items-center justify-between gap-4">
          <BrandMark onClick={() => navigate({ page: 'home' })} />

          {/* Navigation */}
          <nav className="hidden lg:flex items-center gap-6" aria-label="Primary navigation">
            <button
              type="button"
              onClick={() => navigate({ page: 'home' })}
              className={`relative py-1 text-[13px] tracking-[0.06em] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                route.page === 'home' ? 'text-[#d4af37] font-medium' : 'text-[#c9c4b8] hover:text-[#f5f2ea]'
              }`}
            >
              {t.nav.home}
              {route.page === 'home' && <span className="absolute inset-x-0 -bottom-1 h-[1px] bg-[#d4af37]" />}
            </button>

            <button
              type="button"
              onClick={() => navigate({ page: 'shop' })}
              className={`relative py-1 text-[13px] tracking-[0.06em] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                route.page === 'shop' && route.tab !== 'offers'
                  ? 'text-[#d4af37] font-medium'
                  : 'text-[#c9c4b8] hover:text-[#f5f2ea]'
              }`}
            >
              {t.nav.shop}
              {route.page === 'shop' && route.tab !== 'offers' && (
                <span className="absolute inset-x-0 -bottom-1 h-[1px] bg-[#d4af37]" />
              )}
            </button>

            {/* Categories Mega Menu Trigger */}
            <div ref={megaRef} className="relative">
              <button
                type="button"
                onClick={() => setMegaMenuOpen((v) => !v)}
                aria-expanded={isMegaMenuOpen}
                className={`relative py-1 text-[13px] tracking-[0.06em] whitespace-nowrap shrink-0 flex items-center gap-1 transition-colors cursor-pointer ${
                  route.page === 'category' || isMegaMenuOpen
                    ? 'text-[#d4af37] font-medium'
                    : 'text-[#c9c4b8] hover:text-[#f5f2ea]'
                }`}
              >
                {t.nav.categories}
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isMegaMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {isMegaMenuOpen && (
                <div className="absolute top-full left-1/2 -translate-x-1/2 mt-4 w-[760px] bg-[#0e0e0e] border border-[#d4af37]/25 shadow-[0_28px_70px_rgba(0,0,0,0.85)] p-6 z-50 animate-fade-up">
                  <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/[0.07]">
                    <span className="text-[11px] uppercase tracking-[0.2em] text-[#d4af37]">
                      {t.home.categoriesTitle} ({state.categories.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setMegaMenuOpen(false);
                        navigate({ page: 'shop' });
                      }}
                      className="text-[11px] uppercase tracking-[0.16em] text-[#a39e93] hover:text-[#f3d98b] cursor-pointer"
                    >
                      {t.common.viewAll}
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {state.categories.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          setMegaMenuOpen(false);
                          navigate({ page: 'category', slug: cat.slug });
                        }}
                        className="flex items-center gap-3 p-2.5 text-left rounded-[4px] hover:bg-white/[0.04] border border-transparent hover:border-[#d4af37]/25 transition-colors cursor-pointer group"
                      >
                        <span className="w-8 h-8 rounded-[4px] bg-[#161616] border border-white/[0.06] flex items-center justify-center text-[#d4af37] group-hover:border-[#d4af37]/40 shrink-0">
                          <CategoryIcon iconKey={cat.iconKey} className="w-4 h-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[13px] text-[#f5f2ea] group-hover:text-[#f3d98b] truncate">
                            {cat.name}
                          </span>
                          <span className="block text-[11px] text-[#78746c] tabular-nums">
                            {categoryCounts[cat.slug] || 0} items
                          </span>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => navigate({ page: 'shop', tab: 'offers' })}
              className={`relative py-1 text-[13px] tracking-[0.06em] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                route.page === 'shop' && route.tab === 'offers'
                  ? 'text-[#d4af37] font-medium'
                  : 'text-[#c9c4b8] hover:text-[#f5f2ea]'
              }`}
            >
              {t.nav.offers}
              {route.page === 'shop' && route.tab === 'offers' && (
                <span className="absolute inset-x-0 -bottom-1 h-[1px] bg-[#d4af37]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => navigate({ page: 'admin' })}
              className="relative py-1 text-[13px] tracking-[0.06em] whitespace-nowrap shrink-0 transition-colors cursor-pointer text-[#c9c4b8] hover:text-[#f5f2ea]"
            >
              {t.nav.admin}
            </button>
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setAssistantOpen(true)}
              aria-label={t.nav.concierge}
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-full border border-[#d4af37]/30 bg-[#141414] text-[#f3d98b] text-[11px] font-medium uppercase tracking-[0.12em] hover:border-[#d4af37] hover:bg-[#d4af37]/10 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#d4af37]" />
              <span className="hidden xl:inline">{t.nav.concierge}</span>
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen(!isSearchOpen)}
              aria-label="Search catalog"
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#d8d3c8] hover:text-[#d4af37] hover:bg-white/[0.04] transition-colors cursor-pointer"
            >
              {isSearchOpen ? <X className="w-[18px] h-[18px]" strokeWidth={1.7} /> : <Search className="w-[18px] h-[18px]" strokeWidth={1.7} />}
            </button>

            <button
              type="button"
              onClick={() => navigate({ page: 'account', tab: 'favorites' })}
              aria-label={`${t.nav.favorites} (${state.favorites.length})`}
              className="hidden sm:flex relative w-9 h-9 rounded-full items-center justify-center text-[#d8d3c8] hover:text-[#d4af37] hover:bg-white/[0.04] transition-colors cursor-pointer"
            >
              <Heart className="w-[18px] h-[18px]" strokeWidth={1.7} />
              {state.favorites.length > 0 && (
                <span className="absolute top-1 right-1 min-w-[15px] h-[15px] px-1 rounded-full bg-white/15 text-[#f5f2ea] text-[9px] font-medium flex items-center justify-center tabular-nums">
                  {state.favorites.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => navigate({ page: isAdmin ? 'admin' : 'account' })}
              aria-label={currentUser ? `${t.nav.account}: ${currentUser.fullName}` : t.nav.account}
              className="hidden sm:flex items-center gap-2 h-9 px-2 rounded-full text-[#d8d3c8] hover:text-[#d4af37] hover:bg-white/[0.04] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {isAdmin ? (
                <ShieldCheck className="w-[18px] h-[18px] text-[#d4af37]" strokeWidth={1.7} />
              ) : (
                <User className="w-[18px] h-[18px]" strokeWidth={1.7} />
              )}
            </button>

            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              aria-label={`${t.nav.bag} (${cartSummary.itemCount})`}
              className="relative inline-flex items-center gap-2 h-9 px-3 rounded-full bg-[#141414] border border-[#d4af37]/30 text-[#f5f2ea] hover:border-[#d4af37] hover:text-[#d4af37] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-[16px] h-[16px]" strokeWidth={1.7} />
              <span
                className={`text-[12px] font-semibold tabular-nums ${
                  pulseClass ? 'animate-cart-pop text-[#d4af37]' : ''
                }`}
              >
                {cartSummary.itemCount}
              </span>
            </button>
          </div>
        </div>

        {/* Slide-down Smart Search Panel */}
        {isSearchOpen && (
          <div className="border-t border-white/[0.06] bg-[#0d0d0d] animate-fade-up">
            <div className="max-w-[960px] mx-auto px-4 sm:px-6 py-5 space-y-5">
              <form onSubmit={handleSearchSubmit} className="relative flex items-center gap-3">
                <Search className="w-4 h-4 text-[#d4af37] absolute left-4 pointer-events-none" />
                <input
                  ref={inputRef}
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder={t.common.searchPlaceholder}
                  className="w-full h-12 pl-11 pr-24 rounded-[6px] bg-[#141414] border border-white/10 focus:border-[#d4af37]/60 text-[14px] text-[#f5f2ea] placeholder:text-[#78746c] outline-none"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 h-9 px-4 rounded-[4px] gold-gradient-bg text-[#090909] text-[12px] font-semibold tracking-[0.06em] cursor-pointer hover:brightness-105 transition"
                >
                  Go
                </button>
              </form>

              {/* Recent History & Popular Queries */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {state.searchHistory.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] uppercase tracking-[0.16em] text-[#8d887e] flex items-center gap-1.5">
                        <Clock className="w-3 h-3 text-[#d4af37]" />
                        {t.nav.searchHistory}
                      </span>
                      <button
                        type="button"
                        onClick={clearSearchHistory}
                        className="text-[11px] text-[#8d887e] hover:text-rose-400 flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        {t.nav.clearHistory}
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {state.searchHistory.map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => applyQuickQuery(item)}
                          className="px-2.5 py-1 text-[12px] bg-[#161616] border border-white/10 text-[#cfc9bc] hover:border-[#d4af37]/50 hover:text-[#f3d98b] transition-colors cursor-pointer"
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <span className="block text-[11px] uppercase tracking-[0.16em] text-[#8d887e]">
                    {t.nav.popularSearches}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {POPULAR_SEARCHES.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => applyQuickQuery(term)}
                        className="px-2.5 py-1 text-[12px] bg-[#161616] border border-[#d4af37]/20 text-[#d4af37] hover:border-[#d4af37] hover:bg-[#d4af37]/10 transition-colors cursor-pointer"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Live Matches */}
              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#8d887e] mb-2.5">
                  {searchInput.trim() ? 'Matching pieces' : t.home.featuredTitle}
                </p>
                {liveMatches.length === 0 ? (
                  <p className="text-[13px] text-[#9e998e] py-3">
                    No direct matches for “{searchInput}”. Try one of the popular searches above.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {liveMatches.map((product) => (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() => {
                          if (searchInput.trim()) addSearchHistory(searchInput.trim());
                          navigate({ page: 'product', id: product.id });
                        }}
                        className="flex items-center gap-3 p-2 rounded-[6px] bg-[#141414] border border-white/[0.06] hover:border-[#d4af37]/40 transition-colors text-left cursor-pointer"
                      >
                        <div className="w-12 h-12 rounded-[4px] overflow-hidden shrink-0">
                          <ProductArtwork
                            image={product.image}
                            artworkKey={product.artworkKey}
                            alt={product.name}
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[13px] font-medium text-[#f5f2ea] truncate">
                            {product.name}
                          </p>
                          <p className="text-[12px] text-[#9e998e] truncate">
                            {product.brand} ·{' '}
                            <span className="text-[#d4af37] font-mono tabular-nums">
                              {formatPrice(product.price)}
                            </span>
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#0d0d0d]/95 backdrop-blur-md border-t border-white/[0.08] px-2 h-[60px] flex items-center justify-around"
      >
        {[
          { label: t.nav.home, icon: Home, active: route.page === 'home', onClick: () => navigate({ page: 'home' }) },
          { label: t.nav.shop, icon: Grid2x2, active: route.page === 'shop' || route.page === 'category', onClick: () => navigate({ page: 'shop' }) },
          { label: t.nav.concierge, icon: Sparkles, active: false, onClick: () => setAssistantOpen(true) },
          { label: t.nav.bag, icon: ShoppingBag, active: route.page === 'cart', onClick: () => navigate({ page: 'cart' }), badge: cartSummary.itemCount },
          { label: t.nav.account, icon: User, active: route.page === 'account', onClick: () => navigate({ page: 'account' }) },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              type="button"
              onClick={item.onClick}
              className={`relative flex flex-col items-center justify-center gap-0.5 min-w-[54px] h-full text-[10px] font-medium tracking-[0.03em] transition-colors cursor-pointer ${
                item.active ? 'text-[#d4af37]' : 'text-[#9e998e]'
              }`}
            >
              {item.active && (
                <span aria-hidden="true" className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-10 h-[2px] bg-[#d4af37]" />
              )}
              <span className="relative">
                <Icon className="w-[18px] h-[18px]" strokeWidth={1.7} />
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[15px] h-[15px] px-1 rounded-full bg-[#d4af37] text-[#090909] text-[9px] font-bold flex items-center justify-center tabular-nums">
                    {item.badge}
                  </span>
                )}
              </span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
