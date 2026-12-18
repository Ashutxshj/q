import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { INDIAN_STATES } from '../data/checkout';
import type { Address } from '../types/store';
import { validateIndianPhone, validatePincode } from '../utils/validation';

interface AddressModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (address: Omit<Address, 'id'>) => void;
}

export const AddressModal: React.FC<AddressModalProps> = ({ open, onClose, onSave }) => {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [pincode, setPincode] = useState('');
  const [line1, setLine1] = useState('');
  const [line2, setLine2] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('Delhi');
  const [tag, setTag] = useState<'Home' | 'Work' | 'Studio'>('Home');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose, open]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};

    if (fullName.trim().length < 2) nextErrors.fullName = 'Enter recipient full name';
    const phoneErr = validateIndianPhone(phone);
    if (phoneErr) nextErrors.phone = phoneErr;
    const pinErr = validatePincode(pincode);
    if (pinErr) nextErrors.pincode = pinErr;
    if (line1.trim().length < 5) nextErrors.line1 = 'Enter flat, house no., or street';
    if (city.trim().length < 2) nextErrors.city = 'Enter city';

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSave({
      fullName: fullName.trim(),
      phone: phone.replace(/\D/g, ''),
      pincode: pincode.replace(/\D/g, ''),
      line1: line1.trim(),
      line2: line2.trim() || undefined,
      city: city.trim(),
      state,
      tag,
    });

    setFullName('');
    setPhone('');
    setPincode('');
    setLine1('');
    setLine2('');
    setCity('');
    setErrors({});
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#121210]/65 backdrop-blur-[2px] p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-address-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg bg-[#f3f0e8] border-t sm:border border-[#121210] max-h-[92vh] overflow-y-auto animate-pop-reveal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#121210]/20 px-5 py-4">
          <h2 id="add-address-title" className="text-lg font-black tracking-tight">
            Add Delivery Address
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close address form"
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center border border-[#121210]/20 hover:bg-[#121210] hover:text-[#f3f0e8] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
          <div>
            <label className="block font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#57554d] mb-1.5">
              Full Name *
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Riya Sharma"
              autoComplete="name"
              className="surface-inset w-full min-h-[44px] px-3.5 py-2 text-sm"
            />
            {errors.fullName && (
              <p className="mt-1 text-xs text-[#c62828] font-medium">{errors.fullName}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#57554d] mb-1.5">
                Mobile Number *
              </label>
              <input
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                placeholder="10-digit mobile"
                autoComplete="tel"
                className="surface-inset w-full min-h-[44px] px-3.5 py-2 text-sm font-mono-tech"
              />
              {errors.phone && (
                <p className="mt-1 text-xs text-[#c62828] font-medium">{errors.phone}</p>
              )}
            </div>

            <div>
              <label className="block font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#57554d] mb-1.5">
                PIN Code *
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                placeholder="e.g. 400001"
                autoComplete="postal-code"
                className="surface-inset w-full min-h-[44px] px-3.5 py-2 text-sm font-mono-tech"
              />
              {errors.pincode && (
                <p className="mt-1 text-xs text-[#c62828] font-medium">{errors.pincode}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#57554d] mb-1.5">
              House / Flat / Street *
            </label>
            <input
              type="text"
              value={line1}
              onChange={(e) => setLine1(e.target.value)}
              placeholder="House no., building, street name"
              autoComplete="address-line1"
              className="surface-inset w-full min-h-[44px] px-3.5 py-2 text-sm"
            />
            {errors.line1 && (
              <p className="mt-1 text-xs text-[#c62828] font-medium">{errors.line1}</p>
            )}
          </div>

          <div>
            <label className="block font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#57554d] mb-1.5">
              Landmark / Area (Optional)
            </label>
            <input
              type="text"
              value={line2}
              onChange={(e) => setLine2(e.target.value)}
              placeholder="Locality or landmark"
              autoComplete="address-line2"
              className="surface-inset w-full min-h-[44px] px-3.5 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#57554d] mb-1.5">
                City *
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Mumbai"
                autoComplete="address-level2"
                className="surface-inset w-full min-h-[44px] px-3.5 py-2 text-sm"
              />
              {errors.city && (
                <p className="mt-1 text-xs text-[#c62828] font-medium">{errors.city}</p>
              )}
            </div>

            <div>
              <label className="block font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#57554d] mb-1.5">
                State *
              </label>
              <select
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="surface-inset w-full min-h-[44px] px-3 py-2 text-sm"
              >
                {INDIAN_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <span className="block font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#57554d] mb-1.5">
              Address Type
            </span>
            <div className="flex gap-2.5">
              {(['Home', 'Work', 'Studio'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTag(t)}
                  className={`min-h-[44px] flex-1 border text-xs font-bold uppercase tracking-[0.08em] transition-colors ${
                    tag === t
                      ? 'border-[#121210] bg-[#121210] text-[#e8ff42]'
                      : 'border-[#121210]/25 bg-[#faf8f3] text-[#121210]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="w-full min-h-[48px] bg-[#2449d8] text-[#ffffff] text-sm font-bold uppercase tracking-[0.06em] hover:bg-[#1b38ad] transition-colors"
          >
            Save &amp; Deliver Here
          </button>
        </form>
      </div>
    </div>
  );
};
