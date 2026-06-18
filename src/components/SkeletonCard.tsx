export function SkeletonCard() {
  return (
    <div className="flex h-[104px] flex-col justify-between rounded-xl frosted p-4 animate-pulse">
      <div className="flex items-start justify-between">
        <div className="h-4 w-1/3 rounded bg-[var(--color-brand-light)]"></div>
        <div className="h-5 w-5 rounded bg-[var(--color-brand-light)]"></div>
      </div>
      <div className="mt-2">
        <div className="h-8 w-1/2 rounded bg-[var(--color-brand-light)]"></div>
      </div>
    </div>
  );
}
