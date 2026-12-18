'use client';

import { Camera, Cpu, Home, Sparkles, Tag } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const MOBILE_TABS = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/ram', label: 'RAM', icon: Cpu },
  { href: '/camera', label: 'Camera', icon: Camera },
  { href: '/collections/value', label: 'Value', icon: Sparkles },
  { href: '/collections/budget', label: 'Low', icon: Tag },
] as const;

/**
 * Bright frosted-glass floating pill bottom navigation bar tailored for mobile viewports.
 */
export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:hidden">
      <nav
        aria-label="Mobile navigation"
        className="pointer-events-auto mx-auto flex max-w-md items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/88 p-1.5 shadow-[0_8px_24px_rgba(15,23,42,0.16)] backdrop-blur-xl"
      >
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive =
            tab.href === '/'
              ? pathname === '/'
              : pathname.startsWith(tab.href);

          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-1 flex-col items-center justify-center gap-1 rounded-full py-2.5 text-xs transition-all active:scale-95 ${
                isActive
                  ? 'bg-blue-50/95 font-semibold text-blue-700'
                  : 'font-medium text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon
                className={`h-5 w-5 ${
                  isActive ? 'text-blue-600' : 'text-slate-500'
                }`}
                strokeWidth={isActive ? 2.3 : 1.9}
              />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
