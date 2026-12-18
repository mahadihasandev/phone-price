'use client';

import { ChevronRight, Loader2, Search, Smartphone, X } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

import { formatCurrencyPrice } from '@/lib/format';
import { useDebouncedValue } from '@/lib/useDebouncedValue';
import { useGetPhonesQuery } from '@/redux';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/ram', label: 'RAM Deals' },
  { href: '/camera', label: 'Camera' },
  { href: '/collections/value', label: 'Top Value' },
  { href: '/collections/budget', label: 'Lowest Price' },
  { href: '/collections/reasonable', label: 'Reasonable' },
] as const;

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  const trimmed = query.trim();
  const debounced = useDebouncedValue(trimmed, 150);
  const activeSearchTerm = trimmed.length === 1 ? trimmed : debounced;
  const showDropdown = isFocused && trimmed.length > 0;

  const { data: searchPage, isLoading, isFetching } = useGetPhonesQuery(
    {
      search: activeSearchTerm,
      sort: 'price_asc',
      perPage: 8,
    },
    {
      skip: !showDropdown || activeSearchTerm.length === 0,
    }
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchBoxRef.current &&
        !searchBoxRef.current.contains(event.target as Node)
      ) {
        setIsFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const suggestions = searchPage?.items ?? [];
  const totalMatches = searchPage?.total ?? suggestions.length;
  const isBusy = isLoading || (isFetching && suggestions.length === 0);

  const handleOpenSuggestion = (slug: string) => {
    setIsFocused(false);
    setQuery('');
    router.push(`/phones/${encodeURIComponent(slug)}`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-3 py-2 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-2.5">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/"
            className="group inline-flex shrink-0 items-center gap-2 focus:outline-none"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-white shadow-xs">
              <Smartphone className="h-3.5 w-3.5" strokeWidth={2.2} />
            </span>
            <span className="text-sm font-bold tracking-wider whitespace-nowrap text-slate-900">
              PHONEPRICE
            </span>
          </Link>

          <Link
            href="/collections/reasonable"
            className="shrink-0 whitespace-nowrap rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700 md:hidden"
          >
            Sweet Spots
          </Link>

          <nav
            className="hidden items-center gap-1 md:flex"
            aria-label="Main navigation"
          >
            {NAV_LINKS.map((item) => {
              const isActive =
                item.href === '/'
                  ? pathname === '/'
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors ${
                    isActive
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Live backend-powered search with floating suggestions dropdown */}
        <div ref={searchBoxRef} className="relative w-full sm:w-64 lg:w-72">
          <div
            className={`flex items-center gap-2 rounded-full border bg-slate-50/90 px-3 py-1.5 transition-all ${
              isFocused
                ? 'border-blue-500 bg-white ring-4 ring-blue-500/10'
                : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            <Search className="h-3.5 w-3.5 shrink-0 text-blue-600" />
            <input
              type="text"
              value={query}
              onFocus={() => setIsFocused(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                setIsFocused(true);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setIsFocused(false);
                } else if (e.key === 'Enter' && suggestions[0]) {
                  handleOpenSuggestion(suggestions[0].slug);
                }
              }}
              placeholder="Search Samsung, iPhone, 16GB..."
              className="w-full bg-transparent text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none sm:text-sm"
              aria-label="Search smartphones"
            />
            {query.length > 0 ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>

          {showDropdown ? (
            <div className="absolute right-0 left-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10">
              <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/80 px-3.5 py-2">
                <span className="text-[11px] font-medium text-slate-500">
                  {isBusy
                    ? `Searching "${activeSearchTerm}"...`
                    : `${totalMatches} ${totalMatches === 1 ? 'match' : 'matches'} for "${activeSearchTerm}"`}
                </span>
                {isFetching && !isBusy ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-600" />
                ) : null}
              </div>

              {isBusy ? (
                <div className="flex items-center justify-center gap-2 px-4 py-6 text-xs font-medium text-slate-500">
                  <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                  Finding matching smartphones...
                </div>
              ) : suggestions.length === 0 ? (
                <div className="px-4 py-6 text-center text-xs font-medium text-slate-500">
                  No smartphones match &ldquo;{activeSearchTerm}&rdquo;
                </div>
              ) : (
                <ul className="max-h-72 divide-y divide-slate-100 overflow-y-auto">
                  {suggestions.map((phone) => {
                    const effectivePrice = phone.discountPrice ?? phone.price;
                    const meta = [phone.brand, phone.ram, phone.storage]
                      .filter(Boolean)
                      .join(' · ');

                    return (
                      <li key={phone.id}>
                        <button
                          type="button"
                          onClick={() => handleOpenSuggestion(phone.slug)}
                          className="flex w-full items-center gap-3 px-3.5 py-2.5 text-left transition-colors active:bg-blue-50 hover:bg-blue-50/50"
                        >
                          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-slate-50 p-1">
                            {phone.primaryImage?.url ? (
                              <Image
                                src={phone.primaryImage.url}
                                alt={phone.name}
                                fill
                                sizes="40px"
                                className="object-contain p-0.5"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-slate-300">
                                <Smartphone className="h-4 w-4" />
                              </div>
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-slate-900">
                              {phone.name}
                            </p>
                            <p className="truncate text-[11px] font-medium text-slate-500">
                              {meta}
                            </p>
                          </div>

                          <div className="flex shrink-0 items-center gap-1">
                            <span className="text-xs font-bold text-blue-700">
                              {formatCurrencyPrice(effectivePrice, phone.currency)}
                            </span>
                            <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
