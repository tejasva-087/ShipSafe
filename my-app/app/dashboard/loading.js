import React from "react";

export default function DashboardLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading dashboard"
      className="space-y-6"
    >
      <span className="sr-only">Loading dashboard data...</span>

      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <div className="space-y-2">
          <div className="h-5 w-48 animate-pulse rounded-md bg-surface-muted" />
          <div className="h-3.5 w-72 max-w-full animate-pulse rounded-md bg-surface-muted/80" />
        </div>
        <div className="h-8 w-24 animate-pulse rounded-lg bg-surface-muted" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-border bg-surface p-4">
          <div className="h-3 w-24 animate-pulse rounded bg-surface-muted" />
          <div className="mt-3 h-7 w-20 animate-pulse rounded bg-surface-muted/90" />
          <div className="mt-2 h-3 w-32 animate-pulse rounded bg-surface-muted/60" />
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4">
          <div className="h-3 w-24 animate-pulse rounded bg-surface-muted" />
          <div className="mt-3 h-7 w-20 animate-pulse rounded bg-surface-muted/90" />
          <div className="mt-2 h-3 w-32 animate-pulse rounded bg-surface-muted/60" />
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4">
          <div className="h-3 w-24 animate-pulse rounded bg-surface-muted" />
          <div className="mt-3 h-7 w-20 animate-pulse rounded bg-surface-muted/90" />
          <div className="mt-2 h-3 w-32 animate-pulse rounded bg-surface-muted/60" />
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4">
          <div className="h-3 w-24 animate-pulse rounded bg-surface-muted" />
          <div className="mt-3 h-7 w-20 animate-pulse rounded bg-surface-muted/90" />
          <div className="mt-2 h-3 w-32 animate-pulse rounded bg-surface-muted/60" />
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-surface p-5">
        <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
          <div className="h-4 w-40 animate-pulse rounded bg-surface-muted" />
          <div className="h-3.5 w-20 animate-pulse rounded bg-surface-muted/70" />
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between gap-4 rounded-xl border border-border/70 bg-surface-muted/30 px-4 py-3">
            <div className="space-y-1.5">
              <div className="h-3.5 w-36 animate-pulse rounded bg-surface-muted" />
              <div className="h-3 w-52 animate-pulse rounded bg-surface-muted/70" />
            </div>
            <div className="h-6 w-20 animate-pulse rounded-full bg-surface-muted" />
          </div>
          <div className="flex items-center justify-between gap-4 rounded-xl border border-border/70 bg-surface-muted/30 px-4 py-3">
            <div className="space-y-1.5">
              <div className="h-3.5 w-36 animate-pulse rounded bg-surface-muted" />
              <div className="h-3 w-52 animate-pulse rounded bg-surface-muted/70" />
            </div>
            <div className="h-6 w-20 animate-pulse rounded-full bg-surface-muted" />
          </div>
          <div className="flex items-center justify-between gap-4 rounded-xl border border-border/70 bg-surface-muted/30 px-4 py-3">
            <div className="space-y-1.5">
              <div className="h-3.5 w-36 animate-pulse rounded bg-surface-muted" />
              <div className="h-3 w-52 animate-pulse rounded bg-surface-muted/70" />
            </div>
            <div className="h-6 w-20 animate-pulse rounded-full bg-surface-muted" />
          </div>
        </div>
      </div>
    </div>
  );
}
