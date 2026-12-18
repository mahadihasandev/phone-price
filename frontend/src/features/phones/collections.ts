import type { PhoneCollectionKind, PhoneSummary } from '@/features/phones/types';

export interface PhoneCollectionMeta {
  kind: PhoneCollectionKind;
  badge: string;
  title: string;
  subtitle: string;
  heroDescription: string;
  ctaLabel: string;
  gradientStart: string;
  gradientEnd: string;
  badgeBg: string;
  badgeText: string;
  orbColor: string;
  icon: {
    ios: 'sparkles' | 'tag' | 'checkmark.seal';
    android: 'auto_awesome' | 'sell' | 'verified';
    web: 'auto_awesome' | 'sell' | 'verified';
  };
}

export const PHONE_COLLECTIONS: readonly PhoneCollectionMeta[] = [
  {
    kind: 'value',
    badge: 'TOP VALUE FOR MONEY',
    title: 'Best Specs Per Taka',
    subtitle: 'High RAM, flagship sensors & biggest savings',
    heroDescription:
      'Ranked by hardware power, memory-per-taka ratio, and live unofficial savings across every listed brand.',
    ctaLabel: 'Explore Value',
    gradientStart: '#0F172A',
    gradientEnd: '#1D4ED8',
    badgeBg: 'rgba(250, 204, 21, 0.22)',
    badgeText: '#FDE047',
    orbColor: 'rgba(96, 165, 250, 0.24)',
    icon: {
      ios: 'sparkles',
      android: 'auto_awesome',
      web: 'auto_awesome',
    },
  },
  {
    kind: 'budget',
    badge: 'LOWEST PRICED PHONES',
    title: 'Lowest Price Picks',
    subtitle: 'Smart everyday picks from the lowest price up',
    heroDescription:
      'Ordered from the most affordable unofficial market price upward so you find smart buys fast.',
    ctaLabel: 'Browse Lowest',
    gradientStart: '#064E3B',
    gradientEnd: '#059669',
    badgeBg: 'rgba(167, 243, 208, 0.20)',
    badgeText: '#A7F3D0',
    orbColor: 'rgba(52, 211, 153, 0.24)',
    icon: {
      ios: 'tag',
      android: 'sell',
      web: 'sell',
    },
  },
  {
    kind: 'reasonable',
    badge: 'REASONABLE PRICE PICKS',
    title: 'Mid-Range Sweet Spot',
    subtitle: 'Balanced cameras, crisp AMOLED & smart prices',
    heroDescription:
      'Curated balanced smartphones sitting cleanly inside the catalog sweet-spot tier without flagship markup.',
    ctaLabel: 'See Sweet Spots',
    gradientStart: '#312E81',
    gradientEnd: '#6D28D9',
    badgeBg: 'rgba(244, 114, 182, 0.22)',
    badgeText: '#FBCFE8',
    orbColor: 'rgba(167, 139, 250, 0.25)',
    icon: {
      ios: 'checkmark.seal',
      android: 'verified',
      web: 'verified',
    },
  },
] as const;

export function getPhoneCollectionMeta(kind: string | undefined): PhoneCollectionMeta {
  return (
    PHONE_COLLECTIONS.find((item) => item.kind === kind) ??
    PHONE_COLLECTIONS[0]
  );
}

function parseNumericRam(ram: string | null): number {
  if (!ram) {
    return 0;
  }
  const match = ram.match(/(\d+(?:\.\d+)?)/);
  return match ? Number.parseFloat(match[1]) : 0;
}

function parseEffectivePrice(phone: PhoneSummary): number {
  const numeric = Number.parseFloat(phone.discountPrice ?? phone.price);
  return Number.isFinite(numeric) ? numeric : Number.MAX_SAFE_INTEGER;
}

/**
 * Selects the best representative smartphone preview for a given banner slide.
 */
export function pickCollectionPreviewPhone(
  phones: readonly PhoneSummary[],
  kind: PhoneCollectionKind
): PhoneSummary | null {
  if (phones.length === 0) {
    return null;
  }

  const sortedByPrice = [...phones].sort(
    (a, b) => parseEffectivePrice(a) - parseEffectivePrice(b)
  );

  if (kind === 'budget') {
    return sortedByPrice[0] ?? null;
  }

  if (kind === 'value') {
    const byValue = [...phones].sort((a, b) => {
      const scoreA = parseNumericRam(a.ram) / Math.max(1, parseEffectivePrice(a) / 10_000);
      const scoreB = parseNumericRam(b.ram) / Math.max(1, parseEffectivePrice(b) / 10_000);
      return scoreB - scoreA;
    });
    return byValue[0] ?? null;
  }

  const midIndex = Math.min(sortedByPrice.length - 1, Math.floor(sortedByPrice.length * 0.4));
  return sortedByPrice[midIndex] ?? sortedByPrice[0] ?? null;
}
