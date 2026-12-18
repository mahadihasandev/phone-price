import type { PhoneCondition } from '@/features/phones/types';

export function formatCurrencyPrice(value: string | number, currency = 'BDT'): string {
  const numeric = typeof value === 'string' ? Number.parseFloat(value) : value;
  if (!Number.isFinite(numeric)) {
    return `${currency} 0`;
  }

  return `${currency} ${Math.round(numeric).toLocaleString('en-US')}`;
}

export function calculateDiscountPercent(price: string, discountPrice: string | null): number | null {
  if (!discountPrice) {
    return null;
  }

  const base = Number.parseFloat(price);
  const discounted = Number.parseFloat(discountPrice);

  if (!Number.isFinite(base) || !Number.isFinite(discounted) || base <= 0 || discounted >= base) {
    return null;
  }

  return Math.round(((base - discounted) / base) * 100);
}

export function calculateSavingsAmount(officialPrice: string, unofficialPrice: string | null): number | null {
  if (!unofficialPrice) {
    return null;
  }

  const official = Number.parseFloat(officialPrice);
  const unofficial = Number.parseFloat(unofficialPrice);

  if (!Number.isFinite(official) || !Number.isFinite(unofficial) || unofficial >= official) {
    return null;
  }

  return Math.round(official - unofficial);
}

export function formatPhoneCondition(condition: PhoneCondition): string {
  switch (condition) {
    case 'brand_new':
      return 'Brand New';
    case 'like_new':
      return 'Like New';
    case 'refurbished':
      return 'Refurbished';
    case 'used':
      return 'Used';
  }
}
