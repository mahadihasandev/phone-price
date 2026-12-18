'use client';

import { Cpu } from 'lucide-react';
import { useMemo, useState } from 'react';

import { PhoneGridSkeleton } from '@/components/Skeletons';
import { StateCard } from '@/components/StateCard';
import {
  formatCurrencyPrice,
  getApiErrorMessage,
  parseNumericRam,
} from '@/lib/format';
import { useGetPhonesQuery, type PhoneSummary } from '@/redux';
import { PhoneCard } from '@/features/phones/PhoneCard';

type RamSortMode = 'best_value' | 'lowest_price' | 'highest_ram';

interface EnrichedPhone {
  phone: PhoneSummary;
  ramGb: number;
  effectivePrice: number;
  pricePerGb: number | null;
}

const RAM_SORTS: readonly { label: string; value: RamSortMode }[] = [
  { label: 'Best Value / GB', value: 'best_value' },
  { label: 'Lowest Price', value: 'lowest_price' },
  { label: 'Highest RAM', value: 'highest_ram' },
];

export function RamFinderView() {
  const [selectedMinRam, setSelectedMinRam] = useState<number | null>(null);
  const [sortMode, setSortMode] = useState<RamSortMode>('best_value');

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

  const enriched = useMemo<EnrichedPhone[]>(() => {
    const items = phonesPage?.items ?? [];
    return items.map((phone) => {
      const ramGb = parseNumericRam(phone.ram);
      const numeric = Number.parseFloat(phone.discountPrice ?? phone.price);
      const effectivePrice = Number.isFinite(numeric)
        ? numeric
        : Number.MAX_SAFE_INTEGER;
      const pricePerGb =
        ramGb > 0 && effectivePrice < Number.MAX_SAFE_INTEGER
          ? effectivePrice / ramGb
          : null;
      return { phone, ramGb, effectivePrice, pricePerGb };
    });
  }, [phonesPage]);

  const ramTiers = useMemo(() => {
    const counts = new Map<number, number>();
    for (const item of enriched) {
      if (item.ramGb > 0) {
        counts.set(item.ramGb, (counts.get(item.ramGb) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[0] - a[0])
      .map(([ramGb, count]) => ({ ramGb, count }));
  }, [enriched]);

  const filtered = useMemo(() => {
    const base =
      selectedMinRam === null
        ? enriched
        : enriched.filter((item) => item.ramGb >= selectedMinRam);

    return [...base].sort((a, b) => {
      if (sortMode === 'lowest_price') {
        return a.effectivePrice - b.effectivePrice;
      }
      if (sortMode === 'highest_ram') {
        if (b.ramGb !== a.ramGb) {
          return b.ramGb - a.ramGb;
        }
        return a.effectivePrice - b.effectivePrice;
      }
      const valA = a.pricePerGb ?? Number.MAX_SAFE_INTEGER;
      const valB = b.pricePerGb ?? Number.MAX_SAFE_INTEGER;
      return valA - valB;
    });
  }, [enriched, selectedMinRam, sortMode]);

  return (
    <div className="mx-auto max-w-6xl space-y-4 px-3 py-3 sm:space-y-6 sm:px-5 sm:py-5">
      <section className="rounded-2xl border border-blue-200/70 bg-gradient-to-br from-sky-50 via-blue-50/70 to-indigo-50 p-4 sm:p-5">
        <div className="max-w-2xl space-y-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-white/90 px-3 py-1 text-[11px] font-bold tracking-wider text-blue-700 uppercase">
            <Cpu className="h-3.5 w-3.5" />
            RAM Value Calculator
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Best RAM-for-Price Smartphone Deals
          </h1>
          <p className="text-sm leading-relaxed text-slate-600">
            Filter by minimum RAM capacity and compare exact taka spent per GB of
            memory across all listed smartphones.
          </p>
        </div>
      </section>

      {/* Filter Tiers + Sort */}
      <div className="flex flex-col gap-4 border-b border-slate-200/80 pb-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedMinRam(null)}
            className={`shrink-0 rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
              selectedMinRam === null
                ? 'border-blue-600 bg-blue-600 text-white shadow-sm'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            All RAM ({enriched.length})
          </button>

          {ramTiers.map((tier) => {
            const isSelected = selectedMinRam === tier.ramGb;
            return (
              <button
                key={tier.ramGb}
                type="button"
                onClick={() => setSelectedMinRam(isSelected ? null : tier.ramGb)}
                className={`shrink-0 rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                  isSelected
                    ? 'border-blue-600 bg-blue-600 text-white shadow-sm'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {tier.ramGb} GB+ ({tier.count})
              </button>
            );
          })}
        </div>

        <div className="inline-flex w-fit flex-wrap items-center gap-1 rounded-2xl border border-slate-200/80 bg-white p-1">
          {RAM_SORTS.map((option) => {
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
        <PhoneGridSkeleton />
      ) : isError ? (
        <StateCard
          variant="error"
          title="Could Not Load RAM Deals"
          description={getApiErrorMessage(error)}
          actionLabel="Try Again"
          onAction={() => void refetch()}
        />
      ) : filtered.length === 0 ? (
        <StateCard
          variant="empty"
          title="No Phones Match This RAM Tier"
          description="Try choosing a lower minimum RAM filter."
          actionLabel="Show All RAM"
          onAction={() => setSelectedMinRam(null)}
        />
      ) : (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3.5 md:grid-cols-3 lg:grid-cols-4">
          {filtered.map((item, idx) => (
            <PhoneCard
              key={item.phone.id}
              phone={item.phone}
              rank={idx + 1}
              extraBadge={
                item.pricePerGb !== null
                  ? `${formatCurrencyPrice(item.pricePerGb, item.phone.currency)} / GB`
                  : undefined
              }
              highlightLabel={item.ramGb > 0 ? `${item.ramGb} GB RAM` : undefined}
            />
          ))}
        </div>
      )}
    </div>
  );
}
