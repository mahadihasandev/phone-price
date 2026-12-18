export function BrandBarSkeleton() {
  return (
    <div className="flex gap-1.5 overflow-hidden sm:gap-2">
      {Array.from({ length: 8 }).map((_, idx) => (
        <div
          key={idx}
          className="h-12 w-20 shrink-0 animate-pulse rounded-xl border border-slate-200/70 bg-white p-2"
        >
          <div className="mx-auto h-4 w-10 rounded bg-slate-100" />
          <div className="mx-auto mt-1.5 h-2 w-8 rounded bg-slate-100" />
        </div>
      ))}
    </div>
  );
}

export function PhoneGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3.5 md:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="animate-pulse overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-3"
        >
          <div className="flex items-center gap-3 sm:block">
            <div className="h-[74px] w-[62px] shrink-0 rounded-xl bg-slate-100 sm:h-32 sm:w-full" />
            <div className="flex-1 space-y-2 sm:mt-3">
              <div className="h-3 w-14 rounded bg-slate-100" />
              <div className="h-4 w-3/4 rounded bg-slate-100" />
              <div className="h-3 w-1/2 rounded bg-slate-100" />
            </div>
          </div>
          <div className="mt-2.5 h-10 w-full rounded-xl bg-slate-50" />
        </div>
      ))}
    </div>
  );
}

export function DetailsSkeleton() {
  return (
    <div className="mx-auto max-w-6xl animate-pulse px-3 py-4 sm:px-5 sm:py-6">
      <div className="mb-4 h-4 w-40 rounded bg-slate-200/70" />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="h-64 rounded-2xl border border-slate-200 bg-white lg:col-span-5" />
        <div className="space-y-3 lg:col-span-7">
          <div className="h-4 w-24 rounded-full bg-slate-200/70" />
          <div className="h-7 w-2/3 rounded-lg bg-slate-200/70" />
          <div className="h-24 w-full rounded-2xl bg-white" />
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="h-16 rounded-xl bg-white" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
