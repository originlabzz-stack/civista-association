export function CardSkeleton({ count = 3, withImage = true }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5" aria-busy="true" aria-label="Loading content">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-lg bg-surface border border-border overflow-hidden animate-pulse"
        >
          {withImage && <div className="h-44 w-full bg-border/60" />}
          <div className="p-5 space-y-3">
            <div className="h-3 w-20 rounded bg-border/80" />
            <div className="h-5 w-3/4 rounded bg-border/80" />
            <div className="h-3.5 w-full rounded bg-border/60" />
            <div className="h-3.5 w-2/3 rounded bg-border/60" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ListSkeleton({ count = 4 }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading items">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-lg bg-surface border border-border p-5 animate-pulse space-y-2.5"
        >
          <div className="flex items-center gap-3">
            <div className="h-5 w-20 rounded bg-border/80" />
            <div className="h-3.5 w-24 rounded bg-border/60" />
          </div>
          <div className="h-5 w-2/3 rounded bg-border/80" />
          <div className="h-3.5 w-full rounded bg-border/60" />
        </div>
      ))}
    </div>
  );
}
