import type { CardBrand } from '../types/store';

export function detectCardBrand(rawNumber: string): CardBrand {
  const digits = rawNumber.replace(/\D/g, '');
  if (!digits) return 'Unknown';

  // RuPay prefixes checked before Mastercard 5x and generic 6x ranges
  if (/^(60|6521|6522|81|82|508)/.test(digits)) {
    return 'RuPay';
  }

  if (/^4/.test(digits)) {
    return 'Visa';
  }

  if (
    /^5[1-5]/.test(digits) ||
    /^(222[1-9]|22[3-9]\d|2[3-6]\d{2}|27[01]\d|2720)/.test(digits)
  ) {
    return 'Mastercard';
  }

  return 'Unknown';
}

export function formatCardNumber(rawNumber: string): string {
  const digits = rawNumber.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function formatExpiryInput(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function isValidLuhn(rawNumber: string): boolean {
  const digits = rawNumber.replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return false;

  let sum = 0;
  let shouldDouble = false;

  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let d = Number(digits[i]);
    if (shouldDouble) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    shouldDouble = !shouldDouble;
  }

  return sum % 10 === 0;
}

export function validateCardNumber(rawNumber: string): string | null {
  const digits = rawNumber.replace(/\D/g, '');
  if (!digits) return 'Enter your 16-digit card number';
  if (digits.length < 16) return `Enter all 16 digits (${digits.length}/16)`;
  const brand = detectCardBrand(digits);
  if (brand === 'Unknown') {
    return 'Only Visa, Mastercard, or RuPay cards are supported';
  }
  if (!isValidLuhn(digits)) {
    return 'Card number failed check — verify the digits';
  }
  return null;
}

export function validateCardExpiry(expiry: string, now = new Date()): string | null {
  const match = expiry.match(/^(\d{2})\/(\d{2})$/);
  if (!match) return 'Use MM/YY format';

  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);

  if (month < 1 || month > 12) return 'Enter a valid month (01–12)';

  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  if (year < currentYear || (year === currentYear && month < currentMonth)) {
    return 'Card is expired';
  }

  return null;
}

export function validateCvv(cvv: string): string | null {
  const digits = cvv.replace(/\D/g, '');
  if (digits.length !== 3) return 'Enter 3-digit CVV';
  return null;
}

export function validateUpiId(upiId: string): string | null {
  const trimmed = upiId.trim();
  if (!trimmed) return 'Enter your UPI ID (e.g. name@okaxis)';
  if (!/^[a-zA-Z0-9._-]{2,64}@[a-zA-Z]{2,32}$/.test(trimmed)) {
    return 'Enter a valid UPI ID like name@okaxis or user@ybl';
  }
  return null;
}

export function validateIndianPhone(phone: string): string | null {
  const digits = phone.replace(/\D/g, '');
  if (!/^[6-9]\d{9}$/.test(digits)) {
    return 'Enter a valid 10-digit Indian mobile number';
  }
  return null;
}

export function validatePincode(pincode: string): string | null {
  const digits = pincode.replace(/\D/g, '');
  if (!/^[1-9]\d{5}$/.test(digits)) {
    return 'Enter a valid 6-digit PIN code';
  }
  return null;
}
