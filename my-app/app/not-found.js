import React from "react";
import Link from "next/link";
import { ShieldCheck, ArrowLeft, LayoutDashboard, SearchX } from "lucide-react";

export const metadata = {
  title: "404 — Route Not Found | SafeShip",
  description: "The requested page or endpoint does not exist in SafeShip.",
};

const SAMPLE_MISS_VERDICT = {
  error: "NOT_FOUND",
  status: 404,
  advisory: "Check route path or /api/orders endpoint",
};

export default function NotFoundPage() {
  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-surface px-4 py-8 text-text antialiased selection:bg-brand-500/20 selection:text-brand-600 sm:px-8">
      {/* Subtle Ambient Grid & Top Glow */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.035] dark:opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
        <div className="mx-auto h-72 w-[680px] -translate-y-24 rounded-full bg-brand-500/15 blur-3xl dark:bg-brand-500/10" />
      </div>

      {/* Top Header */}
      <header className="mx-auto flex w-full max-w-4xl items-center justify-between">
        <Link href="/" className="group flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white transition-transform duration-300 group-hover:scale-105">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <span className="text-sm font-bold tracking-tight text-text">
            SafeShip
          </span>
        </Link>

        <span className="rounded-full border border-border bg-surface-muted px-2.5 py-0.5 font-mono text-[11px] font-medium text-text-muted">
          HTTP 404
        </span>
      </header>

      {/* Main 404 Card */}
      <main className="mx-auto my-12 w-full max-w-xl">
        <div className="rounded-2xl border border-border bg-surface p-6 shadow-xs sm:p-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-risk-high-500/30 bg-risk-high-50 px-3 py-1 font-mono text-[11px] font-semibold text-risk-high-700 dark:border-risk-high-500/40 dark:bg-risk-high-500/15 dark:text-risk-high-100">
            <SearchX className="h-3.5 w-3.5" />
            404 • Route Not Found
          </div>

          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-text sm:text-3xl">
            This route does not exist.
          </h1>

          <p className="mt-2 text-xs leading-relaxed text-text-muted sm:text-sm">
            The page or API path you requested could not be found. Return to the
            landing page or head straight to your workspace dashboard.
          </p>

          <div className="mt-5 overflow-hidden rounded-xl border border-ink-800 bg-ink-950 p-4 text-ink-50">
            <div className="mb-2 font-mono text-[10px] uppercase tracking-wider text-ink-400">
              Diagnostic Payload
            </div>
            <pre className="overflow-hidden whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-ink-200">
              {JSON.stringify(SAMPLE_MISS_VERDICT, null, 2)}
            </pre>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href="/"
              className="group inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-focus-ring sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5" />
              Back to Home
            </Link>

            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface-muted/70 px-4 py-2.5 text-xs font-semibold text-text transition hover:border-brand-400/60 hover:bg-surface sm:text-sm"
            >
              <LayoutDashboard className="h-4 w-4 text-primary" />
              Open Dashboard
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mx-auto flex w-full max-w-4xl items-center justify-between border-t border-border/70 pt-4 text-[11px] text-text-muted">
        <span>SafeShip • Advisory COD RTO Risk</span>
        <div className="flex items-center gap-4">
          <Link href="/signin" className="hover:text-text">
            Sign In
          </Link>
          <Link href="/signup" className="hover:text-text">
            Sign Up
          </Link>
        </div>
      </footer>
    </div>
  );
}
