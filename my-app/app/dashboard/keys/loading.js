import React from "react";

export default function ApiKeysLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading API keys"
      className="space-y-6"
    >
      <span className="sr-only">Loading API keys...</span>

      {/* Header skeleton */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <div className="space-y-2">
          <div className="h-5 w-36 animate-pulse rounded-md bg-surface-muted" />
          <div className="h-3.5 w-80 max-w-full animate-pulse rounded-md bg-surface-muted/80" />
        </div>
        <div className="h-8 w-24 animate-pulse rounded-lg bg-surface-muted" />
      </div>

      {/* Create key form card skeleton */}
      <div className="rounded-2xl border border-border bg-surface p-5">
        <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
          <div className="h-4 w-44 animate-pulse rounded bg-surface-muted" />
          <div className="h-3.5 w-24 animate-pulse rounded bg-surface-muted/70" />
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1 space-y-1.5">
            <div className="h-3 w-20 animate-pulse rounded bg-surface-muted/70" />
            <div className="h-9 w-full animate-pulse rounded-lg bg-surface-muted" />
          </div>
          <div className="h-9 w-32 animate-pulse rounded-lg bg-surface-muted" />
        </div>
      </div>

      {/* Active keys list skeleton */}
      <div className="rounded-2xl border border-border bg-surface p-5">
        <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
          <div className="h-4 w-28 animate-pulse rounded bg-surface-muted" />
          <div className="h-3.5 w-16 animate-pulse rounded bg-surface-muted/70" />
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between gap-4 rounded-xl border border-border/70 bg-surface-muted/30 px-4 py-3">
            <div className="space-y-1.5">
              <div className="h-3.5 w-32 animate-pulse rounded bg-surface-muted" />
              <div className="h-3 w-48 animate-pulse rounded bg-surface-muted/70" />
            </div>
            <div className="h-7 w-20 animate-pulse rounded-lg bg-surface-muted" />
          </div>
          <div className="flex items-center justify-between gap-4 rounded-xl border border-border/70 bg-surface-muted/30 px-4 py-3">
            <div className="space-y-1.5">
              <div className="h-3.5 w-28 animate-pulse rounded bg-surface-muted" />
              <div className="h-3 w-44 animate-pulse rounded bg-surface-muted/70" />
            </div>
            <div className="h-7 w-20 animate-pulse rounded-lg bg-surface-muted" />
          </div>
        </div>
      </div>
    </div>
  );
}
