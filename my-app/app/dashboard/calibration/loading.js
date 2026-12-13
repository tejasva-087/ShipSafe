import React from "react";

export default function CalibrationLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading CSV calibration workspace"
      className="space-y-6"
    >
      <span className="sr-only">Loading CSV calibration workspace...</span>

      {/* Header skeleton */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <div className="space-y-2">
          <div className="h-5 w-64 animate-pulse rounded-md bg-surface-muted" />
          <div className="h-3.5 w-96 max-w-full animate-pulse rounded-md bg-surface-muted/80" />
        </div>
        <div className="h-8 w-24 animate-pulse rounded-lg bg-surface-muted" />
      </div>

      {/* Upload & train card skeleton */}
      <div className="rounded-2xl border border-border bg-surface p-5">
        <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
          <div className="h-4 w-52 animate-pulse rounded bg-surface-muted" />
          <div className="h-3.5 w-36 animate-pulse rounded bg-surface-muted/70" />
        </div>

        <div className="space-y-4">
          <div className="grid gap-3.5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <div className="h-3 w-16 animate-pulse rounded bg-surface-muted/70" />
              <div className="h-9 w-full animate-pulse rounded-lg bg-surface-muted" />
            </div>
            <div className="space-y-1.5">
              <div className="h-3 w-24 animate-pulse rounded bg-surface-muted/70" />
              <div className="h-9 w-full animate-pulse rounded-lg bg-surface-muted" />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="h-3 w-40 animate-pulse rounded bg-surface-muted/70" />
            <div className="h-28 w-full animate-pulse rounded-lg bg-surface-muted" />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-surface-muted/60 px-4 py-3">
            <div className="flex flex-wrap items-center gap-4">
              <div className="h-3.5 w-20 animate-pulse rounded bg-surface-muted" />
              <div className="h-3.5 w-24 animate-pulse rounded bg-surface-muted" />
              <div className="h-3.5 w-28 animate-pulse rounded bg-surface-muted" />
            </div>
            <div className="h-8 w-36 animate-pulse rounded-lg bg-surface-muted" />
          </div>
        </div>
      </div>

      {/* Calibration runs history table skeleton */}
      <div className="rounded-2xl border border-border bg-surface p-5">
        <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
          <div className="h-4 w-36 animate-pulse rounded bg-surface-muted" />
          <div className="h-3.5 w-14 animate-pulse rounded bg-surface-muted/70" />
        </div>

        <div className="space-y-3">
          <div className="h-10 w-full animate-pulse rounded-lg bg-surface-muted/50" />
          <div className="h-10 w-full animate-pulse rounded-lg bg-surface-muted/40" />
          <div className="h-10 w-full animate-pulse rounded-lg bg-surface-muted/30" />
        </div>
      </div>
    </div>
  );
}
