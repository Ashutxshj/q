import React, { useEffect, useState } from 'react';
import { Check, Minus, Plus, Star, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types/store';
import { formatINR } from '../utils/format';
import { getDiscountPercent } from '../utils/pricing';
import { ProductImage } from './ProductImage';

interface VariantSheetProps {
  product: Product | null;
  onClose: () => void;
}

export const VariantSheet: React.FC<VariantSheetProps> = ({ product, onClose }) => {
  const { bag, addToBag } = useStore();
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [activeImageIdx, setActiveImageIdx] = useState<0 | 1>(0);

  useEffect(() => {
    if (!product) return;
    const firstAvailable = product.variants.find((v) => v.inStock) ?? product.variants[0];
    setSelectedVariantId(firstAvailable?.id ?? '');
    setQuantity(1);
    setActiveImageIdx(0);
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose, product]);

  if (!product) return null;

  const discountPct = getDiscountPercent(product.mrp, product.price);
  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const existingInBag = bag.find(
    (item) => item.productId === product.id && item.variantId === selectedVariant?.id
  );

  const handleConfirm = () => {
    if (!selectedVariant) return;
    addToBag(product.id, selectedVariant.id, quantity);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#121210]/65 backdrop-blur-[2px] p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="variant-sheet-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-2xl bg-[#f3f0e8] border-t sm:border border-[#121210] shadow-[0_20px_50px_rgba(18,18,16,0.35)] max-h-[92vh] overflow-y-auto animate-pop-reveal"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between border-b border-[#121210]/20 px-5 py-3.5">
          <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#57554d]">
            {product.indexLabel} / {product.category}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close variant selector"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center border border-[#121210]/20 hover:bg-[#121210] hover:text-[#f3f0e8] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12">
          {/* Image Column */}
          <div className="sm:col-span-5 border-b sm:border-b-0 sm:border-r border-[#121210]/20 bg-[#ebe6da] p-4 flex flex-col gap-3">
            <div className="aspect-[4/3] sm:aspect-square overflow-hidden border border-[#121210]/15">
              <ProductImage
                images={[product.images[activeImageIdx], product.images[activeImageIdx === 0 ? 1 : 0]]}
                alt={product.name}
                enableHoverSwap={false}
                className="h-full w-full"
              />
            </div>
            <div className="flex gap-2">
              {([0, 1] as const).map((idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`min-h-[44px] flex-1 border font-mono-tech text-[10px] uppercase tracking-[0.12em] transition-colors ${
                    activeImageIdx === idx
                      ? 'border-[#121210] bg-[#121210] text-[#e8ff42]'
                      : 'border-[#121210]/25 bg-[#faf8f3] text-[#121210] hover:border-[#121210]'
                  }`}
                >
                  View 0{idx + 1}
                </button>
              ))}
            </div>
          </div>

          {/* Details & Variant Selector */}
          <div className="sm:col-span-7 p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#2449d8] font-medium">
                  {product.brand}
                </span>
                <span className="inline-flex items-center gap-1 font-mono-tech text-[11px] text-[#57554d]">
                  <Star className="h-3.5 w-3.5 fill-[#121210] text-[#121210]" />
                  {product.rating.toFixed(1)}
                </span>
              </div>

              <h3
                id="variant-sheet-title"
                className="mt-1.5 text-2xl font-black tracking-[-0.03em] text-[#121210]"
              >
                {product.name}
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-[#57554d]">
                {product.description}
              </p>

              {/* Price Row */}
              <div className="mt-4 flex items-baseline gap-3 flex-wrap">
                <span className="text-2xl font-black tracking-[-0.02em]">
                  {formatINR(product.price)}
                </span>
                <span className="text-sm text-[#78756b] line-through">
                  {formatINR(product.mrp)}
                </span>
                <span className="bg-[#e8ff42] border border-[#121210] px-2 py-0.5 font-mono-tech text-[10px] font-medium uppercase tracking-[0.1em]">
                  {discountPct}% OFF
                </span>
              </div>

              {/* Variant Choice */}
              <div className="mt-5">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#57554d]">
                    Select {product.variantType}
                  </span>
                  <span className="text-xs font-semibold text-[#121210]">
                    {selectedVariant?.label}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  {product.variants.map((variant) => {
                    const isSelected = variant.id === selectedVariant?.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        disabled={!variant.inStock}
                        onClick={() => setSelectedVariantId(variant.id)}
                        className={`min-h-[44px] inline-flex items-center gap-2 border px-3.5 py-2 text-xs font-semibold transition-colors ${
                          isSelected
                            ? 'border-[#121210] bg-[#121210] text-[#f3f0e8]'
                            : 'border-[#121210]/30 bg-[#faf8f3] text-[#121210] hover:border-[#121210]'
                        }`}
                      >
                        {variant.swatch && (
                          <span
                            className="h-3.5 w-3.5 rounded-full border border-[#121210]/40 shrink-0"
                            style={{ backgroundColor: variant.swatch }}
                            aria-hidden="true"
                          />
                        )}
                        <span>{variant.label}</span>
                        {isSelected && <Check className="h-3.5 w-3.5 text-[#e8ff42]" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quantity Stepper */}
              <div className="mt-5 flex items-center justify-between border-t border-[#121210]/15 pt-4">
                <span className="font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#57554d]">
                  Quantity
                </span>
                <div className="inline-flex items-center border border-[#121210] bg-[#faf8f3]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center hover:bg-[#e8ff42] transition-colors"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="min-w-[40px] text-center font-mono-tech text-sm font-medium">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                    aria-label="Increase quantity"
                    className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center hover:bg-[#e8ff42] transition-colors"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Primary CTA */}
            <div className="pt-2">
              {existingInBag && (
                <p className="mb-2 font-mono-tech text-[11px] text-[#2449d8]">
                  Already {existingInBag.quantity} in bag with this variant — adding{' '}
                  {quantity} more.
                </p>
              )}
              <button
                type="button"
                onClick={handleConfirm}
                className="w-full min-h-[48px] bg-[#2449d8] text-[#ffffff] font-semibold text-sm tracking-tight px-5 py-3 flex items-center justify-between hover:bg-[#1b38ad] transition-colors"
              >
                <span>Add to Bag · {selectedVariant?.label}</span>
                <span className="font-mono-tech">{formatINR(product.price * quantity)} →</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
