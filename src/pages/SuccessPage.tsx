import React from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpRight,
  Calendar,
  Download,
  MapPin,
  Printer,
  RotateCcw,
  ShoppingBag,
} from 'lucide-react';
import { ProductImage } from '../components/ProductImage';
import { useStore } from '../context/StoreContext';
import { formatDateTimeIN, formatINR } from '../utils/format';

export const SuccessPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { lastOrder, lastFailure, clearFailure, clearBag } = useStore();

  const isFailedView = searchParams.get('status') === 'failed';

  const handleDownloadReceipt = () => {
    if (!lastOrder) return;
    const lines = [
      'QUICKEEE® STUDIO · ORDER RECEIPT',
      '====================================',
      `Order ID:      ${lastOrder.orderId}`,
      `Date & Time:   ${formatDateTimeIN(lastOrder.placedAt)}`,
      `Payment:       ${lastOrder.paymentSummary}`,
      `Est. Delivery: ${lastOrder.estimatedDelivery}`,
      '',
      'SHIP TO:',
      `${lastOrder.address.fullName} (+91 ${lastOrder.address.phone})`,
      `${lastOrder.address.line1}${lastOrder.address.line2 ? ', ' + lastOrder.address.line2 : ''}`,
      `${lastOrder.address.city}, ${lastOrder.address.state} - ${lastOrder.address.pincode}`,
      '',
      'ITEMS:',
      ...lastOrder.items.map(
        (i) =>
          `- ${i.product.name} (${i.variant.label}) x${i.quantity}: ${formatINR(
            i.product.price * i.quantity
          )}`
      ),
      '',
      `Total MRP:       ${formatINR(lastOrder.breakdown.totalMrp)}`,
      `MRP Discount:    ${formatINR(-lastOrder.breakdown.productDiscount)}`,
      `Coupon Discount: ${formatINR(-lastOrder.breakdown.couponDiscount)}`,
      `Delivery Fee:    ${
        lastOrder.breakdown.deliveryFee === 0
          ? 'FREE'
          : formatINR(lastOrder.breakdown.deliveryFee)
      }`,
      `AMOUNT PAID:     ${formatINR(lastOrder.breakdown.payable)}`,
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${lastOrder.orderId}-receipt.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Mock Failure Path View
  if (isFailedView && lastFailure) {
    return (
      <div className="mx-auto max-w-[780px] px-4 sm:px-6 py-12 sm:py-16">
        <div className="surface-raised p-6 sm:p-10 animate-pop-reveal">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-[#c62828] bg-[#fdecec] text-[#c62828]">
            <AlertTriangle className="h-7 w-7" />
          </div>

          <p className="mt-5 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#c62828]">
            PAYMENT DECLINED · NO AMOUNT CHARGED
          </p>
          <h1 className="mt-2 text-3xl sm:text-5xl font-black display-hero">
            Transaction{' '}
            <span className="font-serif-editorial font-light text-[#c62828]">
              did not clear.
            </span>
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#57554d]">
            {lastFailure.reason} Your bag items and applied coupon are untouched.
          </p>

          <dl className="mt-6 border border-[#121210]/20 bg-[#f3f0e8] p-4 space-y-2 text-xs sm:text-sm">
            <div className="flex justify-between">
              <dt className="text-[#57554d]">Attempted Amount</dt>
              <dd className="font-mono-tech font-bold">
                {formatINR(lastFailure.amount)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#57554d]">Method</dt>
              <dd className="font-mono-tech">{lastFailure.paymentSummary}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#57554d]">Attempted At</dt>
              <dd className="font-mono-tech">
                {formatDateTimeIN(lastFailure.attemptedAt)}
              </dd>
            </div>
          </dl>

          <div className="mt-7 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => {
                clearFailure();
                navigate('/checkout');
              }}
              className="min-h-[48px] flex-1 bg-[#2449d8] text-[#ffffff] px-6 py-3 text-sm font-bold uppercase tracking-[0.05em] inline-flex items-center justify-center gap-2 hover:bg-[#1b38ad] transition-colors"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Retry / Switch Payment</span>
            </button>
            <Link
              to="/bag"
              className="min-h-[48px] px-6 py-3 border border-[#121210] bg-[#faf8f3] text-sm font-bold uppercase tracking-[0.05em] inline-flex items-center justify-center hover:bg-[#e8ff42] transition-colors"
            >
              Return to Bag
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Empty fallback if user visits /success directly before placing an order
  if (!lastOrder) {
    return (
      <div className="mx-auto max-w-[780px] px-4 sm:px-6 py-14 text-center">
        <div className="surface-raised p-10">
          <p className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#57554d]">
            05 / NO RECENT ORDER
          </p>
          <h1 className="mt-2 text-3xl font-black tracking-tight">
            No confirmed order yet.
          </h1>
          <p className="mt-2 text-sm text-[#57554d]">
            Browse the catalogue and complete checkout to view your order receipt.
          </p>
          <Link
            to="/"
            className="mt-6 min-h-[48px] inline-flex items-center gap-2 bg-[#121210] text-[#e8ff42] px-6 py-3 text-sm font-bold uppercase tracking-[0.06em]"
          >
            <span>Go to Catalogue</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  const handleContinueShopping = () => {
    clearBag();
    navigate('/');
  };

  return (
    <div className="mx-auto max-w-[960px] px-4 sm:px-6 lg:px-10 py-8 sm:py-12">
      {/* Success Hero Banner */}
      <section className="surface-raised p-6 sm:p-10 animate-pop-reveal">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b border-[#121210]/15 pb-7">
          <div className="flex items-start gap-3.5 sm:gap-4 min-w-0">
            {/* Animated SVG Checkmark Stamp */}
            <div className="h-12 w-12 sm:h-16 sm:w-16 shrink-0 rounded-full border border-[#121210] bg-[#e8ff42] flex items-center justify-center shadow-[4px_4px_0_#121210]">
              <svg
                viewBox="0 0 36 36"
                className="h-7 w-7 sm:h-9 sm:w-9 text-[#121210]"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M8 18.5L15 25.5L28 11.5"
                  stroke="currentColor"
                  strokeWidth="3.2"
                  strokeLinecap="square"
                  strokeLinejoin="miter"
                  className="animate-draw-check"
                />
              </svg>
            </div>

            <div className="min-w-0 flex-1">
              <p className="font-mono-tech text-[10px] sm:text-[11px] uppercase tracking-[0.12em] text-[#1b6e35] font-semibold break-words">
                05 / PAYMENT CONFIRMED (MOCKED)
              </p>
              <h1 className="mt-1.5 text-[28px] sm:text-5xl font-black display-hero break-words">
                Order{' '}
                <span className="font-serif-editorial font-light text-[#2449d8]">
                  confirmed.
                </span>
              </h1>
              <p className="mt-2 text-sm text-[#57554d]">
                Your studio drop is packed in the queue. Receipt details are below.
              </p>
            </div>
          </div>

          <div className="no-print flex flex-wrap gap-2 self-start sm:self-center">
            <button
              type="button"
              onClick={handleDownloadReceipt}
              className="min-h-[44px] inline-flex items-center gap-1.5 border border-[#121210] bg-[#f3f0e8] px-3.5 py-2 font-mono-tech text-[11px] uppercase tracking-[0.08em] hover:bg-[#e8ff42] transition-colors"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Receipt</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[44px] inline-flex items-center gap-1.5 border border-[#121210]/30 bg-[#faf8f3] px-3.5 py-2 font-mono-tech text-[11px] uppercase tracking-[0.08em] hover:border-[#121210] transition-colors"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print</span>
            </button>
          </div>
        </div>

        {/* Key Metadata Grid */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 border-b border-[#121210]/15 pb-6">
          <div className="border border-[#121210]/15 bg-[#f3f0e8] p-3.5">
            <span className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#57554d]">
              ORDER ID
            </span>
            <p className="mt-1 font-mono-tech text-sm font-bold">{lastOrder.orderId}</p>
          </div>

          <div className="border border-[#121210]/15 bg-[#f3f0e8] p-3.5">
            <span className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#57554d]">
              {lastOrder.paymentMethod === 'cod' ? 'AMOUNT DUE (COD)' : 'AMOUNT PAID'}
            </span>
            <p className="mt-1 font-mono-tech text-sm font-black text-[#121210]">
              {formatINR(lastOrder.breakdown.payable)}
            </p>
          </div>

          <div className="border border-[#121210]/15 bg-[#f3f0e8] p-3.5">
            <span className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#57554d]">
              PAYMENT METHOD
            </span>
            <p className="mt-1 text-xs font-bold">{lastOrder.paymentSummary}</p>
          </div>

          <div className="border border-[#121210]/15 bg-[#f3f0e8] p-3.5">
            <span className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#57554d]">
              DATE &amp; TIME
            </span>
            <p className="mt-1 font-mono-tech text-xs font-medium">
              {formatDateTimeIN(lastOrder.placedAt)}
            </p>
          </div>
        </div>

        {/* Delivery Estimate + Address */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6 border-b border-[#121210]/15 pb-6">
          <div className="flex items-start gap-3">
            <Calendar className="h-5 w-5 text-[#2449d8] shrink-0 mt-0.5" />
            <div>
              <p className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#57554d]">
                ESTIMATED DELIVERY
              </p>
              <p className="mt-1 text-base font-black">{lastOrder.estimatedDelivery}</p>
              <p className="text-xs text-[#57554d] mt-0.5">
                {lastOrder.deliverySlot.label} · {lastOrder.deliverySlot.sublabel}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <MapPin className="h-5 w-5 text-[#2449d8] shrink-0 mt-0.5" />
            <div>
              <p className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#57554d]">
                DELIVERING TO ({lastOrder.address.tag})
              </p>
              <p className="mt-1 text-sm font-bold">{lastOrder.address.fullName}</p>
              <p className="text-xs text-[#57554d] mt-0.5">
                {lastOrder.address.line1}
                {lastOrder.address.line2 ? `, ${lastOrder.address.line2}` : ''},{' '}
                {lastOrder.address.city}, {lastOrder.address.state} -{' '}
                {lastOrder.address.pincode}
              </p>
            </div>
          </div>
        </div>

        {/* Items Summary + Total Breakdown */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7">
            <h2 className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#57554d] mb-3">
              ITEMS ORDERED ({lastOrder.items.reduce((s, i) => s + i.quantity, 0)})
            </h2>
            <div className="border border-[#121210]/20 bg-[#f3f0e8] divide-y divide-[#121210]/15">
              {lastOrder.items.map(({ product, variant, quantity }) => (
                <div
                  key={`${product.id}-${variant.id}`}
                  className="p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-14 w-14 shrink-0 border border-[#121210]/15 overflow-hidden">
                      <ProductImage
                        images={product.images}
                        alt={product.name}
                        enableHoverSwap={false}
                        className="h-full w-full"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold truncate">{product.name}</p>
                      <p className="font-mono-tech text-[11px] text-[#57554d]">
                        {variant.label} · Qty {quantity}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono-tech text-sm font-bold shrink-0">
                    {formatINR(product.price * quantity)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <h2 className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#57554d] mb-3">
              PAYMENT SUMMARY
            </h2>
            <dl className="border border-[#121210]/20 bg-[#f3f0e8] p-4 space-y-2 text-xs sm:text-sm">
              <div className="flex justify-between">
                <dt className="text-[#57554d]">Total MRP</dt>
                <dd className="font-mono-tech">
                  {formatINR(lastOrder.breakdown.totalMrp)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#57554d]">Product discount</dt>
                <dd className="font-mono-tech text-[#1b6e35]">
                  {formatINR(-lastOrder.breakdown.productDiscount)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#57554d]">
                  Coupon{' '}
                  {lastOrder.appliedCouponCode ? `(${lastOrder.appliedCouponCode})` : ''}
                </dt>
                <dd className="font-mono-tech text-[#1b6e35]">
                  {lastOrder.breakdown.couponDiscount > 0
                    ? formatINR(-lastOrder.breakdown.couponDiscount)
                    : formatINR(0)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#57554d]">Delivery</dt>
                <dd className="font-mono-tech">
                  {lastOrder.breakdown.deliveryFee === 0
                    ? 'FREE'
                    : formatINR(lastOrder.breakdown.deliveryFee)}
                </dd>
              </div>
              <div className="border-t border-[#121210] pt-2.5 mt-2 flex justify-between font-black text-base">
                <dt>Total</dt>
                <dd className="font-mono-tech">
                  {formatINR(lastOrder.breakdown.payable)}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Continue Shopping CTA */}
        <div className="no-print mt-8 pt-6 border-t border-[#121210]/15 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-[#57554d]">
            Need another studio object? Your bag is cleared and ready for the next drop.
          </p>
          <button
            type="button"
            onClick={handleContinueShopping}
            className="w-full sm:w-auto min-h-[48px] bg-[#121210] text-[#e8ff42] px-7 py-3 text-sm font-bold uppercase tracking-[0.06em] inline-flex items-center justify-center gap-2 hover:bg-[#2449d8] hover:text-[#ffffff] transition-colors"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Continue Shopping</span>
          </button>
        </div>
      </section>
    </div>
  );
};
