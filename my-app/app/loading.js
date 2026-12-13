import React from "react";
import { ShieldCheck } from "lucide-react";

export default function GlobalLoading() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-surface px-4 text-text antialiased">
      {/* Subtle Ambient Grid & Top Glow */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.035] dark:opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
        <div className="mx-auto h-72 w-[540px] -translate-y-24 rounded-full bg-brand-500/15 blur-3xl dark:bg-brand-500/10" />
      </div>

      {/* Centered Brand Loader */}
      <div className="flex flex-col items-center text-center">
        <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-border bg-surface-muted/80 shadow-xs">
          <span className="absolute -inset-1 animate-ping rounded-2xl bg-brand-500/15" />
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white">
            <ShieldCheck className="h-5 w-5" />
          </div>
        </div>

        <div className="mt-5 flex items-center gap-2">
          <span className="text-sm font-bold tracking-tight text-text">
            SafeShip
          </span>
          <span className="rounded-full border border-border bg-surface-muted px-2 py-0.5 font-mono text-[10px] font-medium text-text-muted">
            v1
          </span>
        </div>

        <p className="mt-1.5 font-mono text-xs text-text-muted">
          Initializing risk engine...
        </p>

        {/* Indeterminate Progress Bar */}
        <div className="mt-5 h-1.5 w-48 overflow-hidden rounded-full bg-surface-muted">
          <div className="h-full w-1/2 animate-[loadingBar_1.2s_ease-in-out_infinite] rounded-full bg-primary" />
        </div>
      </div>

      <style>{`
        @keyframes loadingBar {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(220%);
          }
        }
      `}</style>
    </div>
  );
}
