import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DELIVERY_SLOTS, INITIAL_ADDRESSES } from '../data/checkout';
import { COUPONS } from '../data/coupons';
import { PRODUCTS } from '../data/products';
import type {
  Address,
  BagItem,
  Coupon,
  CouponEvaluation,
  DeliverySlot,
  OrderLineItem,
  OrderRecord,
  PaymentFailureRecord,
  PaymentMethodType,
  PriceBreakdown,
} from '../types/store';
import { formatEstimatedDelivery } from '../utils/format';
import {
  calculatePriceBreakdown,
  evaluateCoupon,
  getBestCouponCode,
  resolveBagLines,
} from '../utils/pricing';

const STORAGE_KEY = 'quickeee_store_state_v1';

interface PersistedState {
  bag: BagItem[];
  wishlist: string[];
  appliedCouponCode: string | null;
  addresses: Address[];
  selectedAddressId: string;
  selectedSlotId: string;
  lastPaymentMethod: PaymentMethodType;
  lastOrder: OrderRecord | null;
  lastFailure: PaymentFailureRecord | null;
}

const DEFAULT_PERSISTED_STATE: PersistedState = {
  bag: [],
  wishlist: [],
  appliedCouponCode: null,
  addresses: INITIAL_ADDRESSES,
  selectedAddressId: INITIAL_ADDRESSES[0].id,
  selectedSlotId: DELIVERY_SLOTS[0].id,
  lastPaymentMethod: 'upi',
  lastOrder: null,
  lastFailure: null,
};

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const addresses =
      Array.isArray(parsed.addresses) && parsed.addresses.length > 0
        ? parsed.addresses
        : INITIAL_ADDRESSES;
    const selectedAddressId = addresses.some((a) => a.id === parsed.selectedAddressId)
      ? (parsed.selectedAddressId as string)
      : addresses[0].id;
    const selectedSlotId = DELIVERY_SLOTS.some((s) => s.id === parsed.selectedSlotId)
      ? (parsed.selectedSlotId as string)
      : DELIVERY_SLOTS[0].id;

    return {
      bag: Array.isArray(parsed.bag) ? parsed.bag : [],
      wishlist: Array.isArray(parsed.wishlist) ? parsed.wishlist : [],
      appliedCouponCode:
        typeof parsed.appliedCouponCode === 'string' ? parsed.appliedCouponCode : null,
      addresses,
      selectedAddressId,
      selectedSlotId,
      lastPaymentMethod: parsed.lastPaymentMethod ?? 'upi',
      lastOrder: parsed.lastOrder ?? null,
      lastFailure: parsed.lastFailure ?? null,
    };
  } catch {
    return DEFAULT_PERSISTED_STATE;
  }
}

interface RemovedEntry {
  item: BagItem;
  index: number;
  label: string;
}

interface ToastMessage {
  id: number;
  text: string;
  actionLabel?: string;
  onAction?: () => void;
}

interface StoreContextValue {
  bag: BagItem[];
  bagLines: OrderLineItem[];
  bagCount: number;
  wishlist: string[];
  appliedCoupon: Coupon | null;
  appliedCouponEvaluation: CouponEvaluation | null;
  couponEvaluations: CouponEvaluation[];
  bestCouponCode: string | null;
  breakdown: PriceBreakdown;
  addresses: Address[];
  selectedAddress: Address;
  selectedSlot: DeliverySlot;
  lastPaymentMethod: PaymentMethodType;
  lastOrder: OrderRecord | null;
  lastFailure: PaymentFailureRecord | null;
  toast: ToastMessage | null;
  dismissToast: () => void;
  addToBag: (productId: string, variantId: string, quantity?: number) => void;
  updateQuantity: (productId: string, variantId: string, quantity: number) => void;
  removeFromBag: (productId: string, variantId: string) => void;
  changeBagVariant: (productId: string, oldVariantId: string, newVariantId: string) => void;
  moveToWishlist: (productId: string, variantId: string) => void;
  toggleWishlist: (productId: string) => void;
  applyCoupon: (code: string) => { ok: boolean; message: string };
  removeCoupon: () => void;
  addAddress: (address: Omit<Address, 'id'>) => void;
  selectAddress: (addressId: string) => void;
  selectDeliverySlot: (slotId: string) => void;
  setLastPaymentMethod: (method: PaymentMethodType) => void;
  completeOrder: (paymentSummary: string, paymentMethod: PaymentMethodType) => OrderRecord;
  recordPaymentFailure: (amount: number, paymentSummary: string, reason: string) => void;
  clearFailure: () => void;
  clearBag: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [removedSnapshot, setRemovedSnapshot] = useState<RemovedEntry | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in private mode
    }
  }, [state]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      setToast(null);
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = useCallback(
    (text: string, actionLabel?: string, onAction?: () => void) => {
      setToast({ id: Date.now(), text, actionLabel, onAction });
    },
    []
  );

  const dismissToast = useCallback(() => setToast(null), []);

  const bagLines = useMemo(() => resolveBagLines(state.bag, PRODUCTS), [state.bag]);

  const bagCount = useMemo(
    () => bagLines.reduce((sum, line) => sum + line.quantity, 0),
    [bagLines]
  );

  const couponEvaluations = useMemo(
    () => COUPONS.map((coupon) => evaluateCoupon(coupon, state.bag, PRODUCTS)),
    [state.bag]
  );

  const bestCouponCode = useMemo(
    () => getBestCouponCode(couponEvaluations),
    [couponEvaluations]
  );

  const appliedCoupon = useMemo(
    () =>
      state.appliedCouponCode
        ? COUPONS.find((c) => c.code === state.appliedCouponCode) ?? null
        : null,
    [state.appliedCouponCode]
  );

  const appliedCouponEvaluation = useMemo(
    () =>
      appliedCoupon
        ? couponEvaluations.find((ev) => ev.coupon.code === appliedCoupon.code) ?? null
        : null,
    [appliedCoupon, couponEvaluations]
  );

  const breakdown = useMemo(
    () => calculatePriceBreakdown(state.bag, PRODUCTS, appliedCoupon),
    [state.bag, appliedCoupon]
  );

  const selectedAddress = useMemo(
    () =>
      state.addresses.find((a) => a.id === state.selectedAddressId) ?? state.addresses[0],
    [state.addresses, state.selectedAddressId]
  );

  const selectedSlot = useMemo(
    () => DELIVERY_SLOTS.find((s) => s.id === state.selectedSlotId) ?? DELIVERY_SLOTS[0],
    [state.selectedSlotId]
  );

  const addToBag = useCallback(
    (productId: string, variantId: string, quantity = 1) => {
      const product = PRODUCTS.find((p) => p.id === productId);
      if (!product) return;
      const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
      if (!variant) return;

      setState((prev) => {
        const existingIndex = prev.bag.findIndex(
          (i) => i.productId === productId && i.variantId === variant.id
        );
        const nextBag = [...prev.bag];
        if (existingIndex >= 0) {
          nextBag[existingIndex] = {
            ...nextBag[existingIndex],
            quantity: Math.min(10, nextBag[existingIndex].quantity + quantity),
          };
        } else {
          nextBag.push({ productId, variantId: variant.id, quantity });
        }
        return { ...prev, bag: nextBag };
      });

      showToast(`Added ${product.name} (${variant.label}) to bag`);
    },
    [showToast]
  );

  const restoreRemoved = useCallback((entry: RemovedEntry) => {
    setState((prev) => {
      const exists = prev.bag.some(
        (i) =>
          i.productId === entry.item.productId && i.variantId === entry.item.variantId
      );
      if (exists) return prev;
      const nextBag = [...prev.bag];
      nextBag.splice(Math.min(entry.index, nextBag.length), 0, entry.item);
      return { ...prev, bag: nextBag };
    });
    setRemovedSnapshot(null);
    setToast(null);
  }, []);

  const removeFromBag = useCallback(
    (productId: string, variantId: string) => {
      const product = PRODUCTS.find((p) => p.id === productId);
      setState((prev) => {
        const index = prev.bag.findIndex(
          (i) => i.productId === productId && i.variantId === variantId
        );
        if (index === -1) return prev;
        const removedItem = prev.bag[index];
        const entry: RemovedEntry = {
          item: removedItem,
          index,
          label: product ? product.name : 'Item',
        };
        setRemovedSnapshot(entry);
        const nextBag = prev.bag.filter((_, idx) => idx !== index);
        showToast(`Removed ${entry.label}`, 'Undo', () => restoreRemoved(entry));
        return {
          ...prev,
          bag: nextBag,
          appliedCouponCode: nextBag.length === 0 ? null : prev.appliedCouponCode,
        };
      });
    },
    [restoreRemoved, showToast]
  );

  const updateQuantity = useCallback(
    (productId: string, variantId: string, quantity: number) => {
      if (quantity <= 0) {
        removeFromBag(productId, variantId);
        return;
      }
      const clamped = Math.min(10, quantity);
      setState((prev) => ({
        ...prev,
        bag: prev.bag.map((item) =>
          item.productId === productId && item.variantId === variantId
            ? { ...item, quantity: clamped }
            : item
        ),
      }));
    },
    [removeFromBag]
  );

  const changeBagVariant = useCallback(
    (productId: string, oldVariantId: string, newVariantId: string) => {
      if (oldVariantId === newVariantId) return;
      setState((prev) => {
        const oldIdx = prev.bag.findIndex(
          (i) => i.productId === productId && i.variantId === oldVariantId
        );
        if (oldIdx === -1) return prev;
        const oldItem = prev.bag[oldIdx];
        const targetIdx = prev.bag.findIndex(
          (i) => i.productId === productId && i.variantId === newVariantId
        );

        const nextBag = [...prev.bag];
        if (targetIdx >= 0) {
          nextBag[targetIdx] = {
            ...nextBag[targetIdx],
            quantity: Math.min(10, nextBag[targetIdx].quantity + oldItem.quantity),
          };
          nextBag.splice(oldIdx, 1);
        } else {
          nextBag[oldIdx] = { ...oldItem, variantId: newVariantId };
        }
        return { ...prev, bag: nextBag };
      });
      showToast('Variant updated');
    },
    [showToast]
  );

  const toggleWishlist = useCallback(
    (productId: string) => {
      const product = PRODUCTS.find((p) => p.id === productId);
      setState((prev) => {
        const exists = prev.wishlist.includes(productId);
        const nextWishlist = exists
          ? prev.wishlist.filter((id) => id !== productId)
          : [...prev.wishlist, productId];
        if (product) {
          showToast(exists ? `Removed ${product.name} from saved` : `Saved ${product.name}`);
        }
        return { ...prev, wishlist: nextWishlist };
      });
    },
    [showToast]
  );

  const moveToWishlist = useCallback(
    (productId: string, variantId: string) => {
      const product = PRODUCTS.find((p) => p.id === productId);
      setState((prev) => {
        const nextWishlist = prev.wishlist.includes(productId)
          ? prev.wishlist
          : [...prev.wishlist, productId];
        const nextBag = prev.bag.filter(
          (i) => !(i.productId === productId && i.variantId === variantId)
        );
        return {
          ...prev,
          wishlist: nextWishlist,
          bag: nextBag,
          appliedCouponCode: nextBag.length === 0 ? null : prev.appliedCouponCode,
        };
      });
      if (product) {
        showToast(`Moved ${product.name} to saved`);
      }
    },
    [showToast]
  );

  const applyCoupon = useCallback(
    (rawCode: string): { ok: boolean; message: string } => {
      const normalized = rawCode.trim().toUpperCase();
      if (!normalized) {
        return { ok: false, message: 'Enter a coupon code to apply.' };
      }

      const coupon = COUPONS.find((c) => c.code === normalized);
      if (!coupon) {
        return {
          ok: false,
          message: `Code "${normalized}" not found. Check spelling or pick one below.`,
        };
      }

      if (state.appliedCouponCode === coupon.code) {
        return {
          ok: false,
          message: `${coupon.code} is already applied to your bag.`,
        };
      }

      const evaluation = evaluateCoupon(coupon, state.bag, PRODUCTS);
      if (!evaluation.available) {
        return {
          ok: false,
          message: evaluation.reason ?? `Code ${coupon.code} cannot be applied right now.`,
        };
      }

      setState((prev) => ({ ...prev, appliedCouponCode: coupon.code }));
      showToast(`Applied ${coupon.code}`);
      return { ok: true, message: `Coupon ${coupon.code} applied!` };
    },
    [showToast, state.appliedCouponCode, state.bag]
  );

  const removeCoupon = useCallback(() => {
    setState((prev) => ({ ...prev, appliedCouponCode: null }));
    showToast('Coupon removed');
  }, [showToast]);

  const addAddress = useCallback(
    (addressInput: Omit<Address, 'id'>) => {
      const newAddress: Address = {
        ...addressInput,
        id: `addr-${Date.now()}`,
      };
      setState((prev) => ({
        ...prev,
        addresses: [newAddress, ...prev.addresses],
        selectedAddressId: newAddress.id,
      }));
      showToast('New delivery address added');
    },
    [showToast]
  );

  const selectAddress = useCallback((addressId: string) => {
    setState((prev) => ({ ...prev, selectedAddressId: addressId }));
  }, []);

  const selectDeliverySlot = useCallback((slotId: string) => {
    setState((prev) => ({ ...prev, selectedSlotId: slotId }));
  }, []);

  const setLastPaymentMethod = useCallback((method: PaymentMethodType) => {
    setState((prev) => ({ ...prev, lastPaymentMethod: method }));
  }, []);

  const completeOrder = useCallback(
    (paymentSummary: string, paymentMethod: PaymentMethodType): OrderRecord => {
      const now = new Date();
      const randomNum = Math.floor(10000 + Math.random() * 90000);
      const order: OrderRecord = {
        orderId: `QKE-${now.getFullYear()}-${randomNum}`,
        placedAt: now.toISOString(),
        items: bagLines,
        breakdown,
        appliedCouponCode:
          appliedCouponEvaluation?.available && appliedCoupon ? appliedCoupon.code : null,
        address: selectedAddress,
        deliverySlot: selectedSlot,
        paymentSummary,
        paymentMethod,
        estimatedDelivery: formatEstimatedDelivery(selectedSlot.etaDays, now),
      };

      setState((prev) => ({
        ...prev,
        bag: [],
        appliedCouponCode: null,
        lastPaymentMethod: paymentMethod,
        lastOrder: order,
        lastFailure: null,
      }));

      return order;
    },
    [appliedCoupon, appliedCouponEvaluation, bagLines, breakdown, selectedAddress, selectedSlot]
  );

  const recordPaymentFailure = useCallback(
    (amount: number, paymentSummary: string, reason: string) => {
      setState((prev) => ({
        ...prev,
        lastFailure: {
          attemptedAt: new Date().toISOString(),
          amount,
          paymentSummary,
          reason,
        },
      }));
    },
    []
  );

  const clearFailure = useCallback(() => {
    setState((prev) => ({ ...prev, lastFailure: null }));
  }, []);

  const clearBag = useCallback(() => {
    setState((prev) => ({ ...prev, bag: [], appliedCouponCode: null }));
  }, []);

  // Keep reference to removedSnapshot used for type hygiene
  void removedSnapshot;

  const value: StoreContextValue = {
    bag: state.bag,
    bagLines,
    bagCount,
    wishlist: state.wishlist,
    appliedCoupon,
    appliedCouponEvaluation,
    couponEvaluations,
    bestCouponCode,
    breakdown,
    addresses: state.addresses,
    selectedAddress,
    selectedSlot,
    lastPaymentMethod: state.lastPaymentMethod,
    lastOrder: state.lastOrder,
    lastFailure: state.lastFailure,
    toast,
    dismissToast,
    addToBag,
    updateQuantity,
    removeFromBag,
    changeBagVariant,
    moveToWishlist,
    toggleWishlist,
    applyCoupon,
    removeCoupon,
    addAddress,
    selectAddress,
    selectDeliverySlot,
    setLastPaymentMethod,
    completeOrder,
    recordPaymentFailure,
    clearFailure,
    clearBag,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
