'use client';

import { LayoutGrid, X } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';

import { BrandBarSkeleton, PhoneGridSkeleton } from '@/components/Skeletons';
import { StateCard } from '@/components/StateCard';
import { getApiErrorMessage } from '@/lib/format';
import {
  selectSelectedBrand,
  setSelectedBrand,
  useAppDispatch,
  useAppSelector,
  useGetBrandsQuery,
  useGetPhonesQuery,
  type PhoneSortOption,
} from '@/redux';
import { PhoneCard } from '@/features/phones/PhoneCard';
import { TopSlidingBanner } from '@/features/phones/TopSlidingBanner';

const SORT_OPTIONS: readonly { label: string; value: PhoneSortOption }[] = [
  { label: 'Low to High', value: 'price_asc' },
  { label: 'High to Low', value: 'price_desc' },
  { label: 'Popular', value: 'most_visited' },
  { label: 'Newest', value: 'latest' },
];

export function HomeView() {
  const dispatch = useAppDispatch();
  const selectedBrand = useAppSelector(selectSelectedBrand);
  const [selectedSort, setSelectedSort] = useState<PhoneSortOption>('price_asc');

  const { data: brands = [], isLoading: isBrandsLoading } = useGetBrandsQuery();

  const {
    data: phonesPage,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetPhonesQuery({
    brand: selectedBrand ?? undefined,
    sort: selectedSort,
    perPage: 50,
  });

  const phones = phonesPage?.items ?? [];

  return (
    <div className="mx-auto max-w-6xl space-y-4 px-3 py-3 sm:space-y-6 sm:px-5 sm:py-5">
      {/* Sliding Image Top Banner */}
      <TopSlidingBanner />

      {/* Compact Brand Strip with Next.js Image Optimization */}
      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-[11px] font-bold tracking-wider text-slate-600 uppercase">
            Brands
          </h2>
          {selectedBrand ? (
            <button
              type="button"
              onClick={() => dispatch(setSelectedBrand(null))}
              className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700 hover:bg-blue-100"
            >
              Clear {selectedBrand}
              <X className="h-3 w-3" />
            </button>
          ) : null}
        </div>

        {isBrandsLoading && brands.length === 0 ? (
          <BrandBarSkeleton />
        ) : (
          <div className="no-scrollbar -mx-3 flex items-center gap-1.5 overflow-x-auto px-3 pb-0.5 sm:mx-0 sm:gap-2 sm:px-0">
            <button
              type="button"
              onClick={() => dispatch(setSelectedBrand(null))}
              className={`flex h-12 shrink-0 items-center gap-1.5 rounded-xl border px-3 transition-all active:scale-95 ${
                selectedBrand === null
                  ? 'border-blue-600 bg-blue-600 text-white shadow-xs'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span className="text-[11px] font-semibold">All</span>
            </button>

            {brands.map((brand) => {
              const isSelected = selectedBrand === brand.name;
              return (
                <button
                  key={brand.name}
                  type="button"
                  onClick={() =>
                    dispatch(setSelectedBrand(isSelected ? null : brand.name))
                  }
                  className={`flex h-12 min-w-[76px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-xl border px-2.5 transition-all active:scale-95 sm:min-w-[88px] ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50/75 ring-2 ring-blue-600/15'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  {brand.logoUrl ? (
                    <Image
                      src={brand.logoUrl}
                      alt={`${brand.name} logo`}
                      width={52}
                      height={18}
                      className="h-[18px] w-auto max-w-[54px] object-contain"
                    />
                  ) : (
                    <span className="text-[11px] font-bold text-slate-800">
                      {brand.name}
                    </span>
                  )}
                  <span
                    className={`text-[9.5px] leading-tight font-semibold ${
                      isSelected ? 'text-blue-700' : 'text-slate-500'
                    }`}
                  >
                    {brand.name}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Compact Toolbar + Catalog Grid */}
      <section className="space-y-3">
        <div className="flex flex-col gap-2 border-b border-slate-200/80 pb-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-baseline justify-between gap-2 sm:justify-start">
            <h2 className="text-sm font-bold text-slate-900 sm:text-base">
              {selectedBrand ? `${selectedBrand} Phones` : 'All Smartphones'}
            </h2>
            <span className="text-[11px] font-medium text-slate-500">
              {phones.length} {phones.length === 1 ? 'model' : 'models'}
            </span>
          </div>

          <div
            className="no-scrollbar -mx-3 flex items-center gap-1.5 overflow-x-auto px-3 sm:mx-0 sm:inline-flex sm:rounded-2xl sm:border sm:border-slate-200/80 sm:bg-white sm:p-1"
            role="tablist"
            aria-label="Sort smartphones"
          >
            {SORT_OPTIONS.map((option) => {
              const isSelected = selectedSort === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedSort(option.value)}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-all sm:rounded-xl sm:text-[13px] ${
                    isSelected
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 sm:border-0 sm:bg-transparent'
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
            title="Could Not Load Smartphone Prices"
            description={getApiErrorMessage(error)}
            actionLabel="Retry"
            onAction={() => void refetch()}
          />
        ) : phones.length === 0 ? (
          <StateCard
            variant="empty"
            title="No Smartphones Found"
            description={
              selectedBrand
                ? `No published models are currently listed under ${selectedBrand}.`
                : 'No published smartphones are currently available.'
            }
            actionLabel={selectedBrand ? 'Show All Brands' : 'Refresh'}
            onAction={() => {
              if (selectedBrand) {
                dispatch(setSelectedBrand(null));
              } else {
                void refetch();
              }
            }}
          />
        ) : (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3.5 md:grid-cols-3 lg:grid-cols-4">
            {phones.map((phone) => (
              <PhoneCard key={phone.id} phone={phone} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
