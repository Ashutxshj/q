export type Category = 'Audio' | 'Desk & Tech' | 'Apparel' | 'Objects';

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'discount-desc';

export interface ProductVariant {
  id: string;
  label: string;
  swatch?: string;
  inStock: boolean;
}

export interface Product {
  id: string;
  indexLabel: string;
  brand: string;
  name: string;
  category: Category;
  tagline: string;
  description: string;
  price: number;
  mrp: number;
  images: [string, string];
  variantType: 'Color' | 'Size' | 'Edition';
  variants: ProductVariant[];
  rating: number;
  badge?: string;
}

export interface BagItem {
  productId: string;
  variantId: string;
  quantity: number;
}

export interface Coupon {
  code: string;
  title: string;
  description: string;
  type: 'flat' | 'percent';
  value: number;
  maxDiscount?: number;
  minOrder: number;
  expiryDate: string; // YYYY-MM-DD
  requiredCategory?: Category;
  terms: string[];
}

export interface CouponEvaluation {
  coupon: Coupon;
  available: boolean;
  discountAmount: number;
  reason?: string;
}

export interface PriceBreakdown {
  totalMrp: number;
  itemSubtotal: number;
  productDiscount: number;
  couponDiscount: number;
  deliveryFee: number;
  amountForFreeDelivery: number;
  freeDeliveryThreshold: number;
  totalSavings: number;
  payable: number;
}

export interface Address {
  id: string;
  fullName: string;
  phone: string;
  pincode: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  tag: 'Home' | 'Work' | 'Studio';
}

export type PaymentMethodType = 'upi' | 'card' | 'netbanking' | 'cod';
export type UpiApp = 'Google Pay' | 'PhonePe' | 'Paytm';
export type CardBrand = 'Visa' | 'Mastercard' | 'RuPay' | 'Unknown';

export interface SavedCard {
  id: string;
  brand: 'Visa' | 'Mastercard' | 'RuPay';
  last4: string;
  expiry: string;
  holderName: string;
}

export interface DeliverySlot {
  id: string;
  label: string;
  sublabel: string;
  etaDays: number;
}

export interface OrderLineItem {
  product: Product;
  variant: ProductVariant;
  quantity: number;
}

export interface OrderRecord {
  orderId: string;
  placedAt: string;
  items: OrderLineItem[];
  breakdown: PriceBreakdown;
  appliedCouponCode: string | null;
  address: Address;
  deliverySlot: DeliverySlot;
  paymentSummary: string;
  paymentMethod: PaymentMethodType;
  estimatedDelivery: string;
}

export interface PaymentFailureRecord {
  attemptedAt: string;
  amount: number;
  paymentSummary: string;
  reason: string;
}
