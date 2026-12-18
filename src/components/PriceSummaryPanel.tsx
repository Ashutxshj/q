import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Tag, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/format';

interface PriceSummaryPanelProps {
  showCouponLink?: boolean;
  compact?: boolean;
}

export const PriceSummaryPanel: React.FC<PriceSummaryPanelProps> = ({
  showCouponLink = true,
  compact = false,
}) => {
  const { breakdown, appliedCoupon, appliedCouponEvaluation, removeCoupon, bagCount } =
    useStore();

  const freeProgress = Math.min(
    100,
    Math.round((breakdown.itemSubtotal / breakdown.freeDeliveryThreshold) * 100)
  );

  return (
    <div className="surface-raised p-5 sm:p-6">
      <div className="flex items-center justify-between border-b border-[#121210]/15 pb-3.5">
        <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#57554d]">
          PRICE BREAKDOWN ({bagCount} {bagCount === 1 ? 'ITEM' : 'ITEMS'})
        </span>
        {breakdown.totalSavings > 0 && (
          <span className="inline-flex items-center gap-1 bg-[#e8ff42] border border-[#121210] px-2 py-0.5 font-mono-tech text-[10px] font-medium uppercase tracking-[0.08em]">
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            Save {formatINR(breakdown.totalSavings)}
          </span>
        )}
      </div>

      {/* Free Delivery Progress Bar */}
      {breakdown.itemSubtotal > 0 && (
        <div className="mt-4 border border-[#121210]/15 bg-[#f3f0e8] p-3">
          <div className="flex items-center gap-2 text-xs font-medium">
            <Truck className="h-4 w-4 text-[#2449d8] shrink-0" aria-hidden="true" />
            {breakdown.amountForFreeDelivery > 0 ? (
              <span>
                Add{' '}
                <strong className="text-[#2449d8]">
                  {formatINR(breakdown.amountForFreeDelivery)}
                </strong>{' '}
                more for free delivery
              </span>
            ) : (
              <span className="text-[#1b6e35] font-semibold">
                Unlocked FREE delivery (orders {formatINR(breakdown.freeDeliveryThreshold)}+)
              </span>
            )}
          </div>
          <div className="mt-2 h-1.5 w-full bg-[#121210]/10 overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                breakdown.amountForFreeDelivery === 0 ? 'bg-[#1b6e35]' : 'bg-[#2449d8]'
              }`}
              style={{ width: `${freeProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* Breakdown Line Items */}
      <dl className={`mt-4 space-y-2.5 text-sm ${compact ? 'text-[13px]' : ''}`}>
        <div className="flex items-center justify-between">
          <dt className="text-[#57554d]">Total MRP</dt>
          <dd className="font-mono-tech">{formatINR(breakdown.totalMrp)}</dd>
        </div>

        <div className="flex items-center justify-between">
          <dt className="text-[#57554d]">Discount on MRP</dt>
          <dd className="font-mono-tech text-[#1b6e35] font-medium">
            {formatINR(-breakdown.productDiscount)}
          </dd>
        </div>

        <div className="flex items-center justify-between">
          <dt className="text-[#57554d] flex items-center gap-1.5">
            <span>Coupon discount</span>
            {appliedCoupon && (
              <span className="border border-[#121210]/30 bg-[#e8ff42] px-1.5 py-0.5 font-mono-tech text-[10px] text-[#121210]">
                {appliedCoupon.code}
              </span>
            )}
          </dt>
          <dd
            className={`font-mono-tech ${
              breakdown.couponDiscount > 0 ? 'text-[#1b6e35] font-medium' : 'text-[#78756b]'
            }`}
          >
            {breakdown.couponDiscount > 0
              ? formatINR(-breakdown.couponDiscount)
              : formatINR(0)}
          </dd>
        </div>

        {appliedCoupon && appliedCouponEvaluation && !appliedCouponEvaluation.available && (
          <div className="border border-[#c62828]/40 bg-[#fdecec] px-3 py-2 text-xs text-[#c62828] flex items-center justify-between gap-2">
            <span>
              <strong>{appliedCoupon.code}</strong> paused:{' '}
              {appliedCouponEvaluation.reason}
            </span>
            <button
              type="button"
              onClick={removeCoupon}
              className="underline font-semibold shrink-0"
            >
              Remove
            </button>
          </div>
        )}

        <div className="flex items-center justify-between">
          <dt className="text-[#57554d]">Delivery fee</dt>
          <dd className="font-mono-tech">
            {breakdown.deliveryFee === 0 ? (
              <span className="text-[#1b6e35] font-semibold">FREE</span>
            ) : (
              formatINR(breakdown.deliveryFee)
            )}
          </dd>
        </div>

        <div className="border-t border-[#121210] pt-3 mt-3 flex items-baseline justify-between">
          <dt className="text-base font-black tracking-tight">Amount Payable</dt>
          <dd className="text-xl font-black font-mono-tech tracking-tight">
            {formatINR(breakdown.payable)}
          </dd>
        </div>
      </dl>

      {breakdown.totalSavings > 0 && (
        <div className="mt-4 border border-[#121210] bg-[#e8ff42]/70 px-3.5 py-2.5 text-xs font-semibold text-[#121210]">
          You&apos;re saving {formatINR(breakdown.totalSavings)} on this order
          {breakdown.deliveryFee === 0 && breakdown.itemSubtotal > 0
            ? ' + FREE delivery'
            : ''}
          !
        </div>
      )}

      {showCouponLink && (
        <div className="mt-4 border-t border-[#121210]/15 pt-4 flex items-center justify-between gap-3">
          {appliedCoupon ? (
            <>
              <div className="flex items-center gap-2 text-xs">
                <Tag className="h-4 w-4 text-[#2449d8]" aria-hidden="true" />
                <span>
                  Applied <strong>{appliedCoupon.code}</strong>
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Link
                  to="/coupons"
                  className="font-mono-tech text-[11px] uppercase tracking-[0.1em] text-[#2449d8] hover:underline"
                >
                  Change
                </Link>
                <button
                  type="button"
                  onClick={removeCoupon}
                  className="font-mono-tech text-[11px] uppercase tracking-[0.1em] text-[#c62828] hover:underline"
                >
                  Remove
                </button>
              </div>
            </>
          ) : (
            <Link
              to="/coupons"
              className="w-full min-h-[44px] border border-dashed border-[#121210] bg-[#f3f0e8] px-3.5 py-2 flex items-center justify-between text-xs font-semibold hover:bg-[#e8ff42] transition-colors"
            >
              <span className="inline-flex items-center gap-2">
                <Tag className="h-4 w-4 text-[#2449d8]" aria-hidden="true" />
                Apply a coupon to save more
              </span>
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.1em]">
                Browse →
              </span>
            </Link>
          )}
        </div>
      )}
    </div>
  );
};
