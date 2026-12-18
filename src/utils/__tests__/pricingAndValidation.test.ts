import { describe, expect, it } from 'vitest';
import { COUPONS } from '../../data/coupons';
import { PRODUCTS } from '../../data/products';
import type { BagItem } from '../../types/store';
import { formatINR } from '../format';
import {
  calculatePriceBreakdown,
  evaluateCoupon,
  getBestCouponCode,
  getDiscountPercent,
} from '../pricing';
import {
  detectCardBrand,
  isValidLuhn,
  validateCardExpiry,
  validateIndianPhone,
  validatePincode,
  validateUpiId,
} from '../validation';

describe('formatINR', () => {
  it('formats Indian numbers with lakh/thousand grouping', () => {
    expect(formatINR(1299)).toBe('₹1,299');
    expect(formatINR(12499)).toBe('₹12,499');
    expect(formatINR(125000)).toBe('₹1,25,000');
    expect(formatINR(-200)).toBe('-₹200');
  });
});

describe('pricing & delivery breakdown', () => {
  it('charges ₹49 delivery under ₹999 and shows exact shortfall', () => {
    const bag: BagItem[] = [{ productId: 'riso-print-04', variantId: 'unframed', quantity: 1 }];
    // Price 699, MRP 999
    const breakdown = calculatePriceBreakdown(bag, PRODUCTS, null);
    expect(breakdown.totalMrp).toBe(999);
    expect(breakdown.itemSubtotal).toBe(699);
    expect(breakdown.productDiscount).toBe(300);
    expect(breakdown.deliveryFee).toBe(49);
    expect(breakdown.amountForFreeDelivery).toBe(300);
    expect(breakdown.payable).toBe(748);
  });

  it('unlocks free delivery at ₹999 or above', () => {
    const bag: BagItem[] = [{ productId: 'zine-tote-heavy', variantId: 'ink', quantity: 1 }];
    // Price 1299, MRP 1999
    const breakdown = calculatePriceBreakdown(bag, PRODUCTS, null);
    expect(breakdown.deliveryFee).toBe(0);
    expect(breakdown.amountForFreeDelivery).toBe(0);
    expect(breakdown.payable).toBe(1299);
  });

  it('computes discount percentage accurately', () => {
    expect(getDiscountPercent(1999, 1299)).toBe(35);
    expect(getDiscountPercent(999, 699)).toBe(30);
  });
});

describe('coupon rules & caps', () => {
  const refDate = new Date('2026-12-18T10:00:00Z');

  it('caps percentage coupon at maxDiscount', () => {
    const bag: BagItem[] = [{ productId: 'atelier-heavy-hoodie', variantId: 'm', quantity: 1 }];
    // Subtotal 2499 -> 15% of 2499 = 375, capped at 300
    const studio15 = COUPONS.find((c) => c.code === 'STUDIO15')!;
    const ev = evaluateCoupon(studio15, bag, PRODUCTS, refDate);
    expect(ev.available).toBe(true);
    expect(ev.discountAmount).toBe(300);
  });

  it('reports exact remaining amount for unavailable coupons', () => {
    const bag: BagItem[] = [{ productId: 'ceramic-espresso-pair', variantId: 'ash', quantity: 1 }];
    // Subtotal 849, QUICK200 requires 1299 -> delta 450
    const quick200 = COUPONS.find((c) => c.code === 'QUICK200')!;
    const ev = evaluateCoupon(quick200, bag, PRODUCTS, refDate);
    expect(ev.available).toBe(false);
    expect(ev.reason).toBe('Add ₹450 more to unlock');
  });

  it('enforces category requirement on AUDIO10', () => {
    const bag: BagItem[] = [{ productId: 'atelier-heavy-hoodie', variantId: 'l', quantity: 1 }];
    const audio10 = COUPONS.find((c) => c.code === 'AUDIO10')!;
    const ev = evaluateCoupon(audio10, bag, PRODUCTS, refDate);
    expect(ev.available).toBe(false);
    expect(ev.reason).toContain('Audio');
  });

  it('marks expired coupons unavailable', () => {
    const bag: BagItem[] = [{ productId: 'koma-65-kbd', variantId: 'obsidian', quantity: 1 }];
    const expired = COUPONS.find((c) => c.code === 'EARLYBIRD')!;
    const ev = evaluateCoupon(expired, bag, PRODUCTS, refDate);
    expect(ev.available).toBe(false);
    expect(ev.reason).toContain('Expired');
  });

  it('picks best offer coupon with highest savings', () => {
    const bag: BagItem[] = [{ productId: 'monolith-anc-hp', variantId: 'graphite', quantity: 1 }];
    // Subtotal 12499 -> NIGHT20 saves 800 (highest)
    const evals = COUPONS.map((c) => evaluateCoupon(c, bag, PRODUCTS, refDate));
    expect(getBestCouponCode(evals)).toBe('NIGHT20');
  });
});

describe('payment & address validation', () => {
  it('detects Visa, Mastercard, and RuPay accurately', () => {
    expect(detectCardBrand('4111 1111 1111 1111')).toBe('Visa');
    expect(detectCardBrand('5500 0000 0000 0004')).toBe('Mastercard');
    expect(detectCardBrand('6070 9500 0000 0008')).toBe('RuPay');
    expect(detectCardBrand('6521 1234 5678 9012')).toBe('RuPay');
    expect(detectCardBrand('3714 4963 5398 431')).toBe('Unknown');
  });

  it('validates Luhn checksum including all test cards', () => {
    expect(isValidLuhn('4111 1111 1111 1111')).toBe(true);
    expect(isValidLuhn('5500 0000 0000 0004')).toBe(true);
    expect(isValidLuhn('6070 9500 0000 0008')).toBe(true);
    expect(isValidLuhn('4111 1111 1111 1112')).toBe(false);
  });

  it('validates future MM/YY expiry', () => {
    const now = new Date('2026-12-18T10:00:00Z');
    expect(validateCardExpiry('12/26', now)).toBeNull();
    expect(validateCardExpiry('11/26', now)).toBe('Card is expired');
    expect(validateCardExpiry('13/28', now)).toBe('Enter a valid month (01–12)');
  });

  it('validates UPI IDs, Indian phones, and PIN codes', () => {
    expect(validateUpiId('aarav@okaxis')).toBeNull();
    expect(validateUpiId('fail@upi')).toBeNull();
    expect(validateUpiId('bad-upi')).not.toBeNull();
    expect(validateIndianPhone('9876543210')).toBeNull();
    expect(validateIndianPhone('1234567890')).not.toBeNull();
    expect(validatePincode('110016')).toBeNull();
    expect(validatePincode('010016')).not.toBeNull();
  });
});
