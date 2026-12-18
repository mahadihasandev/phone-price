'use client';

import {
  ArrowLeft,
  BatteryCharging,
  Camera,
  CheckCircle2,
  Cpu,
  ExternalLink,
  Eye,
  HardDrive,
  MapPin,
  Monitor,
  Smartphone,
  Sparkles,
  Store,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useMemo, useState } from 'react';

import { DetailsSkeleton } from '@/components/Skeletons';
import { StateCard } from '@/components/StateCard';
import {
  calculateDiscountPercent,
  calculateSavingsAmount,
  formatCurrencyPrice,
  getApiErrorMessage,
  parseDetailedSpecification,
} from '@/lib/format';
import { useGetPhoneBySlugQuery } from '@/redux';

export function PhoneDetailsView() {
  const params = useParams<{ slug?: string }>();
  const slug = typeof params.slug === 'string' ? decodeURIComponent(params.slug) : '';
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);

  const {
    data: phone,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetPhoneBySlugQuery(slug, {
    skip: slug.length === 0,
  });

  const sections = useMemo(
    () => (phone ? parseDetailedSpecification(phone.detailedSpecification) : []),
    [phone]
  );

  if (isLoading) {
    return <DetailsSkeleton />;
  }

  if (isError || !phone) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <StateCard
          variant="error"
          title="Could Not Load Smartphone Details"
          description={getApiErrorMessage(error, 'This smartphone could not be found.')}
          actionLabel="Try Again"
          onAction={() => void refetch()}
        />
      </div>
    );
  }

  const gallery = phone.images ?? [];
  const activeImage = gallery[selectedImageIdx] ?? gallery[0] ?? null;
  const discountPercent = calculateDiscountPercent(phone.price, phone.discountPrice);
  const savingsAmount = calculateSavingsAmount(phone.price, phone.discountPrice);
  const unofficialPrice = phone.discountPrice ?? phone.price;
  const hasSeparateOfficial = phone.discountPrice !== null;

  const cameraSensorSections = sections.filter((sec) => sec.isCameraSensors);
  const generalSpecSections = sections.filter((sec) => !sec.isCameraSensors);

  const quickSpecs = [
    { label: 'RAM', value: phone.specs.ram, icon: Cpu },
    { label: 'Storage', value: phone.specs.storage, icon: HardDrive },
    { label: 'Display', value: phone.specs.display, icon: Monitor },
    { label: 'Processor', value: phone.specs.processor, icon: Sparkles },
    { label: 'Camera', value: phone.specs.camera, icon: Camera },
    { label: 'Battery', value: phone.specs.battery, icon: BatteryCharging },
  ].filter((item): item is { label: string; value: string; icon: typeof Cpu } =>
    Boolean(item.value)
  );

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-3 py-3 sm:space-y-7 sm:px-5 sm:py-6">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition hover:text-blue-600"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back
        </Link>

        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
          <span className="font-semibold text-blue-600">{phone.brand}</span>
          <span>/</span>
          <span className="max-w-[180px] truncate text-slate-700 sm:max-w-none">{phone.name}</span>
        </div>
      </div>

      {/* Hero Split Layout */}
      <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-12">
        {/* Left Image Gallery */}
        <div className="space-y-2.5 lg:col-span-5">
          <div className="relative flex aspect-[4/3] max-h-60 items-center justify-center overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs sm:max-h-80 sm:p-6">
            {discountPercent !== null ? (
              <span className="absolute top-4 right-4 rounded-full bg-rose-500 px-3 py-1 text-xs font-bold text-white shadow-sm">
                Save {discountPercent}%
              </span>
            ) : null}

            <div className="relative h-full w-full">
              {activeImage?.url ? (
                <Image
                  src={activeImage.url}
                  alt={activeImage.altText ?? phone.name}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-contain"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-slate-300">
                  <Smartphone className="h-20 w-20" />
                </div>
              )}
            </div>
          </div>

          {gallery.length > 1 ? (
            <div className="no-scrollbar flex items-center gap-2.5 overflow-x-auto pb-1">
              {gallery.map((img, idx) => {
                const isSelected = idx === selectedImageIdx;
                return (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setSelectedImageIdx(idx)}
                    className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border bg-white p-2 transition ${
                      isSelected
                        ? 'border-blue-600 ring-2 ring-blue-600/20'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <Image
                      src={img.url}
                      alt={img.altText ?? `${phone.name} view ${idx + 1}`}
                      fill
                      sizes="80px"
                      className="object-contain p-1.5"
                    />
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>

        {/* Right Info + Dual Pricing + Quick Specs */}
        <div className="space-y-6 lg:col-span-7">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold tracking-wider text-blue-700 uppercase">
                {phone.brand}
              </span>
              {phone.sku ? (
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                  SKU: {phone.sku}
                </span>
              ) : null}
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600">
                <Eye className="h-3 w-3 text-slate-400" />
                {phone.viewsCount.toLocaleString('en-US')} views
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {phone.name}
            </h1>
            <p className="text-sm leading-relaxed text-slate-600">
              {phone.shortSpecification}
            </p>
          </div>

          {/* Dual Price Card (2-column side-by-side even on mobile) */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-xs sm:rounded-3xl sm:p-5 sm:shadow-sm">
            <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
              <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-3 sm:rounded-2xl sm:p-4">
                <span className="text-[10px] font-bold tracking-wider text-blue-700 uppercase sm:text-[11px]">
                  Unofficial
                </span>
                <p className="mt-1 text-lg font-bold text-slate-900 sm:text-2xl">
                  {formatCurrencyPrice(unofficialPrice, phone.currency)}
                </p>
                {savingsAmount !== null ? (
                  <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-emerald-100/80 px-2 py-0.5 text-[10px] font-bold text-emerald-800 sm:px-2.5 sm:text-[11px]">
                    Save {formatCurrencyPrice(savingsAmount, phone.currency)}
                  </p>
                ) : null}
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/75 p-3 sm:rounded-2xl sm:p-4">
                <span className="text-[10px] font-bold tracking-wider text-slate-700 uppercase sm:text-[11px]">
                  Official
                </span>
                <p className="mt-1 text-lg font-bold text-slate-900 sm:text-2xl">
                  {formatCurrencyPrice(phone.price, phone.currency)}
                </p>
                <p className="mt-1 text-[10px] font-medium text-slate-500 sm:text-[11px]">
                  {hasSeparateOfficial
                    ? 'Retail price'
                    : 'Market price'}
                </p>
              </div>
            </div>
          </div>

          {/* 6-Card Key Hardware Specs */}
          {quickSpecs.length > 0 ? (
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-3">
              {quickSpecs.map((spec) => {
                const Icon = spec.icon;
                return (
                  <div
                    key={spec.label}
                    className="rounded-2xl border border-slate-200/80 bg-white p-3.5"
                  >
                    <div className="flex items-center gap-2 text-xs font-semibold text-blue-600">
                      <Icon className="h-4 w-4" />
                      <span>{spec.label}</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-snug font-semibold text-slate-800">
                      {spec.value}
                    </p>
                  </div>
                );
              })}
            </div>
          ) : null}
        </div>
      </div>

      {/* Dedicated Camera Sensors Highlight Section */}
      {cameraSensorSections.length > 0 ? (
        <section className="rounded-3xl border border-blue-200/70 bg-gradient-to-br from-sky-50/80 via-white to-indigo-50/60 p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Camera className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Camera Sensor Hardware Details
              </h2>
              <p className="text-xs text-slate-500">
                Exact CMOS sensor models, optical sizes &amp; stabilization hardware
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {cameraSensorSections.flatMap((section) =>
              section.entries.map((entry, idx) => (
                <div
                  key={`${entry.label}-${idx}`}
                  className="rounded-2xl border border-slate-200/80 bg-white p-4"
                >
                  <span className="text-[11px] font-bold tracking-wider text-blue-600 uppercase">
                    {entry.label}
                  </span>
                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {entry.value}
                  </p>
                </div>
              ))
            )}
          </div>
        </section>
      ) : null}

      {/* Verified Shop Offers */}
      {phone.shops.length > 0 ? (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Verified Shop Offers
              </h2>
              <p className="text-xs text-slate-500">
                Compare local seller pricing and stock status
              </p>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
              {phone.shops.length} {phone.shops.length === 1 ? 'shop' : 'shops'}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {phone.shops.map((shop) => (
              <div
                key={shop.id}
                className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-1.5">
                    <Store className="h-4 w-4 text-blue-600" />
                    <h3 className="truncate text-sm font-bold text-slate-900">
                      {shop.name}
                    </h3>
                    {shop.isVerified ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                    ) : null}
                  </div>
                  {shop.location ? (
                    <p className="inline-flex items-center gap-1 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      {shop.location}
                    </p>
                  ) : null}
                  {shop.notes ? (
                    <p className="text-xs text-slate-500">{shop.notes}</p>
                  ) : null}
                </div>

                <div className="shrink-0 text-right">
                  {shop.shopPrice ? (
                    <p className="text-base font-bold text-slate-900">
                      {formatCurrencyPrice(shop.shopPrice, phone.currency)}
                    </p>
                  ) : null}
                  <span
                    className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${
                      shop.inStock
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {shop.inStock ? 'In Stock' : 'Out of Stock'}
                  </span>
                  {shop.productUrl || shop.websiteUrl ? (
                    <a
                      href={shop.productUrl ?? shop.websiteUrl ?? '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                    >
                      Visit Shop
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* Full Specifications */}
      {generalSpecSections.length > 0 ? (
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900">
            Full Technical Specifications
          </h2>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {generalSpecSections.map((section) => (
              <div
                key={section.title}
                className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white"
              >
                <div className="border-b border-slate-100 bg-slate-50/80 px-5 py-3">
                  <h3 className="text-xs font-bold tracking-wider text-slate-700 uppercase">
                    {section.title}
                  </h3>
                </div>
                <dl className="divide-y divide-slate-100">
                  {section.entries.map((entry, idx) => (
                    <div
                      key={`${entry.label}-${idx}`}
                      className="grid grid-cols-12 gap-3 px-5 py-3 text-xs"
                    >
                      <dt className="col-span-4 font-semibold text-slate-500">
                        {entry.label}
                      </dt>
                      <dd className="col-span-8 font-medium text-slate-800">
                        {entry.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
