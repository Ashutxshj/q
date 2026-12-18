import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Banknote,
  Building2,
  Check,
  ChevronDown,
  ChevronUp,
  CreditCard,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  MapPin,
  Plus,
  ShieldCheck,
  Smartphone,
  Truck,
} from 'lucide-react';
import { AddressModal } from '../components/AddressModal';
import { PriceSummaryPanel } from '../components/PriceSummaryPanel';
import { useStore } from '../context/StoreContext';
import {
  ALL_BANKS,
  DELIVERY_SLOTS,
  POPULAR_BANKS,
  SAVED_CARDS,
  UPI_APPS,
} from '../data/checkout';
import type { PaymentMethodType, UpiApp } from '../types/store';
import { formatINR } from '../utils/format';
import { COD_MAX_ORDER } from '../utils/pricing';
import {
  detectCardBrand,
  formatCardNumber,
  formatExpiryInput,
  validateCardExpiry,
  validateCardNumber,
  validateCvv,
  validateUpiId,
} from '../utils/validation';

export const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    bagLines,
    bagCount,
    breakdown,
    addresses,
    selectedAddress,
    selectedSlot,
    lastPaymentMethod,
    selectAddress,
    addAddress,
    selectDeliverySlot,
    setLastPaymentMethod,
    completeOrder,
    recordPaymentFailure,
  } = useStore();

  const codAllowed = breakdown.payable < COD_MAX_ORDER;

  // Initialize from remembered payment method (fall back to 'upi' if COD ineligible)
  const [method, setMethod] = useState<PaymentMethodType>(() =>
    lastPaymentMethod === 'cod' && !codAllowed ? 'upi' : lastPaymentMethod
  );

  // Address UI states
  const [showAllAddresses, setShowAllAddresses] = useState(false);
  const [addressModalOpen, setAddressModalOpen] = useState(false);

  // Mobile sticky summary drawer
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);

  // UPI state
  const [selectedUpiApp, setSelectedUpiApp] = useState<UpiApp | null>(null);
  const [upiId, setUpiId] = useState('');
  const [upiTouched, setUpiTouched] = useState(false);

  // Card state
  const [selectedSavedCardId, setSelectedSavedCardId] = useState<string | null>(null);
  const [savedCardCvv, setSavedCardCvv] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardName, setCardName] = useState('');
  const [showCvv, setShowCvv] = useState(false);
  const [cardTouched, setCardTouched] = useState<Record<string, boolean>>({});

  // Net banking state
  const [selectedBank, setSelectedBank] = useState('');

  // Processing & double-tap guard
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState('');
  const processingLockRef = useRef(false);

  useEffect(() => {
    if (method === 'cod' && !codAllowed) {
      setMethod('upi');
    }
  }, [codAllowed, method]);

  const handleMethodChange = (next: PaymentMethodType) => {
    if (next === 'cod' && !codAllowed) return;
    setMethod(next);
    setLastPaymentMethod(next);
  };

  // UPI Validation
  const upiError = useMemo(() => {
    if (upiId.trim().length > 0) {
      return validateUpiId(upiId);
    }
    return selectedUpiApp ? null : 'Choose a UPI app or enter a valid UPI ID';
  }, [selectedUpiApp, upiId]);

  const isUpiValid = Boolean(
    (upiId.trim().length > 0 && !validateUpiId(upiId)) ||
      (upiId.trim().length === 0 && selectedUpiApp !== null)
  );

  // Card Validation
  const detectedBrand = useMemo(() => detectCardBrand(cardNumber), [cardNumber]);
  const cardErrors = useMemo(() => {
    if (selectedSavedCardId) {
      return {
        savedCvv: validateCvv(savedCardCvv),
      };
    }
    return {
      number: validateCardNumber(cardNumber),
      expiry: validateCardExpiry(cardExpiry),
      cvv: validateCvv(cardCvv),
      name: cardName.trim().length < 2 ? 'Enter cardholder name' : null,
    };
  }, [cardCvv, cardExpiry, cardName, cardNumber, savedCardCvv, selectedSavedCardId]);

  const isCardValid = selectedSavedCardId
    ? !cardErrors.savedCvv
    : !cardErrors.number && !cardErrors.expiry && !cardErrors.cvv && !cardErrors.name;

  // Net Banking Validation
  const isNetBankingValid = selectedBank.trim().length > 0;

  // COD Validation
  const isCodValid = codAllowed;

  const isPaymentValid = useMemo(() => {
    if (!selectedAddress || bagCount === 0) return false;
    switch (method) {
      case 'upi':
        return isUpiValid;
      case 'card':
        return isCardValid;
      case 'netbanking':
        return isNetBankingValid;
      case 'cod':
        return isCodValid;
    }
  }, [
    bagCount,
    isCardValid,
    isCodValid,
    isNetBankingValid,
    isUpiValid,
    method,
    selectedAddress,
  ]);

  const fillTestCard = (digits: string, holder = 'AARAV MEHTA') => {
    setSelectedSavedCardId(null);
    setCardNumber(formatCardNumber(digits));
    setCardExpiry('09/29');
    setCardCvv('424');
    setCardName(holder);
    setCardTouched({});
  };

  const getPaymentSummary = (): string => {
    if (method === 'upi') {
      if (upiId.trim()) return `UPI · ${upiId.trim()}`;
      return `UPI · ${selectedUpiApp}`;
    }
    if (method === 'card') {
      if (selectedSavedCardId) {
        const sc = SAVED_CARDS.find((c) => c.id === selectedSavedCardId);
        return sc ? `${sc.brand} •••• ${sc.last4}` : 'Saved Card';
      }
      const clean = cardNumber.replace(/\D/g, '');
      return `${detectedBrand} •••• ${clean.slice(-4)}`;
    }
    if (method === 'netbanking') {
      return `Net Banking · ${selectedBank}`;
    }
    return 'Cash on Delivery';
  };

  const shouldSimulateFailure = (): { fail: boolean; reason: string } => {
    if (method === 'upi' && upiId.trim().toLowerCase() === 'fail@upi') {
      return {
        fail: true,
        reason: 'UPI collect request declined by bank (simulated fail@upi path).',
      };
    }
    if (method === 'card' && !selectedSavedCardId) {
      const clean = cardNumber.replace(/\D/g, '');
      if (clean.endsWith('0000')) {
        return {
          fail: true,
          reason: 'Card authorization declined by issuer (simulated 0000 card path).',
        };
      }
    }
    return { fail: false, reason: '' };
  };

  const handlePay = () => {
    if (!isPaymentValid || processingLockRef.current) return;
    processingLockRef.current = true;
    setIsProcessing(true);
    setProcessingStep(
      method === 'cod'
        ? 'Confirming Cash on Delivery order...'
        : 'Connecting to encrypted mock gateway...'
    );

    window.setTimeout(() => {
      setProcessingStep(
        method === 'cod' ? 'Allocating dispatch slot...' : 'Verifying authorization...'
      );
    }, 650);

    window.setTimeout(() => {
      const summary = getPaymentSummary();
      const failureCheck = shouldSimulateFailure();
      if (failureCheck.fail) {
        recordPaymentFailure(breakdown.payable, summary, failureCheck.reason);
        processingLockRef.current = false;
        setIsProcessing(false);
        navigate('/success?status=failed');
        return;
      }

      completeOrder(summary, method);
      processingLockRef.current = false;
      setIsProcessing(false);
      navigate('/success');
    }, 1450);
  };

  if (bagCount === 0) {
    return (
      <div className="mx-auto max-w-[900px] px-4 sm:px-6 py-14 text-center">
        <div className="surface-raised p-10">
          <p className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#57554d]">
            04 / CHECKOUT UNAVAILABLE
          </p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-black tracking-tight">
            Your bag is empty.
          </h1>
          <p className="mt-3 text-sm text-[#57554d]">
            Add at least one item to your bag before proceeding to checkout.
          </p>
          <Link
            to="/"
            className="mt-6 min-h-[48px] inline-flex items-center justify-center bg-[#121210] text-[#e8ff42] px-6 py-3 text-sm font-bold uppercase tracking-[0.06em]"
          >
            Back to Catalogue
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-8 sm:py-12 pb-32 lg:pb-16">
      {/* Header + Trust Strip */}
      <div className="border-b border-[#121210]/20 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#57554d]">
            04 / ADDRESS &amp; PAYMENT
          </p>
          <h1 className="mt-2 text-4xl sm:text-6xl font-black display-hero">
            Secure{' '}
            <span className="font-serif-editorial font-light text-[#2449d8]">
              checkout.
            </span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-2 border border-[#121210]/25 bg-[#faf8f3] px-3.5 py-2 text-xs font-medium text-[#121210]">
            <ShieldCheck className="h-4 w-4 text-[#1b6e35]" aria-hidden="true" />
            <span>Mock Sandbox · Zero real card data stored</span>
          </div>
          <Link
            to="/bag"
            className="min-h-[44px] inline-flex items-center gap-1.5 px-3 font-mono-tech text-[11px] uppercase tracking-[0.12em] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Edit Bag</span>
          </Link>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Address, Delivery Slot, Payment Methods */}
        <div className="lg:col-span-7 space-y-8">
          {/* 1. Delivery Address */}
          <section aria-label="Delivery address" className="surface-raised p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#121210]/15 pb-4">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-7 w-7 items-center justify-center bg-[#121210] text-[#e8ff42] font-mono-tech text-xs font-bold">
                  01
                </span>
                <h2 className="text-lg font-black tracking-tight">Delivery Address</h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowAllAddresses((v) => !v)}
                  className="min-h-[40px] px-3 border border-[#121210]/25 bg-[#f3f0e8] font-mono-tech text-[11px] uppercase tracking-[0.08em] hover:border-[#121210] transition-colors"
                >
                  {showAllAddresses ? 'Done' : 'Change'}
                </button>
                <button
                  type="button"
                  onClick={() => setAddressModalOpen(true)}
                  className="min-h-[40px] inline-flex items-center gap-1 px-3 border border-[#121210] bg-[#e8ff42] font-mono-tech text-[11px] uppercase tracking-[0.08em] font-medium hover:bg-[#121210] hover:text-[#e8ff42] transition-colors"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add New</span>
                </button>
              </div>
            </div>

            {!showAllAddresses ? (
              <div className="mt-4 flex items-start gap-3">
                <MapPin className="h-5 w-5 text-[#2449d8] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-base">{selectedAddress.fullName}</span>
                    <span className="border border-[#121210] bg-[#e8ff42] px-2 py-0.5 font-mono-tech text-[10px] uppercase">
                      {selectedAddress.tag}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-[#57554d]">
                    {selectedAddress.line1}
                    {selectedAddress.line2 ? `, ${selectedAddress.line2}` : ''}
                  </p>
                  <p className="text-sm text-[#57554d]">
                    {selectedAddress.city}, {selectedAddress.state} —{' '}
                    <span className="font-mono-tech font-medium text-[#121210]">
                      {selectedAddress.pincode}
                    </span>
                  </p>
                  <p className="mt-1 font-mono-tech text-xs text-[#57554d]">
                    Mobile: +91 {selectedAddress.phone}
                  </p>
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {addresses.map((addr) => {
                  const active = addr.id === selectedAddress.id;
                  return (
                    <label
                      key={addr.id}
                      className={`flex items-start gap-3 border p-4 cursor-pointer transition-colors ${
                        active
                          ? 'border-[#121210] bg-[#e8ff42]/30'
                          : 'border-[#121210]/20 bg-[#f3f0e8] hover:border-[#121210]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="delivery-address"
                        checked={active}
                        onChange={() => {
                          selectAddress(addr.id);
                          setShowAllAddresses(false);
                        }}
                        className="mt-1 h-4 w-4 accent-[#2449d8]"
                      />
                      <div className="text-sm">
                        <div className="flex items-center gap-2">
                          <span className="font-bold">{addr.fullName}</span>
                          <span className="border border-[#121210]/30 bg-[#faf8f3] px-1.5 py-0.5 font-mono-tech text-[10px] uppercase">
                            {addr.tag}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[#57554d]">
                          {addr.line1}
                          {addr.line2 ? `, ${addr.line2}` : ''}, {addr.city}, {addr.state}{' '}
                          — {addr.pincode}
                        </p>
                        <p className="mt-0.5 font-mono-tech text-xs text-[#57554d]">
                          +91 {addr.phone}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>
            )}
          </section>

          {/* 2. Delivery Slot Picker */}
          <section aria-label="Delivery slot" className="surface-raised p-5 sm:p-6">
            <div className="flex items-center gap-2.5 border-b border-[#121210]/15 pb-4">
              <span className="inline-flex h-7 w-7 items-center justify-center bg-[#121210] text-[#e8ff42] font-mono-tech text-xs font-bold">
                02
              </span>
              <h2 className="text-lg font-black tracking-tight">Delivery Window</h2>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
              {DELIVERY_SLOTS.map((slot) => {
                const active = slot.id === selectedSlot.id;
                return (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => selectDeliverySlot(slot.id)}
                    className={`min-h-[64px] text-left border p-3.5 transition-colors ${
                      active
                        ? 'border-[#121210] bg-[#121210] text-[#f3f0e8]'
                        : 'border-[#121210]/25 bg-[#f3f0e8] text-[#121210] hover:border-[#121210]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold">{slot.label}</span>
                      <Truck
                        className={`h-3.5 w-3.5 ${
                          active ? 'text-[#e8ff42]' : 'text-[#57554d]'
                        }`}
                      />
                    </div>
                    <p
                      className={`mt-1 text-[11px] leading-snug ${
                        active ? 'text-[#f3f0e8]/75' : 'text-[#57554d]'
                      }`}
                    >
                      {slot.sublabel}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 3. Payment Methods */}
          <section aria-label="Payment method" className="surface-raised p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3 border-b border-[#121210]/15 pb-4">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-7 w-7 items-center justify-center bg-[#121210] text-[#e8ff42] font-mono-tech text-xs font-bold">
                  03
                </span>
                <h2 className="text-lg font-black tracking-tight">Payment Method</h2>
              </div>
              <span className="inline-flex items-center gap-1 font-mono-tech text-[10px] uppercase tracking-[0.1em] text-[#57554d]">
                <Lock className="h-3 w-3" />
                TLS Mocked
              </span>
            </div>

            {/* Method Selector Tabs */}
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {(
                [
                  { id: 'upi', label: 'UPI', icon: Smartphone },
                  { id: 'card', label: 'Card', icon: CreditCard },
                  { id: 'netbanking', label: 'Net Banking', icon: Building2 },
                  { id: 'cod', label: 'Cash (COD)', icon: Banknote },
                ] as const
              ).map(({ id, label, icon: Icon }) => {
                const active = method === id;
                const disabled = id === 'cod' && !codAllowed;
                return (
                  <button
                    key={id}
                    type="button"
                    disabled={disabled}
                    onClick={() => handleMethodChange(id)}
                    className={`min-h-[52px] border px-3 py-2.5 flex flex-col items-start justify-center gap-1 transition-colors ${
                      disabled
                        ? 'border-[#121210]/15 bg-[#ebe6da] text-[#78756b] cursor-not-allowed'
                        : active
                          ? 'border-[#121210] bg-[#121210] text-[#e8ff42]'
                          : 'border-[#121210]/25 bg-[#f3f0e8] text-[#121210] hover:border-[#121210]'
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span className="text-xs font-bold tracking-tight">{label}</span>
                  </button>
                );
              })}
            </div>

            {!codAllowed && (
              <p className="mt-2.5 font-mono-tech text-[11px] text-[#57554d]">
                Cash on Delivery is available only for orders under{' '}
                {formatINR(COD_MAX_ORDER)} (your total is {formatINR(breakdown.payable)}).
              </p>
            )}

            {/* Active Method Form Body */}
            <div className="mt-5 border-t border-[#121210]/15 pt-5">
              {/* UPI */}
              {method === 'upi' && (
                <div className="space-y-5">
                  <div>
                    <p className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#57554d] mb-2.5">
                      Choose UPI App
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {UPI_APPS.map((app) => {
                        const selected = selectedUpiApp === app.name && upiId.trim() === '';
                        return (
                          <button
                            key={app.name}
                            type="button"
                            onClick={() => {
                              setSelectedUpiApp(app.name);
                              setUpiId('');
                              setUpiTouched(false);
                            }}
                            className={`min-h-[52px] border px-3.5 py-2.5 flex items-center justify-between transition-colors ${
                              selected
                                ? 'border-[#2449d8] bg-[#2449d8] text-[#ffffff]'
                                : 'border-[#121210]/25 bg-[#f3f0e8] text-[#121210] hover:border-[#121210]'
                            }`}
                          >
                            <div className="text-left">
                              <div className="text-xs font-bold">{app.name}</div>
                              <div
                                className={`font-mono-tech text-[10px] ${
                                  selected ? 'text-[#e8ff42]' : 'text-[#57554d]'
                                }`}
                              >
                                {app.handleHint}
                              </div>
                            </div>
                            {selected && <Check className="h-4 w-4 text-[#e8ff42]" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="h-px flex-1 bg-[#121210]/15" />
                    <span className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#57554d]">
                      OR ENTER UPI ID
                    </span>
                    <span className="h-px flex-1 bg-[#121210]/15" />
                  </div>

                  <div>
                    <label
                      htmlFor="upi-id-input"
                      className="block font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#57554d] mb-1.5"
                    >
                      UPI ID (VPA)
                    </label>
                    <input
                      id="upi-id-input"
                      type="text"
                      value={upiId}
                      onChange={(e) => {
                        setUpiId(e.target.value);
                        if (e.target.value.trim()) setSelectedUpiApp(null);
                      }}
                      onBlur={() => setUpiTouched(true)}
                      placeholder="e.g. aarav@okaxis (try fail@upi to test failure)"
                      className="surface-inset w-full min-h-[46px] px-3.5 py-2.5 text-sm font-mono-tech"
                    />
                    {upiTouched && upiError && (
                      <p className="mt-1.5 text-xs font-semibold text-[#c62828]">
                        {upiError}
                      </p>
                    )}
                    <p className="mt-1.5 font-mono-tech text-[10px] text-[#57554d]">
                      Sandbox tip: Use <code className="bg-[#e8ff42] px-1">fail@upi</code>{' '}
                      to preview the payment failure &amp; retry flow.
                    </p>
                  </div>
                </div>
              )}

              {/* Card */}
              {method === 'card' && (
                <div className="space-y-5">
                  {/* Saved Masked Cards */}
                  <div>
                    <p className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#57554d] mb-2.5">
                      Saved Cards
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {SAVED_CARDS.map((sc) => {
                        const active = selectedSavedCardId === sc.id;
                        return (
                          <div
                            key={sc.id}
                            className={`border p-3.5 transition-colors ${
                              active
                                ? 'border-[#121210] bg-[#e8ff42]/40'
                                : 'border-[#121210]/20 bg-[#f3f0e8]'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedSavedCardId(active ? null : sc.id);
                                setSavedCardCvv('');
                              }}
                              className="w-full text-left flex items-center justify-between"
                            >
                              <div>
                                <div className="text-xs font-black uppercase tracking-wide">
                                  {sc.brand} •••• {sc.last4}
                                </div>
                                <div className="font-mono-tech text-[10px] text-[#57554d]">
                                  Expires {sc.expiry}
                                </div>
                              </div>
                              <span className="font-mono-tech text-[10px] uppercase text-[#2449d8] font-semibold">
                                {active ? 'Selected' : 'Use'}
                              </span>
                            </button>

                            {active && (
                              <div className="mt-3 pt-2.5 border-t border-[#121210]/15 flex items-center gap-2">
                                <input
                                  type="password"
                                  inputMode="numeric"
                                  maxLength={3}
                                  value={savedCardCvv}
                                  onChange={(e) =>
                                    setSavedCardCvv(e.target.value.replace(/\D/g, ''))
                                  }
                                  placeholder="CVV"
                                  aria-label={`CVV for saved ${sc.brand} ending ${sc.last4}`}
                                  className="surface-inset w-24 min-h-[40px] px-3 py-1.5 text-sm font-mono-tech"
                                />
                                <span className="text-[11px] text-[#57554d]">
                                  Enter 3-digit CVV
                                </span>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Or New Card Form */}
                  <div className="border-t border-[#121210]/15 pt-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <span className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#57554d]">
                        Or Enter New Card
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => fillTestCard('4111111111111111')}
                          className="border border-[#121210]/25 bg-[#f3f0e8] px-2 py-1 font-mono-tech text-[10px] hover:bg-[#e8ff42]"
                        >
                          Fill Visa
                        </button>
                        <button
                          type="button"
                          onClick={() => fillTestCard('5500000000000004')}
                          className="border border-[#121210]/25 bg-[#f3f0e8] px-2 py-1 font-mono-tech text-[10px] hover:bg-[#e8ff42]"
                        >
                          Fill MC
                        </button>
                        <button
                          type="button"
                          onClick={() => fillTestCard('6070950000000007')}
                          className="border border-[#121210]/25 bg-[#f3f0e8] px-2 py-1 font-mono-tech text-[10px] hover:bg-[#e8ff42]"
                        >
                          Fill RuPay
                        </button>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label
                            htmlFor="card-number"
                            className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#57554d]"
                          >
                            Card Number *
                          </label>
                          {detectedBrand !== 'Unknown' && !selectedSavedCardId && (
                            <span className="bg-[#121210] text-[#e8ff42] px-2 py-0.5 font-mono-tech text-[10px] uppercase tracking-[0.1em]">
                              {detectedBrand}
                            </span>
                          )}
                        </div>
                        <input
                          id="card-number"
                          type="text"
                          inputMode="numeric"
                          autoComplete="cc-number"
                          value={cardNumber}
                          onChange={(e) => {
                            setSelectedSavedCardId(null);
                            setCardNumber(formatCardNumber(e.target.value));
                          }}
                          onBlur={() =>
                            setCardTouched((p) => ({ ...p, number: true }))
                          }
                          placeholder="0000 0000 0000 0000"
                          className="surface-inset w-full min-h-[46px] px-3.5 py-2.5 text-sm font-mono-tech tracking-wider"
                        />
                        {!selectedSavedCardId && cardTouched.number && cardErrors.number && (
                          <p className="mt-1 text-xs font-semibold text-[#c62828]">
                            {cardErrors.number}
                          </p>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="card-expiry"
                            className="block font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#57554d] mb-1.5"
                          >
                            Expiry (MM/YY) *
                          </label>
                          <input
                            id="card-expiry"
                            type="text"
                            inputMode="numeric"
                            autoComplete="cc-exp"
                            maxLength={5}
                            value={cardExpiry}
                            onChange={(e) => {
                              setSelectedSavedCardId(null);
                              setCardExpiry(formatExpiryInput(e.target.value));
                            }}
                            onBlur={() =>
                              setCardTouched((p) => ({ ...p, expiry: true }))
                            }
                            placeholder="MM/YY"
                            className="surface-inset w-full min-h-[46px] px-3.5 py-2.5 text-sm font-mono-tech"
                          />
                          {!selectedSavedCardId && cardTouched.expiry && cardErrors.expiry && (
                            <p className="mt-1 text-xs font-semibold text-[#c62828]">
                              {cardErrors.expiry}
                            </p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="card-cvv"
                            className="block font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#57554d] mb-1.5"
                          >
                            CVV *
                          </label>
                          <div className="relative">
                            <input
                              id="card-cvv"
                              type={showCvv ? 'text' : 'password'}
                              inputMode="numeric"
                              autoComplete="cc-csc"
                              maxLength={3}
                              value={cardCvv}
                              onChange={(e) => {
                                setSelectedSavedCardId(null);
                                setCardCvv(e.target.value.replace(/\D/g, ''));
                              }}
                              onBlur={() =>
                                setCardTouched((p) => ({ ...p, cvv: true }))
                              }
                              placeholder="123"
                              className="surface-inset w-full min-h-[46px] pl-3.5 pr-11 py-2.5 text-sm font-mono-tech"
                            />
                            <button
                              type="button"
                              onClick={() => setShowCvv((v) => !v)}
                              aria-label={showCvv ? 'Hide CVV' : 'Show CVV'}
                              className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[38px] min-w-[38px] inline-flex items-center justify-center text-[#57554d]"
                            >
                              {showCvv ? (
                                <EyeOff className="h-4 w-4" />
                              ) : (
                                <Eye className="h-4 w-4" />
                              )}
                            </button>
                          </div>
                          {!selectedSavedCardId && cardTouched.cvv && cardErrors.cvv && (
                            <p className="mt-1 text-xs font-semibold text-[#c62828]">
                              {cardErrors.cvv}
                            </p>
                          )}
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="card-name"
                          className="block font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#57554d] mb-1.5"
                        >
                          Name on Card *
                        </label>
                        <input
                          id="card-name"
                          type="text"
                          autoComplete="cc-name"
                          value={cardName}
                          onChange={(e) => {
                            setSelectedSavedCardId(null);
                            setCardName(e.target.value);
                          }}
                          onBlur={() =>
                            setCardTouched((p) => ({ ...p, name: true }))
                          }
                          placeholder="As printed on card"
                          className="surface-inset w-full min-h-[46px] px-3.5 py-2.5 text-sm uppercase"
                        />
                        {!selectedSavedCardId && cardTouched.name && cardErrors.name && (
                          <p className="mt-1 text-xs font-semibold text-[#c62828]">
                            {cardErrors.name}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Net Banking */}
              {method === 'netbanking' && (
                <div className="space-y-4">
                  <div>
                    <p className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#57554d] mb-2.5">
                      Popular Banks
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {POPULAR_BANKS.map((bank) => {
                        const active = selectedBank === bank;
                        return (
                          <button
                            key={bank}
                            type="button"
                            onClick={() => setSelectedBank(bank)}
                            className={`min-h-[44px] border px-3.5 py-2 text-left text-xs font-bold flex items-center justify-between transition-colors ${
                              active
                                ? 'border-[#121210] bg-[#121210] text-[#e8ff42]'
                                : 'border-[#121210]/25 bg-[#f3f0e8] text-[#121210] hover:border-[#121210]'
                            }`}
                          >
                            <span>{bank}</span>
                            {active && <Check className="h-4 w-4" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="all-banks-select"
                      className="block font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#57554d] mb-1.5"
                    >
                      All Supported Banks
                    </label>
                    <select
                      id="all-banks-select"
                      value={selectedBank}
                      onChange={(e) => setSelectedBank(e.target.value)}
                      className="surface-inset w-full min-h-[46px] px-3.5 py-2 text-sm font-medium"
                    >
                      <option value="">Select your bank...</option>
                      {ALL_BANKS.map((bank) => (
                        <option key={bank} value={bank}>
                          {bank}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {/* Cash on Delivery */}
              {method === 'cod' && (
                <div className="border border-[#121210]/20 bg-[#f3f0e8] p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold">Cash / UPI on Delivery</span>
                    <span className="bg-[#e8ff42] border border-[#121210] px-2 py-0.5 font-mono-tech text-[10px] uppercase">
                      No extra fee
                    </span>
                  </div>
                  <p className="text-xs text-[#57554d] leading-relaxed">
                    Pay {formatINR(breakdown.payable)} in cash or via QR scan at your
                    doorstep when the parcel arrives. Available on orders under{' '}
                    {formatINR(COD_MAX_ORDER)}.
                  </p>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Right Sticky Order Summary Panel (Desktop) */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
          <div className="hidden lg:block surface-raised p-5">
            <p className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#57554d] mb-3">
              ITEMS IN ORDER ({bagCount})
            </p>
            <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
              {bagLines.map(({ product, variant, quantity }) => (
                <div
                  key={`${product.id}-${variant.id}`}
                  className="flex items-center justify-between gap-3 text-xs border-b border-[#121210]/10 pb-2.5 last:border-b-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-[#121210] truncate">
                      {product.name}
                    </div>
                    <div className="font-mono-tech text-[10px] text-[#57554d]">
                      {variant.label} × {quantity}
                    </div>
                  </div>
                  <span className="font-mono-tech font-semibold shrink-0">
                    {formatINR(product.price * quantity)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="hidden lg:block">
            <PriceSummaryPanel showCouponLink={false} compact={true} />
          </div>

          <button
            type="button"
            disabled={!isPaymentValid || isProcessing}
            onClick={handlePay}
            className={`hidden lg:flex w-full min-h-[56px] px-6 py-4 items-center justify-between text-base font-bold transition-colors ${
              isPaymentValid && !isProcessing
                ? 'bg-[#2449d8] text-[#ffffff] hover:bg-[#1b38ad] shadow-[4px_4px_0_#121210]'
                : 'bg-[#121210]/15 text-[#57554d] cursor-not-allowed'
            }`}
          >
            {isProcessing ? (
              <span className="inline-flex items-center gap-2.5 mx-auto">
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>{processingStep}</span>
              </span>
            ) : (
              <>
                <span>
                  {method === 'cod'
                    ? `Place Order · ${formatINR(breakdown.payable)}`
                    : `Pay ${formatINR(breakdown.payable)}`}
                </span>
                <span className="font-mono-tech">→</span>
              </>
            )}
          </button>

          {!isPaymentValid && (
            <p className="hidden lg:block font-mono-tech text-[11px] text-[#57554d] text-center">
              Complete your selected payment details above to enable Pay.
            </p>
          )}
        </aside>
      </div>

      {/* Mobile Sticky Bottom Pay Bar + Expandable Summary */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-[#121210] bg-[#f3f0e8] shadow-[0_-6px_20px_rgba(18,18,16,0.14)]">
        {mobileSummaryOpen && (
          <div className="border-b border-[#121210]/20 max-h-[55vh] overflow-y-auto p-4 bg-[#faf8f3]">
            <PriceSummaryPanel showCouponLink={false} compact={true} />
          </div>
        )}

        <div className="px-4 py-3 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setMobileSummaryOpen((v) => !v)}
            className="min-h-[44px] text-left flex items-center gap-1.5"
            aria-expanded={mobileSummaryOpen}
          >
            <div>
              <div className="font-mono-tech text-[10px] uppercase tracking-[0.1em] text-[#57554d] flex items-center gap-1">
                <span>PAYABLE</span>
                {mobileSummaryOpen ? (
                  <ChevronDown className="h-3.5 w-3.5" />
                ) : (
                  <ChevronUp className="h-3.5 w-3.5" />
                )}
              </div>
              <div className="text-lg font-black font-mono-tech">
                {formatINR(breakdown.payable)}
              </div>
            </div>
          </button>

          <button
            type="button"
            disabled={!isPaymentValid || isProcessing}
            onClick={handlePay}
            className={`min-h-[48px] flex-1 max-w-[240px] px-4 py-3 flex items-center justify-center gap-2 text-sm font-bold transition-colors ${
              isPaymentValid && !isProcessing
                ? 'bg-[#2449d8] text-[#ffffff]'
                : 'bg-[#121210]/15 text-[#57554d] cursor-not-allowed'
            }`}
          >
            {isProcessing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="truncate">Processing...</span>
              </>
            ) : (
              <span>
                {method === 'cod'
                  ? `Order ${formatINR(breakdown.payable)}`
                  : `Pay ${formatINR(breakdown.payable)} →`}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Add Address Modal */}
      <AddressModal
        open={addressModalOpen}
        onClose={() => setAddressModalOpen(false)}
        onSave={addAddress}
      />
    </div>
  );
};
