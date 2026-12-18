'use client';

import { AlertCircle, Inbox, RefreshCw } from 'lucide-react';

export interface StateCardProps {
  variant: 'error' | 'empty';
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function StateCard({
  variant,
  title,
  description,
  actionLabel,
  onAction,
}: StateCardProps) {
  const isError = variant === 'error';

  return (
    <div className="mx-auto flex max-w-lg flex-col items-center rounded-3xl border border-slate-200/80 bg-white px-6 py-12 text-center shadow-sm">
      <div
        className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl ${
          isError ? 'bg-rose-50 text-rose-600' : 'bg-blue-50 text-blue-600'
        }`}
      >
        {isError ? (
          <AlertCircle className="h-6 w-6" />
        ) : (
          <Inbox className="h-6 w-6" />
        )}
      </div>
      <h3 className="text-base font-bold text-slate-900">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-slate-500">
        {description}
      </p>
      {actionLabel && onAction ? (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}
