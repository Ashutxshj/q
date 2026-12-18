import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Bookmark,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { ProductImage } from '../components/ProductImage';
import { VariantSheet } from '../components/VariantSheet';
import { useStore } from '../context/StoreContext';
import { PRODUCTS } from '../data/products';
import type { Category, Product, SortOption } from '../types/store';
import { formatINR } from '../utils/format';
import { getDiscountPercent } from '../utils/pricing';

type PriceFilter = 'all' | 'under-1500' | '1500-4999' | '5000-plus';

const CATEGORIES: Array<'All' | Category> = ['All', 'Audio', 'Desk & Tech', 'Apparel', 'Objects'];

export const ProductListingPage: React.FC = () => {
  const { bag, bagCount, wishlist, toggleWishlist } = useStore();

  const [selectedCategory, setSelectedCategory] = useState<'All' | Category>('All');
  const [priceFilter, setPriceFilter] = useState<PriceFilter>('all');
  const [onlySaved, setOnlySaved] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [isLoading, setIsLoading] = useState(true);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setIsLoading(false), 380);
    return () => window.clearTimeout(timer);
  }, []);

  const triggerReloadPreview = () => {
    setIsLoading(true);
    window.setTimeout(() => setIsLoading(false), 550);
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = PRODUCTS.filter((product) => {
      if (selectedCategory !== 'All' && product.category !== selectedCategory) return false;
      if (onlySaved && !wishlist.includes(product.id)) return false;

      if (priceFilter === 'under-1500' && product.price >= 1500) return false;
      if (priceFilter === '1500-4999' && (product.price < 1500 || product.price > 4999)) {
        return false;
      }
      if (priceFilter === '5000-plus' && product.price < 5000) return false;

      if (q) {
        const hay = `${product.name} ${product.brand} ${product.category} ${product.tagline}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (sortBy === 'discount-desc') {
      return [...list].sort(
        (a, b) => getDiscountPercent(b.mrp, b.price) - getDiscountPercent(a.mrp, a.price)
      );
    }
    return list;
  }, [onlySaved, priceFilter, searchQuery, selectedCategory, sortBy, wishlist]);

  const resetFilters = () => {
    setSelectedCategory('All');
    setPriceFilter('all');
    setOnlySaved(false);
    setSearchQuery('');
    setSortBy('featured');
  };

  const getProductBagQty = (productId: string) =>
    bag
      .filter((item) => item.productId === productId)
      .reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-8 sm:py-12">
      {/* Editorial Hero Header */}
      <section className="relative border-b border-[#121210]/20 pb-8 sm:pb-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-3xl">
            <p className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#57554d]">
              01 / OBJECTS FOR MAKERS &amp; NIGHT OWLS
            </p>
            <h1 className="mt-3 text-[44px] sm:text-[64px] lg:text-[76px] font-black display-hero text-[#121210]">
              Curated{' '}
              <span className="font-serif-editorial font-light text-[#2449d8]">
                studio drops.
              </span>
            </h1>
            <p className="mt-4 max-w-xl text-sm sm:text-base leading-relaxed text-[#57554d]">
              Tactile hardware, acoustic gear, heavy textiles, and desk objects — priced in
              INR with instant variant picks and free delivery above ₹999.
            </p>
          </div>

          <div className="flex items-center gap-4 self-start lg:self-end">
            {/* Tilted Acid Stamp inspired by reference portfolio */}
            <div className="hidden sm:flex h-[96px] w-[96px] shrink-0 -rotate-9 flex-col items-center justify-center rounded-full border border-[#121210] bg-[#e8ff42] text-center font-mono-tech text-[9px] font-medium uppercase leading-tight tracking-[0.1em] shadow-[4px_4px_0_#121210]">
              <span>ISSUE 04</span>
              <span className="my-0.5 text-[11px] font-bold">{PRODUCTS.length} ITEMS</span>
              <span>FREE ₹999+</span>
            </div>

            {bagCount > 0 && (
              <Link
                to="/bag"
                className="min-h-[48px] inline-flex items-center gap-2.5 bg-[#121210] text-[#f3f0e8] px-5 py-3 text-sm font-semibold hover:bg-[#2449d8] transition-colors"
              >
                <span>View Bag ({bagCount})</span>
                <ArrowUpRight className="h-4 w-4 text-[#e8ff42]" />
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Filter & Sort Controls */}
      <section aria-label="Filter and sort products" className="py-6 border-b border-[#121210]/20">
        <div className="flex flex-col gap-4">
          {/* Top Row: Category Pills + Search */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {CATEGORIES.map((category) => {
                const active = selectedCategory === category && !onlySaved;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(category);
                      setOnlySaved(false);
                    }}
                    className={`min-h-[44px] px-4 py-2 border font-mono-tech text-[11px] uppercase tracking-[0.11em] transition-colors ${
                      active
                        ? 'border-[#121210] bg-[#121210] text-[#e8ff42]'
                        : 'border-[#121210]/25 bg-[#faf8f3] text-[#121210] hover:border-[#121210]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setOnlySaved((v) => !v)}
                className={`min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 border font-mono-tech text-[11px] uppercase tracking-[0.11em] transition-colors ${
                  onlySaved
                    ? 'border-[#121210] bg-[#2449d8] text-[#ffffff]'
                    : 'border-[#121210]/25 bg-[#faf8f3] text-[#121210] hover:border-[#121210]'
                }`}
              >
                <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Saved ({wishlist.length})</span>
              </button>
            </div>

            {/* Search Input */}
            <div className="relative w-full lg:w-80">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#57554d]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search gear, brand, category..."
                aria-label="Search products"
                className="surface-inset w-full min-h-[44px] pl-10 pr-10 py-2 text-sm text-[#121210] placeholder:text-[#78756b]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] inline-flex items-center justify-center text-[#57554d] hover:text-[#121210]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Second Row: Price Band + Sort + Skeleton Trigger */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#57554d] mr-1">
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                Price:
              </span>
              {(
                [
                  { id: 'all', label: 'Any' },
                  { id: 'under-1500', label: 'Under ₹1,500' },
                  { id: '1500-4999', label: '₹1,500–₹4,999' },
                  { id: '5000-plus', label: '₹5,000+' },
                ] as Array<{ id: PriceFilter; label: string }>
              ).map((band) => {
                const active = priceFilter === band.id;
                return (
                  <button
                    key={band.id}
                    type="button"
                    onClick={() => setPriceFilter(band.id)}
                    className={`min-h-[38px] px-3 py-1.5 border text-xs font-medium transition-colors ${
                      active
                        ? 'border-[#121210] bg-[#e8ff42] text-[#121210]'
                        : 'border-[#121210]/20 bg-transparent text-[#57554d] hover:border-[#121210] hover:text-[#121210]'
                    }`}
                  >
                    {band.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3">
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.1em] text-[#57554d]">
                {filteredProducts.length} {filteredProducts.length === 1 ? 'RESULT' : 'RESULTS'}
              </span>

              <label className="inline-flex items-center gap-2">
                <span className="sr-only">Sort products</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  aria-label="Sort products"
                  className="surface-inset min-h-[44px] px-3 py-2 text-xs font-semibold text-[#121210]"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="discount-desc">Discount: Highest First</option>
                </select>
              </label>

              <button
                type="button"
                onClick={triggerReloadPreview}
                title="Preview skeleton loading state"
                aria-label="Refresh catalogue"
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center border border-[#121210]/25 bg-[#faf8f3] hover:bg-[#e8ff42] transition-colors"
              >
                <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Product Grid / Loading Skeletons / Empty State */}
      <section aria-label="Product catalogue" className="mt-8">
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-[#121210]/20">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="border-r border-b border-[#121210]/20 bg-[#faf8f3] p-5 flex flex-col gap-4"
              >
                <div className="flex justify-between">
                  <div className="skeleton-box h-3 w-24" />
                  <div className="skeleton-box h-6 w-6" />
                </div>
                <div className="skeleton-box aspect-[4/3] w-full" />
                <div className="skeleton-box h-3 w-20" />
                <div className="skeleton-box h-6 w-3/4" />
                <div className="skeleton-box h-4 w-1/2" />
                <div className="mt-2 flex items-center justify-between">
                  <div className="skeleton-box h-6 w-28" />
                  <div className="skeleton-box h-11 w-32" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="surface-raised p-10 sm:p-16 text-center">
            <p className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#57554d]">
              00 / EMPTY RESULTS
            </p>
            <h2 className="mt-3 text-3xl sm:text-4xl font-black tracking-[-0.03em]">
              Nothing matched those{' '}
              <span className="font-serif-editorial font-light text-[#2449d8]">filters.</span>
            </h2>
            <p className="mt-3 text-sm text-[#57554d] max-w-md mx-auto">
              Try clearing your search query or switching back to all studio categories.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 min-h-[48px] inline-flex items-center gap-2 bg-[#121210] text-[#e8ff42] px-6 py-3 text-sm font-semibold hover:bg-[#2449d8] hover:text-[#ffffff] transition-colors"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-[#121210]/25">
            {filteredProducts.map((product) => {
              const discountPct = getDiscountPercent(product.mrp, product.price);
              const isWishlisted = wishlist.includes(product.id);
              const qtyInBag = getProductBagQty(product.id);

              return (
                <article
                  key={product.id}
                  className="group border-r border-b border-[#121210]/25 bg-[#faf8f3] p-5 sm:p-6 flex flex-col justify-between transition-colors hover:bg-[#ffffff]"
                >
                  <div>
                    {/* Card Header Meta */}
                    <div className="flex items-center justify-between gap-2 mb-3.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-mono-tech text-[10px] uppercase tracking-[0.13em] text-[#57554d] truncate">
                          {product.indexLabel} / {product.category}
                        </span>
                        {product.badge && (
                          <span className="border border-[#121210] bg-[#e8ff42] px-1.5 py-0.5 font-mono-tech text-[9px] font-medium uppercase tracking-[0.08em] shrink-0">
                            {product.badge}
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleWishlist(product.id)}
                        aria-label={
                          isWishlisted
                            ? `Remove ${product.name} from saved`
                            : `Save ${product.name} to wishlist`
                        }
                        aria-pressed={isWishlisted}
                        className={`min-h-[44px] min-w-[44px] inline-flex items-center justify-center border transition-colors ${
                          isWishlisted
                            ? 'border-[#121210] bg-[#121210] text-[#e8ff42]'
                            : 'border-transparent text-[#57554d] hover:border-[#121210]/25 hover:text-[#121210]'
                        }`}
                      >
                        <Bookmark
                          className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`}
                        />
                      </button>
                    </div>

                    {/* Product Thumbnail with Text-in-a-Box Discount Badge */}
                    <button
                      type="button"
                      onClick={() => setActiveProduct(product)}
                      className="relative block w-full text-left border border-[#121210]/15 overflow-hidden focus-visible:outline-2"
                      aria-label={`Inspect variants for ${product.name}`}
                    >
                      <ProductImage
                        images={product.images}
                        alt={product.name}
                        className="aspect-[4/3] w-full"
                      />
                      <span className="absolute bottom-2.5 left-2.5 bg-[#121210] text-[#e8ff42] px-2 py-1 font-mono-tech text-[10px] font-medium uppercase tracking-[0.1em]">
                        {discountPct}% OFF
                      </span>
                      {qtyInBag > 0 && (
                        <span className="absolute top-2.5 right-2.5 bg-[#2449d8] text-[#ffffff] px-2 py-1 font-mono-tech text-[10px] uppercase tracking-[0.1em]">
                          {qtyInBag} IN BAG
                        </span>
                      )}
                    </button>

                    {/* Copy Hierarchy */}
                    <div className="mt-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#2449d8] font-medium">
                          {product.brand}
                        </span>
                        <span className="font-mono-tech text-[10px] text-[#78756b]">
                          {product.variants.length}{' '}
                          {product.variantType.toLowerCase()}
                          {product.variants.length > 1 ? 's' : ''}
                        </span>
                      </div>

                      <h2 className="mt-1 text-lg sm:text-xl font-extrabold tracking-[-0.025em] text-[#121210]">
                        {product.name}
                      </h2>

                      <p className="mt-1 text-xs sm:text-sm text-[#57554d] line-clamp-1">
                        {product.tagline}
                      </p>

                      {/* Variant Swatch/Option Preview */}
                      <div className="mt-3 flex items-center gap-1.5 flex-wrap">
                        {product.variants.map((v) =>
                          v.swatch ? (
                            <span
                              key={v.id}
                              title={v.label}
                              className="h-3.5 w-3.5 rounded-full border border-[#121210]/40"
                              style={{ backgroundColor: v.swatch }}
                            />
                          ) : (
                            <span
                              key={v.id}
                              className="border border-[#121210]/20 bg-[#f3f0e8] px-1.5 py-0.5 font-mono-tech text-[9px] text-[#57554d]"
                            >
                              {v.label}
                            </span>
                          )
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Pricing + Add Action Row */}
                  <div className="mt-5 pt-4 border-t border-[#121210]/15 flex items-center justify-between gap-3">
                    <div>
                      <div className="flex items-baseline gap-2">
                        <span className="text-xl font-black tracking-[-0.02em] text-[#121210]">
                          {formatINR(product.price)}
                        </span>
                        <span className="text-xs text-[#78756b] line-through">
                          {formatINR(product.mrp)}
                        </span>
                      </div>
                      <span className="font-mono-tech text-[10px] text-[#1b6e35]">
                        Save {formatINR(product.mrp - product.price)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveProduct(product)}
                      className="min-h-[44px] inline-flex items-center gap-2.5 border border-[#121210] bg-[#f3f0e8] pl-4 pr-2 py-1.5 text-xs font-bold uppercase tracking-[0.06em] hover:bg-[#121210] hover:text-[#e8ff42] transition-colors"
                    >
                      <span>{qtyInBag > 0 ? 'Add More' : 'Add to Bag'}</span>
                      <span className="arrow-circle h-7 w-7 rounded-full border border-[#121210] bg-[#faf8f3] text-[#121210] inline-flex items-center justify-center">
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Bottom Nudge Banner when bag has items */}
      {bagCount > 0 && (
        <div className="mt-10 border border-[#121210] bg-[#2449d8] text-[#ffffff] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Sparkles className="h-5 w-5 text-[#e8ff42] shrink-0" />
            <div>
              <p className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#e8ff42]">
                READY FOR STEP 02
              </p>
              <p className="text-base font-bold">
                {bagCount} {bagCount === 1 ? 'item' : 'items'} waiting in your bag.
              </p>
            </div>
          </div>
          <Link
            to="/bag"
            className="min-h-[48px] inline-flex items-center justify-center gap-2 bg-[#e8ff42] text-[#121210] px-6 py-3 text-sm font-black uppercase tracking-[0.05em] hover:bg-[#ffffff] transition-colors"
          >
            <span>Proceed to Bag</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      )}

      {/* Variant Quick-Add Sheet */}
      <VariantSheet
        key={activeProduct?.id ?? 'closed'}
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
      />
    </div>
  );
};
