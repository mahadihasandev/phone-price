import {
  BadgeCheck,
  Camera,
  Cpu,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Store,
  Tag,
} from 'lucide-react';
import Link from 'next/link';

const EXPLORE_LINKS = [
  { href: '/', label: 'All Smartphones' },
  { href: '/ram', label: 'RAM Value Deals' },
  { href: '/camera', label: 'Camera Deals Finder' },
  { href: '/collections/value', label: 'Top Value for Money' },
  { href: '/collections/budget', label: 'Lowest Priced Picks' },
  { href: '/collections/reasonable', label: 'Mid-Range Sweet Spot' },
] as const;

const FEATURE_PILLS = [
  {
    icon: Store,
    title: 'Dual Market Pricing',
    desc: 'Unofficial & Official BDT compare',
    accent: 'bg-blue-50 text-blue-600',
  },
  {
    icon: Camera,
    title: 'Camera Sensor Specs',
    desc: 'Exact CMOS sensor details',
    accent: 'bg-emerald-50 text-emerald-600',
  },
  {
    icon: ShieldCheck,
    title: 'Verified Shop Offers',
    desc: 'Trusted store stock & prices',
    accent: 'bg-violet-50 text-violet-600',
  },
] as const;

export function Footer() {
  return (
    <footer className="mt-8 border-t border-slate-200/80 bg-white pb-20 sm:mt-10 md:pb-0">
      {/* Subtle bright highlight strip */}
      <div className="border-b border-slate-100 bg-gradient-to-r from-sky-50/70 via-white to-indigo-50/70">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-2.5 px-3 py-4 sm:grid-cols-3 sm:gap-4 sm:px-5">
          {FEATURE_PILLS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-center gap-3 rounded-2xl border border-slate-200/70 bg-white/90 px-3.5 py-2.5 shadow-2xs"
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${item.accent}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-slate-900">
                    {item.title}
                  </p>
                  <p className="truncate text-[11px] text-slate-500">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main structured multi-column footer */}
      <div className="mx-auto max-w-6xl px-3 py-6 sm:px-5 sm:py-8">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Brand Summary */}
          <div className="space-y-3 lg:col-span-5">
            <Link href="/" className="inline-flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs">
                <Smartphone className="h-4 w-4" strokeWidth={2.2} />
              </span>
              <span className="flex flex-col">
                <span className="text-sm font-bold tracking-wider text-slate-900">
                  PHONEPRICE
                </span>
                <span className="text-[10px] font-medium text-slate-500">
                  Smart Market Price Guide
                </span>
              </span>
            </Link>

            <p className="max-w-sm text-xs leading-relaxed text-slate-500">
              Compare unofficial and official smartphone prices in Bangladesh,
              inspect real camera sensor hardware, and discover the highest RAM
              and performance value per taka.
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10.5px] font-semibold text-emerald-700">
                <BadgeCheck className="h-3 w-3" />
                BDT Market Catalog
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-[10.5px] font-semibold text-blue-700">
                <Cpu className="h-3 w-3" />
                Live Spec Ranking
              </span>
            </div>
          </div>

          {/* Navigation Columns */}
          <div className="grid grid-cols-2 gap-6 lg:col-span-7 lg:grid-cols-3">
            <div className="space-y-2.5">
              <h3 className="text-[11px] font-bold tracking-wider text-slate-800 uppercase">
                Explore Lists
              </h3>
              <ul className="space-y-1.5 text-xs">
                {EXPLORE_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="font-medium text-slate-600 transition-colors hover:text-blue-600"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-[11px] font-bold tracking-wider text-slate-800 uppercase">
                Smart Picks
              </h3>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link
                    href="/collections/value"
                    className="inline-flex items-center gap-1.5 font-medium text-slate-600 transition-colors hover:text-blue-600"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                    Best Value / Taka
                  </Link>
                </li>
                <li>
                  <Link
                    href="/collections/budget"
                    className="inline-flex items-center gap-1.5 font-medium text-slate-600 transition-colors hover:text-blue-600"
                  >
                    <Tag className="h-3.5 w-3.5 text-emerald-600" />
                    Budget Deals
                  </Link>
                </li>
                <li>
                  <Link
                    href="/ram"
                    className="inline-flex items-center gap-1.5 font-medium text-slate-600 transition-colors hover:text-blue-600"
                  >
                    <Cpu className="h-3.5 w-3.5 text-blue-600" />
                    RAM Cost Calculator
                  </Link>
                </li>
              </ul>
            </div>

            <div className="col-span-2 space-y-2.5 lg:col-span-1">
              <h3 className="text-[11px] font-bold tracking-wider text-slate-800 uppercase">
                Price Notice
              </h3>
              <p className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3 text-[11px] leading-relaxed text-slate-500">
                Unofficial &amp; official BDT prices reflect catalog listings and
                may vary slightly across local retailers and storage variants.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-6 flex flex-col items-start justify-between gap-2 border-t border-slate-100 pt-4 text-[11px] text-slate-500 sm:flex-row sm:items-center">
          <p className="font-medium text-slate-600">
            &copy; 2026 PhonePrice. Built for fast mobile &amp; desktop price discovery.
          </p>
          <p className="font-medium text-slate-400">
            Light Edition &middot; BDT Currency
          </p>
        </div>
      </div>
    </footer>
  );
}
