'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';

import type { PhoneCollectionKind } from '@/redux';

interface BannerSlide {
  kind: PhoneCollectionKind;
  src: string;
  alt: string;
}

const BANNER_SLIDES: readonly BannerSlide[] = [
  {
    kind: 'value',
    src: '/banners/banner-value.jpg',
    alt: 'Top Value for Money — Best Specs Per Taka',
  },
  {
    kind: 'budget',
    src: '/banners/banner-budget.jpg',
    alt: 'Lowest Priced Phones — Smart Affordable Picks',
  },
  {
    kind: 'reasonable',
    src: '/banners/banner-reasonable.jpg',
    alt: 'Reasonable Price Picks — Mid-Range Sweet Spot',
  },
];

const AUTO_SLIDE_MS = 4500;

/**
 * Pure full-bleed auto-sliding & touch-swipeable top image banner carousel
 * powered by Next.js Image Optimization.
 */
export function TopSlidingBanner() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const slideCount = BANNER_SLIDES.length;

  const goTo = useCallback(
    (next: number) => {
      setActiveIndex(((next % slideCount) + slideCount) % slideCount);
    },
    [slideCount]
  );

  useEffect(() => {
    if (isPaused) {
      return;
    }

    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slideCount);
    }, AUTO_SLIDE_MS);

    return () => clearInterval(timer);
  }, [isPaused, slideCount]);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    setIsPaused(true);
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const startX = touchStartX.current;
    const endX = e.changedTouches[0]?.clientX ?? null;
    touchStartX.current = null;
    setIsPaused(false);

    if (startX === null || endX === null) {
      return;
    }

    const delta = startX - endX;
    if (Math.abs(delta) > 36) {
      goTo(delta > 0 ? activeIndex + 1 : activeIndex - 1);
    }
  };

  return (
    <section
      aria-label="Featured smartphone collections"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative"
    >
      <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div
          className="flex transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${activeIndex * 100}%)` }}
        >
          {BANNER_SLIDES.map((slide, idx) => (
            <Link
              key={slide.kind}
              href={`/collections/${slide.kind}`}
              aria-label={slide.alt}
              className="relative block h-[330px] w-full shrink-0 sm:h-[390px] md:h-[420px]"
            >
              <Image
                src={slide.src}
                alt={slide.alt}
                fill
                priority={idx === 0}
                sizes="(max-width: 768px) 100vw, 1152px"
                className="object-cover object-center"
              />
            </Link>
          ))}
        </div>

        {/* Desktop prev/next controls */}
        <button
          type="button"
          onClick={() => goTo(activeIndex - 1)}
          aria-label="Previous banner"
          className="absolute top-1/2 left-2.5 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200/80 bg-white/85 text-slate-700 shadow-sm backdrop-blur-sm transition hover:bg-white hover:text-blue-600 md:flex"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => goTo(activeIndex + 1)}
          aria-label="Next banner"
          className="absolute top-1/2 right-2.5 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200/80 bg-white/85 text-slate-700 shadow-sm backdrop-blur-sm transition hover:bg-white hover:text-blue-600 md:flex"
        >
          <ChevronRight className="h-4 w-4" />
        </button>

        {/* Overlay pill dots */}
        <div className="absolute right-0 bottom-2 left-0 flex items-center justify-center gap-1.5">
          {BANNER_SLIDES.map((slide, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={slide.kind}
                type="button"
                onClick={() => goTo(idx)}
                aria-label={`Show ${slide.alt}`}
                className={`h-1.5 rounded-full transition-all ${
                  isActive
                    ? 'w-5 bg-blue-600 shadow-xs'
                    : 'w-1.5 bg-slate-900/25 hover:bg-slate-900/45'
                }`}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
