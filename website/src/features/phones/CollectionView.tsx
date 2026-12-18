'use client';

import { ArrowLeft, BadgeCheck, Sparkles, Tag } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';

import { PhoneGridSkeleton } from '@/components/Skeletons';
import { StateCard } from '@/components/StateCard';
import { getWebCollectionMeta, WEB_COLLECTIONS } from '@/lib/collections';
import { getApiErrorMessage } from '@/lib/format';
import {
  useGetPhonesQuery,
  type PhoneCollectionKind,
  type PhoneSortOption,
  type PhoneSummary,
} from '@/redux';
import { PhoneCard } from '@/features/phones/PhoneCard';

const COLLECTION_SORTS: readonly { label: string; value: PhoneSortOption }[] = [
  { label: 'Recommended Rank', value: 'latest' },
  { label: 'Lowest Price', value: 'price_asc' },
  { label: 'Most Popular', value: 'most_visited' },
];

function getHighlightLabel(
  kind: PhoneCollectionKind,
  rank: number,
  phone: PhoneSummary
): string {
  if (kind === 'budget') {
    return rank === 1 ? 'Lowest Price #1' : `Budget Pick #${rank}`;
  }
  if (kind === 'reasonable') {
    return phone.isFeatured ? 'Featured Sweet Spot' : `Balanced Pick #${rank}`;
  }
  return rank === 1 ? 'Best Value / Taka' : `Value Rank #${rank}`;
}

export function CollectionView() {
  const params = useParams<{ kind?: string }>();
  const meta = getWebCollectionMeta(params.kind);
  const [selectedSort, setSelectedSort] = useState<PhoneSortOption>('latest');

  const {
    data: phonesPage,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetPhonesQuery({
    collection: meta.kind,
    sort: selectedSort,
    perPage: 50,
  });

  const phones = phonesPage?.items ?? [];

  return (
    <div className="mx-auto max-w-6xl space-y-4 px-3 py-3 sm:space-y-6 sm:px-5 sm:py-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href="/"
          className="inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-slate-600 transition hover:text-blue-600"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to All Phones
        </Link>

        <div className="no-scrollbar -mx-3 flex items-center gap-1.5 overflow-x-auto px-3 sm:mx-0 sm:px-0">
          {WEB_COLLECTIONS.map((tab) => {
            const isActive = tab.kind === meta.kind;
            return (
              <Link
                key={tab.kind}
                href={`/collections/${tab.kind}`}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition sm:text-[13px] ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {tab.title}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Luminous Pastel Collection Hero */}
      <section
        className={`rounded-2xl border p-4 sm:p-5 ${meta.cardBgClass} ${meta.borderClass}`}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl space-y-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold tracking-wider uppercase ${meta.badgeClass}`}
            >
              {meta.kind === 'value' ? (
                <Sparkles className="h-3.5 w-3.5" />
              ) : meta.kind === 'budget' ? (
                <Tag className="h-3.5 w-3.5" />
              ) : (
                <BadgeCheck className="h-3.5 w-3.5" />
              )}
              {meta.badge}
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {meta.title}
            </h1>
            <p className="text-sm leading-relaxed text-slate-600">
              {meta.heroDescription}
            </p>
          </div>

          <div className="inline-flex w-fit items-center gap-2 rounded-2xl border border-white bg-white/90 px-4 py-2.5 text-xs font-bold text-slate-800 shadow-sm">
            <span>{phones.length}</span>
            <span className="font-medium text-slate-500">
              {phones.length === 1 ? 'ranked model' : 'ranked models'}
            </span>
          </div>
        </div>
      </section>

      {/* Sort Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
          Curated Ranking Results
        </p>

        <div className="inline-flex flex-wrap items-center gap-1 rounded-2xl border border-slate-200/80 bg-white p-1">
          {COLLECTION_SORTS.map((option) => {
            const isSelected = selectedSort === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => setSelectedSort(option.value)}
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
          title="Could Not Load Collection"
          description={getApiErrorMessage(error)}
          actionLabel="Try Again"
          onAction={() => void refetch()}
        />
      ) : phones.length === 0 ? (
        <StateCard
          variant="empty"
          title="No Phones In This List"
          description="No published smartphones currently match this curated tier."
          actionLabel="Refresh"
          onAction={() => void refetch()}
        />
      ) : (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3.5 md:grid-cols-3 lg:grid-cols-4">
          {phones.map((phone, index) => (
            <PhoneCard
              key={phone.id}
              phone={phone}
              rank={index + 1}
              rankBadgeClass={meta.rankBadgeClass}
              highlightLabel={getHighlightLabel(meta.kind, index + 1, phone)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
