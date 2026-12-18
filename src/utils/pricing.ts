import type {
  BagItem,
  Coupon,
  CouponEvaluation,
  OrderLineItem,
  PriceBreakdown,
  Product,
} from '../types/store';
import { formatINR, formatShortDateIN } from './format';

export const FREE_DELIVERY_THRESHOLD = 999;
export const STANDARD_DELIVERY_FEE = 49;
export const COD_MAX_ORDER = 5000;

export function getDiscountPercent(mrp: number, price: number): number {
  if (mrp <= 0 || price >= mrp) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
}

export function resolveBagLines(bag: BagItem[], products: Product[]): OrderLineItem[] {
  const productMap = new Map(products.map((p) => [p.id, p]));
  const lines: OrderLineItem[] = [];

  for (const item of bag) {
    if (item.quantity <= 0) continue;
    const product = productMap.get(item.productId);
    if (!product) continue;
    const variant =
      product.variants.find((v) => v.id === item.variantId) ?? product.variants[0];
    if (!variant) continue;
    lines.push({ product, variant, quantity: item.quantity });
  }

  return lines;
}

function getLocalIsoDate(now: Date): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function evaluateCoupon(
  coupon: Coupon,
  bag: BagItem[],
  products: Product[],
  now = new Date()
): CouponEvaluation {
  const lines = resolveBagLines(bag, products);
  const itemSubtotal = lines.reduce((sum, l) => sum + l.product.price * l.quantity, 0);

  const todayIso = getLocalIsoDate(now);
  if (coupon.expiryDate < todayIso) {
    return {
      coupon,
      available: false,
      discountAmount: 0,
      reason: `Expired on ${formatShortDateIN(coupon.expiryDate)}`,
    };
  }

  if (itemSubtotal <= 0) {
    return {
      coupon,
      available: false,
      discountAmount: 0,
      reason: `Add items worth ${formatINR(coupon.minOrder)} to unlock`,
    };
  }

  if (coupon.requiredCategory) {
    const hasCategory = lines.some((l) => l.product.category === coupon.requiredCategory);
    if (!hasCategory) {
      return {
        coupon,
        available: false,
        discountAmount: 0,
        reason: `Add an item from ${coupon.requiredCategory} to unlock`,
      };
    }
  }

  if (itemSubtotal < coupon.minOrder) {
    const delta = coupon.minOrder - itemSubtotal;
    return {
      coupon,
      available: false,
      discountAmount: 0,
      reason: `Add ${formatINR(delta)} more to unlock`,
    };
  }

  let discountAmount = 0;
  if (coupon.type === 'flat') {
    discountAmount = Math.min(coupon.value, itemSubtotal);
  } else {
    const raw = Math.round((itemSubtotal * coupon.value) / 100);
    const capped = coupon.maxDiscount != null ? Math.min(raw, coupon.maxDiscount) : raw;
    discountAmount = Math.min(capped, itemSubtotal);
  }

  return {
    coupon,
    available: true,
    discountAmount,
  };
}

export function getBestCouponCode(evaluations: CouponEvaluation[]): string | null {
  let bestCode: string | null = null;
  let bestAmount = 0;

  for (const ev of evaluations) {
    if (ev.available && ev.discountAmount > bestAmount) {
      bestAmount = ev.discountAmount;
      bestCode = ev.coupon.code;
    }
  }

  return bestCode;
}

export function calculatePriceBreakdown(
  bag: BagItem[],
  products: Product[],
  appliedCoupon: Coupon | null,
  now = new Date()
): PriceBreakdown {
  const lines = resolveBagLines(bag, products);
  const totalMrp = lines.reduce((sum, l) => sum + l.product.mrp * l.quantity, 0);
  const itemSubtotal = lines.reduce((sum, l) => sum + l.product.price * l.quantity, 0);
  const productDiscount = Math.max(0, totalMrp - itemSubtotal);

  let couponDiscount = 0;
  if (appliedCoupon && itemSubtotal > 0) {
    const evaluation = evaluateCoupon(appliedCoupon, bag, products, now);
    if (evaluation.available) {
      couponDiscount = evaluation.discountAmount;
    }
  }

  const deliveryFee =
    itemSubtotal === 0 || itemSubtotal >= FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_FEE;
  const amountForFreeDelivery =
    itemSubtotal === 0
      ? FREE_DELIVERY_THRESHOLD
      : Math.max(0, FREE_DELIVERY_THRESHOLD - itemSubtotal);

  const payable = Math.max(0, itemSubtotal - couponDiscount) + deliveryFee;
  const totalSavings = productDiscount + couponDiscount;

  return {
    totalMrp,
    itemSubtotal,
    productDiscount,
    couponDiscount,
    deliveryFee,
    amountForFreeDelivery,
    freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
    totalSavings,
    payable,
  };
}
