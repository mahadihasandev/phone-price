import type { PhoneCollectionKind, PhoneSummary } from '@/redux';
import { parseNumericRam } from '@/lib/format';

export interface WebCollectionMeta {
  kind: PhoneCollectionKind;
  badge: string;
  title: string;
  subtitle: string;
  heroDescription: string;
  ctaLabel: string;
  cardBgClass: string;
  borderClass: string;
  badgeClass: string;
  accentTextClass: string;
  ctaClass: string;
  rankBadgeClass: string;
}

export const WEB_COLLECTIONS: readonly WebCollectionMeta[] = [
  {
    kind: 'value',
    badge: 'TOP VALUE FOR MONEY',
    title: 'Best Specs Per Taka',
    subtitle: 'Maximum RAM, flagship sensors & biggest savings per taka',
    heroDescription:
      'Ranked on the backend by memory-per-taka ratio, hardware class, and live unofficial market savings.',
    ctaLabel: 'Explore Value List',
    cardBgClass: 'bg-gradient-to-br from-sky-50 via-blue-50/70 to-indigo-50',
    borderClass: 'border-blue-200/70 hover:border-blue-300',
    badgeClass: 'bg-amber-50 text-amber-700 border border-amber-200/80',
    accentTextClass: 'text-blue-700',
    ctaClass: 'bg-blue-600 text-white hover:bg-blue-700',
    rankBadgeClass: 'bg-blue-600 text-white',
  },
  {
    kind: 'budget',
    badge: 'LOWEST PRICED PHONES',
    title: 'Lowest Price Picks',
    subtitle: 'Most affordable smartphones ordered lowest price first',
    heroDescription:
      'Sorted cleanly from the most budget-friendly unofficial market price upward for effortless comparison.',
    ctaLabel: 'Browse Lowest Price',
    cardBgClass: 'bg-gradient-to-br from-emerald-50 via-teal-50/60 to-green-50',
    borderClass: 'border-emerald-200/70 hover:border-emerald-300',
    badgeClass: 'bg-emerald-100/80 text-emerald-800 border border-emerald-200/80',
    accentTextClass: 'text-emerald-700',
    ctaClass: 'bg-emerald-600 text-white hover:bg-emerald-700',
    rankBadgeClass: 'bg-emerald-600 text-white',
  },
  {
    kind: 'reasonable',
    badge: 'REASONABLE PRICE PICKS',
    title: 'Mid-Range Sweet Spot',
    subtitle: 'Balanced AMOLED displays & smart everyday upgrades',
    heroDescription:
      'Curated balanced smartphones sitting cleanly inside the catalog sweet-spot tier without flagship markup.',
    ctaLabel: 'See Sweet Spots',
    cardBgClass: 'bg-gradient-to-br from-violet-50 via-purple-50/60 to-fuchsia-50/70',
    borderClass: 'border-violet-200/70 hover:border-violet-300',
    badgeClass: 'bg-violet-100/80 text-violet-800 border border-violet-200/80',
    accentTextClass: 'text-violet-700',
    ctaClass: 'bg-violet-600 text-white hover:bg-violet-700',
    rankBadgeClass: 'bg-violet-600 text-white',
  },
] as const;

export function getWebCollectionMeta(kind: string | undefined): WebCollectionMeta {
  return WEB_COLLECTIONS.find((item) => item.kind === kind) ?? WEB_COLLECTIONS[0];
}

function parseEffectivePrice(phone: PhoneSummary): number {
  const value = Number.parseFloat(phone.discountPrice ?? phone.price);
  return Number.isFinite(value) ? value : Number.MAX_SAFE_INTEGER;
}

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
    const sortedByValue = [...phones].sort((a, b) => {
      const scoreA = parseNumericRam(a.ram) / Math.max(1, parseEffectivePrice(a) / 10_000);
      const scoreB = parseNumericRam(b.ram) / Math.max(1, parseEffectivePrice(b) / 10_000);
      return scoreB - scoreA;
    });
    return sortedByValue[0] ?? null;
  }

  const midIndex = Math.min(sortedByPrice.length - 1, Math.floor(sortedByPrice.length * 0.4));
  return sortedByPrice[midIndex] ?? sortedByPrice[0] ?? null;
}
