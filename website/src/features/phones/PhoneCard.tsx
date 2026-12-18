'use client';

import { ArrowUpRight, Smartphone, Store } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

import {
  calculateDiscountPercent,
  calculateSavingsAmount,
  formatCurrencyPrice,
} from '@/lib/format';
import type { PhoneSummary } from '@/redux';

export interface PhoneCardProps {
  phone: PhoneSummary;
  rank?: number;
  rankBadgeClass?: string;
  highlightLabel?: string;
  extraBadge?: string;
}

/**
 * Compact mobile-first smartphone comparison card:
 * - Mobile (< sm): high-density horizontal row + slim dual price strip
 * - Tablet/Desktop (sm+): compact vertical showcase card
 */
export function PhoneCard({
  phone,
  rank,
  rankBadgeClass = 'bg-blue-600 text-white',
  highlightLabel,
  extraBadge,
}: PhoneCardProps) {
  const discountPercent = calculateDiscountPercent(phone.price, phone.discountPrice);
  const savingsAmount = calculateSavingsAmount(phone.price, phone.discountPrice);
  const unofficialPrice = phone.discountPrice ?? phone.price;
  const hasSeparateOfficial = phone.discountPrice !== null;
  const shopCount = phone.shopsCount ?? 0;

  return (
    <Link
      href={`/phones/${encodeURIComponent(phone.slug)}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/85 bg-white shadow-2xs transition-all duration-200 active:scale-[0.99] sm:hover:-translate-y-0.5 sm:hover:border-blue-200 sm:hover:shadow-md"
    >
      <div className="flex flex-row items-center gap-3 p-2.5 sm:flex-col sm:items-stretch sm:gap-0 sm:p-0">
        {/* Compact framed phone image using Next.js Image Optimization */}
        <div className="relative flex h-[78px] w-[66px] shrink-0 items-center justify-center rounded-xl border border-slate-100 bg-slate-50/90 p-1.5 sm:h-36 sm:w-full sm:rounded-none sm:border-0 sm:bg-gradient-to-b sm:from-slate-50/90 sm:to-white sm:px-4 sm:py-3">
          {rank !== undefined ? (
            <span
              className={`absolute -top-1.5 -left-1.5 rounded-full px-1.5 py-0.5 text-[9.5px] font-bold shadow-xs sm:top-2.5 sm:left-2.5 sm:px-2 sm:text-[10px] ${
                rank <= 3
                  ? rankBadgeClass
                  : 'border border-slate-200 bg-white text-slate-600'
              }`}
            >
              #{rank}
            </span>
          ) : null}

          {discountPercent !== null ? (
            <span className="absolute -right-1.5 -bottom-1.5 rounded-full bg-rose-500 px-1.5 py-0.5 text-[9px] font-bold text-white shadow-xs sm:top-2.5 sm:right-2.5 sm:bottom-auto sm:px-2 sm:text-[10px]">
              -{discountPercent}%
            </span>
          ) : null}

          {extraBadge ? (
            <span className="hidden rounded-full border border-blue-200/80 bg-blue-50/95 px-2 py-0.5 text-[10px] font-semibold text-blue-700 sm:absolute sm:bottom-2 sm:left-2.5 sm:inline-flex">
              {extraBadge}
            </span>
          ) : null}

          {phone.primaryImage?.url ? (
            <Image
              src={phone.primaryImage.url}
              alt={phone.name}
              width={130}
              height={130}
              className="h-full w-full object-contain transition-transform duration-300 sm:group-hover:scale-105"
            />
          ) : (
            <Smartphone className="h-7 w-7 text-slate-300" />
          )}
        </div>

        {/* Info */}
        <div className="flex min-w-0 flex-1 flex-col gap-1 sm:gap-1.5 sm:border-t sm:border-slate-100 sm:p-3 sm:pb-2.5">
          <div className="flex items-center justify-between gap-1.5">
            <span className="text-[10px] font-bold tracking-wider text-blue-600 uppercase">
              {phone.brand}
            </span>
            {highlightLabel ? (
              <span className="truncate rounded-full bg-blue-50 px-2 py-0.5 text-[9.5px] font-semibold text-blue-700">
                {highlightLabel}
              </span>
            ) : null}
          </div>

          <h3 className="line-clamp-1 text-[13.5px] font-bold text-slate-900 group-hover:text-blue-700 sm:text-sm">
            {phone.name}
          </h3>

          <div className="flex flex-wrap items-center gap-1 pt-0.5">
            {phone.ram ? (
              <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700">
                {phone.ram}
              </span>
            ) : null}
            {phone.storage ? (
              <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700">
                {phone.storage}
              </span>
            ) : null}
            {extraBadge ? (
              <span className="rounded-md bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700 sm:hidden">
                {extraBadge}
              </span>
            ) : null}
            {savingsAmount !== null ? (
              <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                Save {formatCurrencyPrice(savingsAmount, phone.currency)}
              </span>
            ) : null}
          </div>
        </div>
      </div>

      {/* Slim Dual Price Footer */}
      <div className="mt-auto border-t border-slate-100 bg-slate-50/80 px-2.5 py-2 sm:mx-3 sm:mb-3 sm:rounded-xl sm:border sm:p-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-1 items-center gap-3">
            <div className="flex-1">
              <span className="block text-[9px] font-bold tracking-wide text-blue-600 uppercase">
                Unofficial
              </span>
              <span className="text-[13.5px] font-bold text-slate-900 sm:text-sm">
                {formatCurrencyPrice(unofficialPrice, phone.currency)}
              </span>
            </div>

            {hasSeparateOfficial ? (
              <div className="flex-1 border-l border-slate-200 pl-2.5 sm:text-right">
                <span className="block text-[9px] font-bold tracking-wide text-slate-600 uppercase">
                  Official
                </span>
                <span className="text-[13.5px] font-bold text-slate-900 sm:text-sm">
                  {formatCurrencyPrice(phone.price, phone.currency)}
                </span>
              </div>
            ) : null}
          </div>

          <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-white px-2 py-0.5 text-[10.5px] font-semibold text-blue-600 ring-1 ring-slate-200/70 sm:hidden">
            View
            <ArrowUpRight className="h-3 w-3" />
          </span>
        </div>

        <div className="mt-1.5 hidden items-center justify-between border-t border-slate-200/60 pt-1.5 text-[10.5px] font-medium text-slate-500 sm:flex">
          <span className="inline-flex items-center gap-1">
            <Store className="h-3 w-3 text-slate-400" />
            {shopCount} {shopCount === 1 ? 'shop' : 'shops'}
          </span>
          <span className="inline-flex items-center gap-0.5 font-semibold text-blue-600">
            Details
            <ArrowUpRight className="h-3 w-3" />
          </span>
        </div>
      </div>
    </Link>
  );
}
