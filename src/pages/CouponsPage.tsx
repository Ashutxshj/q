import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Lock,
  Sparkles,
  Tag,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { CouponEvaluation } from '../types/store';
import { formatINR, formatShortDateIN } from '../utils/format';

export const CouponsPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    bagCount,
    breakdown,
    couponEvaluations,
    bestCouponCode,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
  } = useStore();

  const [manualCode, setManualCode] = useState('');
  const [manualError, setManualError] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [expandedTerms, setExpandedTerms] = useState<Record<string, boolean>>({});

  const availableCoupons = couponEvaluations.filter((ev) => ev.available);
  const unavailableCoupons = couponEvaluations.filter((ev) => !ev.available);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyCoupon(manualCode);
    if (!res.ok) {
      setManualError(res.message);
      return;
    }
    setManualError(null);
    navigate('/bag');
  };

  const handleApplyCard = (code: string) => {
    const res = applyCoupon(code);
    if (res.ok) {
      navigate('/bag');
    } else {
      setManualError(res.message);
    }
  };

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      window.setTimeout(() => setCopiedCode(null), 1800);
    } catch {
      setManualCode(code);
    }
  };

  const toggleTerms = (code: string) => {
    setExpandedTerms((prev) => ({ ...prev, [code]: !prev[code] }));
  };

  const renderCouponCard = (ev: CouponEvaluation, isAvailable: boolean) => {
    const { coupon, discountAmount, reason } = ev;
    const isBest = isAvailable && coupon.code === bestCouponCode;
    const isCurrentlyApplied = appliedCoupon?.code === coupon.code;
    const isTermsOpen = Boolean(expandedTerms[coupon.code]);

    return (
      <article
        key={coupon.code}
        className={`border border-[#121210] p-5 sm:p-6 transition-colors ${
          isAvailable ? 'bg-[#faf8f3]' : 'bg-[#ebe6da]/75 opacity-85'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex-1">
            {/* Code Pill + Best Offer / Applied Tag */}
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`inline-flex items-center gap-1.5 border border-dashed border-[#121210] px-3 py-1 font-mono-tech text-xs font-bold tracking-[0.12em] ${
                  isAvailable ? 'bg-[#e8ff42] text-[#121210]' : 'bg-[#f3f0e8] text-[#57554d]'
                }`}
              >
                <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                {coupon.code}
              </span>

              <button
                type="button"
                onClick={() => handleCopy(coupon.code)}
                aria-label={`Copy coupon code ${coupon.code}`}
                className="min-h-[36px] inline-flex items-center gap-1 px-2.5 border border-[#121210]/20 bg-[#f3f0e8] font-mono-tech text-[10px] uppercase tracking-[0.1em] hover:border-[#121210] transition-colors"
              >
                {copiedCode === coupon.code ? (
                  <>
                    <Check className="h-3 w-3 text-[#1b6e35]" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    <span>Copy</span>
                  </>
                )}
              </button>

              {isBest && (
                <span className="inline-flex items-center gap-1 bg-[#2449d8] text-[#ffffff] px-2.5 py-1 font-mono-tech text-[10px] uppercase tracking-[0.1em]">
                  <Sparkles className="h-3 w-3 text-[#e8ff42]" />
                  Best Offer · Save {formatINR(discountAmount)}
                </span>
              )}

              {isCurrentlyApplied && (
                <span className="inline-flex items-center gap-1 bg-[#1b6e35] text-[#ffffff] px-2.5 py-1 font-mono-tech text-[10px] uppercase tracking-[0.1em]">
                  <Check className="h-3 w-3" />
                  Applied
                </span>
              )}
            </div>

            <h3 className="mt-3 text-lg sm:text-xl font-extrabold tracking-[-0.02em] text-[#121210]">
              {coupon.title}
            </h3>
            <p className="mt-1 text-sm text-[#57554d]">{coupon.description}</p>

            {/* Metadata Row */}
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono-tech text-[11px] uppercase tracking-[0.08em] text-[#57554d]">
              <span>Min. Order: {formatINR(coupon.minOrder)}</span>
              <span>Expires: {formatShortDateIN(coupon.expiryDate)}</span>
              {coupon.requiredCategory && (
                <span>Category: {coupon.requiredCategory}</span>
              )}
            </div>

            {/* Unavailable Reason Banner */}
            {!isAvailable && reason && (
              <div className="mt-3 inline-flex items-center gap-2 border border-[#c62828]/35 bg-[#fdecec] px-3 py-1.5 text-xs font-semibold text-[#c62828]">
                <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{reason}</span>
              </div>
            )}

            {/* Expand/Collapse Terms Accordion */}
            <div className="mt-3">
              <button
                type="button"
                onClick={() => toggleTerms(coupon.code)}
                aria-expanded={isTermsOpen}
                className="min-h-[36px] inline-flex items-center gap-1 font-mono-tech text-[11px] uppercase tracking-[0.1em] text-[#2449d8] hover:underline"
              >
                <span>{isTermsOpen ? 'Hide Terms' : 'View Terms'}</span>
                {isTermsOpen ? (
                  <ChevronUp className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
              </button>

              {isTermsOpen && (
                <ul className="mt-2 space-y-1 border-l-2 border-[#121210]/25 pl-3 text-xs text-[#57554d]">
                  {coupon.terms.map((term, i) => (
                    <li key={i}>{term}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Action Column */}
          <div className="sm:text-right flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
            {isAvailable && (
              <span className="font-mono-tech text-xs font-semibold text-[#1b6e35]">
                Saves {formatINR(discountAmount)}
              </span>
            )}

            {isCurrentlyApplied ? (
              <button
                type="button"
                onClick={removeCoupon}
                className="min-h-[44px] px-5 py-2 border border-[#c62828] bg-[#fdecec] text-[#c62828] text-xs font-bold uppercase tracking-[0.08em] hover:bg-[#c62828] hover:text-[#ffffff] transition-colors"
              >
                Remove
              </button>
            ) : (
              <button
                type="button"
                disabled={!isAvailable}
                onClick={() => handleApplyCard(coupon.code)}
                className={`min-h-[44px] px-5 py-2 text-xs font-bold uppercase tracking-[0.08em] transition-colors ${
                  isAvailable
                    ? 'bg-[#121210] text-[#e8ff42] hover:bg-[#2449d8] hover:text-[#ffffff]'
                    : 'border border-[#121210]/20 bg-[#f3f0e8] text-[#78756b] cursor-not-allowed'
                }`}
              >
                {isAvailable ? 'Apply Coupon' : 'Locked'}
              </button>
            )}
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="mx-auto max-w-[1120px] px-4 sm:px-6 lg:px-10 py-8 sm:py-12">
      {/* Header */}
      <div className="border-b border-[#121210]/20 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#57554d]">
            03 / APPLY A PROMO CODE
          </p>
          <h1 className="mt-2 text-4xl sm:text-6xl font-black display-hero">
            Unlock{' '}
            <span className="font-serif-editorial font-light text-[#2449d8]">deals.</span>
          </h1>
          <p className="mt-3 text-sm text-[#57554d]">
            Bag subtotal:{' '}
            <strong className="font-mono-tech text-[#121210]">
              {formatINR(breakdown.itemSubtotal)}
            </strong>{' '}
            ({bagCount} {bagCount === 1 ? 'item' : 'items'}) · One coupon per order.
          </p>
        </div>

        <Link
          to="/bag"
          className="min-h-[44px] inline-flex items-center gap-2 border border-[#121210] bg-[#faf8f3] px-4 py-2 font-mono-tech text-[11px] uppercase tracking-[0.12em] hover:bg-[#e8ff42] transition-colors self-start sm:self-end"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Bag</span>
        </Link>
      </div>

      {/* Manual Code Entry */}
      <section aria-label="Enter coupon code manually" className="mt-7 surface-raised p-5 sm:p-6">
        <form onSubmit={handleManualSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <label htmlFor="manual-coupon-input" className="sr-only">
              Enter coupon code
            </label>
            <input
              id="manual-coupon-input"
              type="text"
              value={manualCode}
              onChange={(e) => {
                setManualCode(e.target.value.toUpperCase());
                if (manualError) setManualError(null);
              }}
              placeholder="ENTER CODE (E.G. STUDIO15, QUICK200)"
              className="surface-inset w-full min-h-[48px] px-4 py-3 font-mono-tech text-sm uppercase tracking-[0.1em] text-[#121210] placeholder:text-[#78756b]"
            />
          </div>
          <button
            type="submit"
            className="min-h-[48px] px-7 py-3 bg-[#2449d8] text-[#ffffff] text-sm font-bold uppercase tracking-[0.06em] hover:bg-[#1b38ad] transition-colors shrink-0"
          >
            Apply Code
          </button>
        </form>

        {manualError && (
          <div
            role="alert"
            className="mt-3 flex items-center gap-2 border border-[#c62828]/40 bg-[#fdecec] px-3.5 py-2.5 text-xs font-semibold text-[#c62828]"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{manualError}</span>
          </div>
        )}
      </section>

      {/* Available Coupons */}
      <section aria-label="Available coupons" className="mt-9">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-mono-tech text-xs uppercase tracking-[0.14em] text-[#121210] font-medium">
            AVAILABLE FOR YOUR BAG ({availableCoupons.length})
          </h2>
          {bagCount === 0 && (
            <Link
              to="/"
              className="font-mono-tech text-[11px] uppercase tracking-[0.1em] text-[#2449d8] hover:underline"
            >
              Add items first →
            </Link>
          )}
        </div>

        {availableCoupons.length === 0 ? (
          <div className="border border-dashed border-[#121210]/35 bg-[#faf8f3] p-6 text-sm text-[#57554d]">
            No coupons are unlocked for your current bag yet. See the requirements below to
            unlock instant savings.
          </div>
        ) : (
          <div className="space-y-4">
            {availableCoupons.map((ev) => renderCouponCard(ev, true))}
          </div>
        )}
      </section>

      {/* Unavailable Coupons */}
      {unavailableCoupons.length > 0 && (
        <section aria-label="Unavailable coupons" className="mt-10">
          <h2 className="font-mono-tech text-xs uppercase tracking-[0.14em] text-[#57554d] mb-4">
            UNAVAILABLE RIGHT NOW ({unavailableCoupons.length})
          </h2>
          <div className="space-y-4">
            {unavailableCoupons.map((ev) => renderCouponCard(ev, false))}
          </div>
        </section>
      )}
    </div>
  );
};
