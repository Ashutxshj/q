import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Bookmark, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { PriceSummaryPanel } from '../components/PriceSummaryPanel';
import { ProductImage } from '../components/ProductImage';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/format';
import { getDiscountPercent } from '../utils/pricing';

export const BagPage: React.FC = () => {
  const {
    bagLines,
    bagCount,
    breakdown,
    updateQuantity,
    removeFromBag,
    changeBagVariant,
    moveToWishlist,
  } = useStore();

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-8 sm:py-12 pb-28 lg:pb-14">
      {/* Page Header */}
      <div className="border-b border-[#121210]/20 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#57554d]">
            02 / REVIEW YOUR SELECTION
          </p>
          <h1 className="mt-2 text-4xl sm:text-6xl font-black display-hero">
            Your{' '}
            <span className="font-serif-editorial font-light text-[#2449d8]">bag.</span>
          </h1>
        </div>
        <Link
          to="/"
          className="min-h-[44px] inline-flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#121210] hover:underline underline-offset-4 self-start sm:self-end"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Continue Shopping</span>
        </Link>
      </div>

      {/* Empty Bag State */}
      {bagLines.length === 0 ? (
        <section className="mt-10 surface-raised p-8 sm:p-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#121210] bg-[#e8ff42]">
            <ShoppingBag className="h-7 w-7 text-[#121210]" />
          </div>
          <p className="mt-6 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#57554d]">
            BAG IS CURRENTLY EMPTY
          </p>
          <h2 className="mt-2 text-3xl sm:text-4xl font-black tracking-[-0.03em]">
            Nothing in your{' '}
            <span className="font-serif-editorial font-light text-[#2449d8]">studio bag.</span>
          </h2>
          <p className="mt-3 text-sm text-[#57554d] max-w-md mx-auto">
            Add headphones, mechanical keyboards, hoodies, or studio objects from the
            catalogue. Orders above ₹999 ship free.
          </p>
          <Link
            to="/"
            className="mt-7 min-h-[48px] inline-flex items-center gap-2.5 bg-[#121210] text-[#e8ff42] px-7 py-3 text-sm font-bold uppercase tracking-[0.06em] hover:bg-[#2449d8] hover:text-[#ffffff] transition-colors"
          >
            <span>Explore Catalogue</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </section>
      ) : (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Bag Items List */}
          <div className="lg:col-span-7 border-t border-l border-r border-[#121210]/25 bg-[#faf8f3]">
            {bagLines.map(({ product, variant, quantity }) => {
              const discountPct = getDiscountPercent(product.mrp, product.price);
              return (
                <article
                  key={`${product.id}-${variant.id}`}
                  className="border-b border-[#121210]/25 p-4 sm:p-6 flex flex-col sm:flex-row gap-4 sm:gap-5"
                >
                  {/* Thumbnail */}
                  <div className="w-full sm:w-32 aspect-[4/3] sm:aspect-square shrink-0 border border-[#121210]/15 overflow-hidden bg-[#ebe6da]">
                    <ProductImage
                      images={product.images}
                      alt={product.name}
                      enableHoverSwap={false}
                      className="h-full w-full"
                    />
                  </div>

                  {/* Item Details */}
                  <div className="flex-1 flex flex-col justify-between gap-4">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                      <div>
                        <span className="font-mono-tech text-[10px] uppercase tracking-[0.13em] text-[#2449d8] font-medium">
                          {product.brand} · {product.category}
                        </span>
                        <h2 className="mt-0.5 text-lg font-extrabold tracking-[-0.02em] text-[#121210]">
                          {product.name}
                        </h2>
                      </div>

                      <div className="sm:text-right shrink-0">
                        <div className="text-lg font-black font-mono-tech">
                          {formatINR(product.price * quantity)}
                        </div>
                        <div className="flex sm:justify-end items-center gap-2 text-xs">
                          <span className="text-[#78756b] line-through">
                            {formatINR(product.mrp * quantity)}
                          </span>
                          <span className="text-[#1b6e35] font-semibold">
                            {discountPct}% off
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Variant Change + Quantity Stepper */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <label className="inline-flex items-center gap-2">
                        <span className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#57554d]">
                          {product.variantType}:
                        </span>
                        <select
                          value={variant.id}
                          onChange={(e) =>
                            changeBagVariant(product.id, variant.id, e.target.value)
                          }
                          aria-label={`Change ${product.variantType} for ${product.name}`}
                          className="surface-inset min-h-[44px] px-3 py-1.5 text-xs font-semibold text-[#121210]"
                        >
                          {product.variants.map((v) => (
                            <option key={v.id} value={v.id} disabled={!v.inStock}>
                              {v.label}
                            </option>
                          ))}
                        </select>
                      </label>

                      <div className="inline-flex items-center border border-[#121210] bg-[#f3f0e8]">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(product.id, variant.id, quantity - 1)
                          }
                          aria-label={`Decrease quantity of ${product.name}`}
                          className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center hover:bg-[#e8ff42] transition-colors"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span
                          className="min-w-[38px] text-center font-mono-tech text-sm font-semibold"
                          aria-label={`Quantity ${quantity}`}
                        >
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(product.id, variant.id, quantity + 1)
                          }
                          disabled={quantity >= 10}
                          aria-label={`Increase quantity of ${product.name}`}
                          className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center hover:bg-[#e8ff42] transition-colors disabled:opacity-40"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {/* Item Utility Actions */}
                    <div className="flex flex-wrap items-center gap-3 border-t border-[#121210]/10 pt-3">
                      <button
                        type="button"
                        onClick={() => moveToWishlist(product.id, variant.id)}
                        className="min-h-[40px] inline-flex items-center gap-1.5 px-2.5 text-xs font-medium text-[#57554d] hover:text-[#121210] hover:bg-[#ebe6da] transition-colors"
                      >
                        <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Move to saved</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => removeFromBag(product.id, variant.id)}
                        className="min-h-[40px] inline-flex items-center gap-1.5 px-2.5 text-xs font-medium text-[#c62828] hover:bg-[#fdecec] transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Right: Sticky Desktop Price Breakdown + Primary CTA */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24 flex flex-col gap-4">
            <PriceSummaryPanel showCouponLink={true} />

            <Link
              to="/checkout"
              className="hidden lg:flex w-full min-h-[54px] bg-[#2449d8] text-[#ffffff] px-6 py-4 items-center justify-between text-base font-bold hover:bg-[#1b38ad] transition-colors shadow-[4px_4px_0_#121210]"
            >
              <span>Proceed to Checkout ({bagCount})</span>
              <span className="font-mono-tech">{formatINR(breakdown.payable)} →</span>
            </Link>

            <p className="hidden lg:block font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#57554d] text-center">
              NEXT: DELIVERY ADDRESS &amp; PAYMENT OPTIONS
            </p>
          </aside>
        </div>
      )}

      {/* Mobile Sticky Bottom Checkout Bar (Fitts's Law Thumb Zone) */}
      {bagLines.length > 0 && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-[#121210] bg-[#f3f0e8] px-4 py-3 shadow-[0_-4px_16px_rgba(18,18,16,0.1)]">
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#57554d]">
                TOTAL PAYABLE
              </div>
              <div className="text-lg font-black font-mono-tech">
                {formatINR(breakdown.payable)}
              </div>
            </div>
            <Link
              to="/checkout"
              className="min-h-[48px] flex-1 max-w-[230px] bg-[#2449d8] text-[#ffffff] px-5 py-3 flex items-center justify-center gap-2 text-sm font-bold hover:bg-[#1b38ad] transition-colors"
            >
              <span>Checkout</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};
