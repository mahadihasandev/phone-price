'use client';

import { Camera } from 'lucide-react';
import { useMemo, useState } from 'react';

import { PhoneGridSkeleton } from '@/components/Skeletons';
import { StateCard } from '@/components/StateCard';
import {
  formatCurrencyPrice,
  getApiErrorMessage,
  parseCameraLensCount,
  parseMaxCameraMp,
} from '@/lib/format';
import { useGetPhonesQuery, type PhoneSummary } from '@/redux';
import { PhoneCard } from '@/features/phones/PhoneCard';

type CameraSortMode = 'best_value' | 'lowest_price' | 'highest_mp';

interface EnrichedCameraPhone {
  phone: PhoneSummary;
  maxMp: number;
  lensCount: number;
  effectivePrice: number;
  pricePerMp: number | null;
}

const CAMERA_SORTS: readonly { label: string; value: CameraSortMode }[] = [
  { label: 'Best Value / MP', value: 'best_value' },
  { label: 'Lowest Price', value: 'lowest_price' },
  { label: 'Highest MP', value: 'highest_mp' },
];

export function CameraFinderView() {
  const [selectedMinMp, setSelectedMinMp] = useState<number | null>(null);
  const [sortMode, setSortMode] = useState<CameraSortMode>('best_value');

  const {
    data: phonesPage,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetPhonesQuery({
    sort: 'price_asc',
    perPage: 50,
  });

  const enriched = useMemo<EnrichedCameraPhone[]>(() => {
    const items = phonesPage?.items ?? [];
    return items.map((phone) => {
      const maxMp = parseMaxCameraMp(phone.camera);
      const lensCount = parseCameraLensCount(phone.camera);
      const numeric = Number.parseFloat(phone.discountPrice ?? phone.price);
      const effectivePrice = Number.isFinite(numeric)
        ? numeric
        : Number.MAX_SAFE_INTEGER;
      const pricePerMp =
        maxMp > 0 && effectivePrice < Number.MAX_SAFE_INTEGER
          ? effectivePrice / maxMp
          : null;
      return { phone, maxMp, lensCount, effectivePrice, pricePerMp };
    });
  }, [phonesPage]);

  const cameraTiers = useMemo(() => {
    const counts = new Map<number, number>();
    for (const item of enriched) {
      if (item.maxMp > 0) {
        counts.set(item.maxMp, (counts.get(item.maxMp) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[0] - a[0])
      .map(([mp, count]) => ({ mp, count }));
  }, [enriched]);

  const filtered = useMemo(() => {
    const base =
      selectedMinMp === null
        ? enriched
        : enriched.filter((item) => item.maxMp >= selectedMinMp);

    return [...base].sort((a, b) => {
      if (sortMode === 'lowest_price') {
        return a.effectivePrice - b.effectivePrice;
      }
      if (sortMode === 'highest_mp') {
        if (b.maxMp !== a.maxMp) {
          return b.maxMp - a.maxMp;
        }
        return a.effectivePrice - b.effectivePrice;
      }
      const valA = a.pricePerMp ?? Number.MAX_SAFE_INTEGER;
      const valB = b.pricePerMp ?? Number.MAX_SAFE_INTEGER;
      return valA - valB;
    });
  }, [enriched, selectedMinMp, sortMode]);

  return (
    <div className="mx-auto max-w-6xl space-y-4 px-3 py-3 sm:space-y-6 sm:px-5 sm:py-5">
      <section className="rounded-2xl border border-emerald-200/70 bg-gradient-to-br from-emerald-50 via-teal-50/70 to-sky-50 p-4 sm:p-5">
        <div className="max-w-2xl space-y-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white/90 px-3 py-1 text-[11px] font-bold tracking-wider text-emerald-700 uppercase">
            <Camera className="h-3.5 w-3.5" />
            Camera Value Finder
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Best Camera-for-Price Smartphones
          </h1>
          <p className="text-sm leading-relaxed text-slate-600">
            Filter by camera megapixel tier and compare exact taka spent per MP
            and lens count across all listed smartphones.
          </p>
        </div>
      </section>

      {/* Filter Tiers + Larger Sort Tabs */}
      <div className="flex flex-col gap-3 border-b border-slate-200/80 pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedMinMp(null)}
            className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition ${
              selectedMinMp === null
                ? 'border-blue-600 bg-blue-600 text-white shadow-sm'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            All Cameras ({enriched.length})
          </button>

          {cameraTiers.map((tier) => {
            const isSelected = selectedMinMp === tier.mp;
            return (
              <button
                key={tier.mp}
                type="button"
                onClick={() => setSelectedMinMp(isSelected ? null : tier.mp)}
                className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition ${
                  isSelected
                    ? 'border-blue-600 bg-blue-600 text-white shadow-sm'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {tier.mp} MP+ ({tier.count})
              </button>
            );
          })}
        </div>

        <div className="inline-flex w-fit flex-wrap items-center gap-1 rounded-2xl border border-slate-200/80 bg-white p-1">
          {CAMERA_SORTS.map((option) => {
            const isSelected = sortMode === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => setSortMode(option.value)}
                className={`rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-[13px] ${
                  isSelected
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {isLoading ? (
        <PhoneGridSkeleton count={8} />
      ) : isError ? (
        <StateCard
          variant="error"
          title="Could Not Load Camera Deals"
          description={getApiErrorMessage(error)}
          actionLabel="Try Again"
          onAction={() => void refetch()}
        />
      ) : filtered.length === 0 ? (
        <StateCard
          variant="empty"
          title="No Phones Match This Camera Tier"
          description="Try selecting a lower minimum megapixel filter."
          actionLabel="Show All Cameras"
          onAction={() => setSelectedMinMp(null)}
        />
      ) : (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3.5 md:grid-cols-3 lg:grid-cols-4">
          {filtered.map((item, idx) => (
            <PhoneCard
              key={item.phone.id}
              phone={item.phone}
              rank={idx + 1}
              extraBadge={
                item.pricePerMp !== null
                  ? `${formatCurrencyPrice(item.pricePerMp, item.phone.currency)} / MP`
                  : undefined
              }
              highlightLabel={
                item.maxMp > 0
                  ? `${item.maxMp}MP · ${item.lensCount} ${item.lensCount === 1 ? 'Lens' : 'Lenses'}`
                  : undefined
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
