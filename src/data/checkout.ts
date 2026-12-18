import type { Address, DeliverySlot, SavedCard, UpiApp } from '../types/store';

export const INITIAL_ADDRESSES: Address[] = [
  {
    id: 'addr-1',
    fullName: 'Aarav Mehta',
    phone: '9876543210',
    pincode: '110016',
    line1: 'B-42, Hauz Khas Enclave, Block B',
    line2: 'Near Deer Park Gate 2',
    city: 'New Delhi',
    state: 'Delhi',
    tag: 'Studio',
  },
  {
    id: 'addr-2',
    fullName: 'Aarav Mehta',
    phone: '9876543210',
    pincode: '560038',
    line1: '408, 12th Main Road, HAL 2nd Stage',
    line2: 'Indiranagar',
    city: 'Bengaluru',
    state: 'Karnataka',
    tag: 'Work',
  },
];

export const SAVED_CARDS: SavedCard[] = [
  {
    id: 'card-saved-visa',
    brand: 'Visa',
    last4: '4242',
    expiry: '08/29',
    holderName: 'AARAV MEHTA',
  },
  {
    id: 'card-saved-rupay',
    brand: 'RuPay',
    last4: '6521',
    expiry: '11/28',
    holderName: 'AARAV MEHTA',
  },
];

export const UPI_APPS: Array<{ name: UpiApp; handleHint: string; shortCode: string }> = [
  { name: 'Google Pay', handleHint: '@okicici / @okaxis', shortCode: 'GPay' },
  { name: 'PhonePe', handleHint: '@ybl / @ibl', shortCode: 'Pe' },
  { name: 'Paytm', handleHint: '@paytm / @ptsbi', shortCode: 'Paytm' },
];

export const POPULAR_BANKS = [
  'HDFC Bank',
  'ICICI Bank',
  'State Bank of India',
  'Axis Bank',
  'Kotak Mahindra Bank',
];

export const ALL_BANKS = [
  'HDFC Bank',
  'ICICI Bank',
  'State Bank of India',
  'Axis Bank',
  'Kotak Mahindra Bank',
  'IndusInd Bank',
  'Yes Bank',
  'IDFC First Bank',
  'Federal Bank',
  'Bank of Baroda',
  'Punjab National Bank',
  'Union Bank of India',
  'Canara Bank',
  'HSBC India',
];

export const DELIVERY_SLOTS: DeliverySlot[] = [
  {
    id: 'express',
    label: 'Express Dispatch',
    sublabel: 'Arrives in 2 days · Tracked air courier',
    etaDays: 2,
  },
  {
    id: 'standard',
    label: 'Standard Studio Parcel',
    sublabel: 'Arrives in 4 days · Carbon-neutral',
    etaDays: 4,
  },
  {
    id: 'weekend',
    label: 'Weekend Window',
    sublabel: 'Saturday 10 AM – 6 PM delivery',
    etaDays: 5,
  },
];

export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];
