import React, { useMemo, useState } from 'react';
import { ChevronRight, RotateCcw, Search, SlidersHorizontal, Star, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { ProductArtwork } from '../components/ProductArtwork';

interface CatalogPageProps {
  categorySlug?: string;
  initialQuery?: string;
  initialTab?: string;
}

type SortOption = 'popular' | 'newest' | 'rating' | 'price-asc' | 'price-desc';

export const CatalogPage: React.FC<CatalogPageProps> = ({
  categorySlug,
  initialQuery = '',
  initialTab,
}) => {
  const { state, navigate, formatPrice } = useStore();
  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState<number>(4000);
  const [minRating, setMinRating] = useState<number>(0);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [offersOnly, setOffersOnly] = useState(initialTab === 'offers');
  const [sortBy, setSortBy] = useState<SortOption>('popular');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const activeCategory = useMemo(
    () => state.categories.find((c) => c.slug === categorySlug) || null,
    [state.categories, categorySlug]
  );

  const ceilingPrice = useMemo(() => {
    const highest = Math.max(...state.products.map((p) => p.price), 1000);
    return Math.ceil(highest / 500) * 500;
  }, [state.products]);

  const brands = useMemo(() => {
    const scoped = categorySlug
      ? state.products.filter((p) => p.categorySlug === categorySlug)
      : state.products;
    return Array.from(new Set(scoped.map((p) => p.brand))).sort();
  }, [state.products, categorySlug]);

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = state.products.filter((product) => {
      if (categorySlug && product.categorySlug !== categorySlug) return false;
      if (offersOnly && !(product.oldPrice && product.oldPrice > product.price)) return false;
      if (inStockOnly && product.stock <= 0) return false;
      if (product.price > maxPrice) return false;
      if (product.rating < minRating) return false;
      if (selectedBrands.length > 0 && !selectedBrands.includes(product.brand)) return false;
      if (
        q &&
        !product.name.toLowerCase().includes(q) &&
        !product.brand.toLowerCase().includes(q) &&
        !product.description.toLowerCase().includes(q) &&
        !product.categorySlug.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    switch (sortBy) {
      case 'newest':
        return [...list].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      case 'rating':
        return [...list].sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
      case 'price-asc':
        return [...list].sort((a, b) => a.price - b.price);
      case 'price-desc':
        return [...list].sort((a, b) => b.price - a.price);
      default:
        return [...list].sort((a, b) => b.popularity - a.popularity);
    }
  }, [state.products, categorySlug, offersOnly, inStockOnly, maxPrice, minRating, selectedBrands, searchTerm, sortBy]);

  const recentlyViewedProducts = useMemo(
    () =>
      state.recentlyViewed
        .map((id) => state.products.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p))
        .slice(0, 4),
    [state.recentlyViewed, state.products]
  );

  const toggleBrand = (brand: string) => {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
  };

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedBrands([]);
    setMaxPrice(ceilingPrice);
    setMinRating(0);
    setInStockOnly(false);
    setOffersOnly(false);
    setSortBy('popular');
  };

  const hasActiveFilters =
    Boolean(searchTerm.trim()) ||
    selectedBrands.length > 0 ||
    maxPrice < ceilingPrice ||
    minRating > 0 ||
    inStockOnly ||
    offersOnly;

  const filterSidebarContent = (
    <div className="space-y-8">
      {/* Categories */}
      <div>
        <h3 className="text-[12px] font-semibold tracking-[0.14em] text-[#d4af37] uppercase mb-3.5">
          Categories
        </h3>
        <ul className="space-y-1">
          <li>
            <button
              type="button"
              onClick={() => {
                navigate({ page: 'shop' });
                setMobileFilterOpen(false);
              }}
              className={`w-full flex items-center justify-between py-1.5 text-[13px] transition-colors cursor-pointer ${
                !categorySlug ? 'text-[#d4af37] font-medium' : 'text-[#a39e93] hover:text-[#f5f2ea]'
              }`}
            >
              <span>All Departments</span>
              <span className="text-[11px] text-[#78746c] tabular-nums">{state.products.length}</span>
            </button>
          </li>
          {state.categories.map((cat) => {
            const count = state.products.filter((p) => p.categorySlug === cat.slug).length;
            const active = categorySlug === cat.slug;
            return (
              <li key={cat.id}>
                <button
                  type="button"
                  onClick={() => {
                    navigate({ page: 'category', slug: cat.slug });
                    setSelectedBrands([]);
                    setMobileFilterOpen(false);
                  }}
                  className={`w-full flex items-center justify-between py-1.5 text-[13px] transition-colors cursor-pointer ${
                    active ? 'text-[#d4af37] font-medium' : 'text-[#a39e93] hover:text-[#f5f2ea]'
                  }`}
                >
                  <span className="truncate pr-2">{cat.name}</span>
                  <span className="text-[11px] text-[#78746c] tabular-nums">{count}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Price Range */}
      <div className="pt-6 border-t border-white/[0.07]">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-[12px] font-semibold tracking-[0.14em] text-[#d4af37] uppercase">
            Max Price
          </h3>
          <span className="text-[13px] font-mono text-[#f5f2ea] tabular-nums font-medium">
            {formatPrice(maxPrice)}
          </span>
        </div>
        <input
          type="range"
          min={100}
          max={ceilingPrice}
          step={50}
          value={Math.min(maxPrice, ceilingPrice)}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="lux-range w-full"
          aria-label="Maximum price filter"
        />
        <div className="flex justify-between text-[11px] font-mono text-[#78746c] mt-2 tabular-nums">
          <span>{formatPrice(100)}</span>
          <span>{formatPrice(ceilingPrice)}</span>
        </div>
      </div>

      {/* Availability & Special Offers */}
      <div className="pt-6 border-t border-white/[0.07] space-y-3">
        <h3 className="text-[12px] font-semibold tracking-[0.14em] text-[#d4af37] uppercase">
          Availability
        </h3>
        <label className="flex items-center gap-2.5 text-[13px] text-[#c9c4b8] cursor-pointer">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="accent-[#d4af37] w-4 h-4 rounded"
          />
          In stock only
        </label>
        <label className="flex items-center gap-2.5 text-[13px] text-[#c9c4b8] cursor-pointer">
          <input
            type="checkbox"
            checked={offersOnly}
            onChange={(e) => setOffersOnly(e.target.checked)}
            className="accent-[#d4af37] w-4 h-4 rounded"
          />
          Special offers & markdowns
        </label>
      </div>

      {/* Brand */}
      {brands.length > 1 && (
        <div className="pt-6 border-t border-white/[0.07]">
          <h3 className="text-[12px] font-semibold tracking-[0.14em] text-[#d4af37] uppercase mb-3">
            House / Brand
          </h3>
          <div className="space-y-2.5 max-h-[200px] overflow-y-auto pr-1">
            {brands.map((brand) => (
              <label key={brand} className="flex items-center gap-2.5 text-[13px] text-[#c9c4b8] cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedBrands.includes(brand)}
                  onChange={() => toggleBrand(brand)}
                  className="accent-[#d4af37] w-4 h-4 rounded"
                />
                <span className="truncate">{brand}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Rating */}
      <div className="pt-6 border-t border-white/[0.07]">
        <h3 className="text-[12px] font-semibold tracking-[0.14em] text-[#d4af37] uppercase mb-3">
          Minimum Rating
        </h3>
        <div className="flex flex-col gap-1.5">
          {[0, 4.5, 4.8].map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => setMinRating(val)}
              className={`flex items-center justify-between px-3 py-2 rounded-[4px] text-[13px] transition-colors cursor-pointer ${
                minRating === val
                  ? 'bg-[#d4af37]/15 text-[#d4af37] border border-[#d4af37]/40'
                  : 'text-[#a39e93] border border-transparent hover:bg-white/[0.04]'
              }`}
            >
              <span>{val === 0 ? 'All Ratings' : `${val}+ Stars`}</span>
              {val > 0 && <Star className="w-3.5 h-3.5 text-[#d4af37]" fill="#d4af37" />}
            </button>
          ))}
        </div>
      </div>

      {/* Recently Viewed */}
      {recentlyViewedProducts.length > 0 && (
        <div className="pt-6 border-t border-white/[0.07]">
          <h3 className="text-[12px] font-semibold tracking-[0.14em] text-[#d4af37] uppercase mb-3.5">
            Recently Viewed
          </h3>
          <div className="space-y-3">
            {recentlyViewedProducts.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate({ page: 'product', id: item.id })}
                className="w-full flex items-center gap-3 text-left group cursor-pointer"
              >
                <div className="w-12 h-12 rounded-[4px] overflow-hidden shrink-0">
                  <ProductArtwork image={item.image} artworkKey={item.artworkKey} alt={item.name} />
                </div>
                <div className="min-w-0">
                  <p className="text-[12px] font-medium text-[#f5f2ea] truncate group-hover:text-[#d4af37]">
                    {item.name}
                  </p>
                  <p className="text-[12px] font-mono text-[#9e998e] tabular-nums">{formatPrice(item.price)}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="bg-[#090909] min-h-screen py-10 sm:py-14">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Header & Breadcrumb */}
        <div className="pb-8 border-b border-white/[0.07] mb-9">
          <div className="flex items-center gap-2 text-[12px] text-[#8d887e] mb-3">
            <button
              type="button"
              onClick={() => navigate({ page: 'home' })}
              className="hover:text-[#d4af37] cursor-pointer"
            >
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5" />
            <button
              type="button"
              onClick={() => navigate({ page: 'shop' })}
              className={`hover:text-[#d4af37] cursor-pointer ${!activeCategory ? 'text-[#d4af37]' : ''}`}
            >
              Catalog
            </button>
            {activeCategory && (
              <>
                <ChevronRight className="w-3.5 h-3.5" />
                <span className="text-[#d4af37]">{activeCategory.name}</span>
              </>
            )}
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-[36px] sm:text-[46px] font-semibold text-[#f5f2ea] leading-[1.06]">
                {activeCategory
                  ? activeCategory.name
                  : offersOnly
                  ? 'Special Offers'
                  : 'Universal Catalog'}
              </h1>
              <p className="text-[14px] text-[#9e998e] mt-2 max-w-[600px]">
                {activeCategory
                  ? activeCategory.description
                  : offersOnly
                  ? 'Limited seasonal markdowns across electronics, horology, fashion, beauty, and home living.'
                  : 'Browse all curated departments with live filtering by house, price, rating, and availability.'}
              </p>
            </div>
            <p className="text-[13px] text-[#9e998e] tabular-nums shrink-0">
              Showing {filteredProducts.length} {filteredProducts.length === 1 ? 'piece' : 'pieces'}
            </p>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-10">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block w-[250px] shrink-0">{filterSidebarContent}</aside>

          {/* Main Grid Area */}
          <div className="flex-1 min-w-0">
            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-7">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#8d887e] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Filter by product, brand, or material..."
                  className="w-full h-11 pl-10 pr-4 rounded-[5px] bg-[#141414] border border-white/10 focus:border-[#d4af37]/60 text-[13px] text-[#f5f2ea] placeholder:text-[#78746c] outline-none"
                />
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(true)}
                  className="lg:hidden inline-flex items-center gap-2 h-11 px-4 rounded-[5px] bg-[#141414] border border-white/10 text-[13px] text-[#f5f2ea] cursor-pointer"
                >
                  <SlidersHorizontal className="w-4 h-4 text-[#d4af37]" />
                  Filters
                </button>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  aria-label="Sort products"
                  className="h-11 px-3.5 rounded-[5px] bg-[#141414] border border-white/10 focus:border-[#d4af37]/60 text-[13px] text-[#f5f2ea] outline-none cursor-pointer"
                >
                  <option value="popular">Most Popular</option>
                  <option value="newest">Newest Arrivals</option>
                  <option value="rating">Highest Rated</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    title="Reset filters"
                    className="h-11 px-3 rounded-[5px] border border-white/10 text-[#b6b1a6] hover:text-[#d4af37] hover:border-[#d4af37]/40 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="p-14 text-center rounded-[8px] bg-[#141414] border border-white/[0.07]">
                <p className="font-display text-[28px] text-[#f5f2ea]">No matching pieces found</p>
                <p className="text-[14px] text-[#9e998e] mt-2">
                  Try widening your price limit, switching brands, or clearing active filters.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-6 px-6 py-2.5 rounded-[4px] gold-gradient-bg text-[#090909] text-[12px] font-semibold tracking-[0.08em] cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-black/75" onClick={() => setMobileFilterOpen(false)} />
          <div className="relative w-full max-w-[320px] h-full bg-[#0e0e0e] border-l border-white/10 p-6 overflow-y-auto animate-drawer-in">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-white/[0.08]">
              <h2 className="font-display text-[24px] font-semibold text-[#f5f2ea]">Filters</h2>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                aria-label="Close filters"
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#9e998e] hover:text-[#f5f2ea]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {filterSidebarContent}
            <button
              type="button"
              onClick={() => setMobileFilterOpen(false)}
              className="mt-8 w-full py-3 rounded-[4px] gold-gradient-bg text-[#090909] text-[12px] font-semibold tracking-[0.08em] uppercase cursor-pointer"
            >
              Show {filteredProducts.length} Results
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
