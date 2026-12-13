import React from "react";
import { Terminal, AlertTriangle } from "lucide-react";

const SAMPLE_VERDICT = {
  order_id: "ORD-10492",
  risk_score: 0.88,
  risk_level: "high",
  is_high_risk: true,
  reasons: [
    "COD_PAYMENT_METHOD",
    "HIGH_RTO_PINCODE",
    "INCOMPLETE_ADDRESS",
    "REPEAT_PAST_RTO",
  ],
};

const HIGHLIGHTS = [
  { value: "< 80ms", label: "API latency" },
  { value: "CSV Sync", label: "Brand calibration" },
  { value: "Zero Lock-in", label: "Advisory verdict only" },
];

export default function VerdictPreviewPanel() {
  return (
    <div className="relative hidden overflow-hidden border-l border-border bg-ink-950 text-ink-50 lg:col-span-6 lg:flex lg:flex-col lg:justify-between lg:p-14">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
          backgroundSize: "36px 36px",
        }}
      />
      <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-brand-500/15 blur-3xl" />

      <div className="relative z-10">
        <div className="inline-flex items-center gap-2 rounded-full border border-brand-700/70 bg-brand-950/70 px-3 py-1 font-mono text-[11px] font-semibold text-brand-300">
          <Terminal className="h-3.5 w-3.5" />
          Advisory Pre-Dispatch Risk Engine
        </div>
        <h2 className="mt-5 max-w-md text-2xl font-bold tracking-tight text-white">
          Evaluate COD return risk in milliseconds—without touching your
          shipping flow.
        </h2>
        <p className="mt-3 max-w-md text-xs leading-relaxed text-ink-400 sm:text-sm">
          Inspect live API verdicts, rotate production keys, and calibrate PIN
          code thresholds using your historical CSV order records.
        </p>
      </div>

      <div className="relative z-10 my-8 rounded-2xl border border-ink-800 bg-ink-900/90 p-5 shadow-lg">
        <div className="flex items-center justify-between border-b border-ink-800 pb-3">
          <span className="font-mono text-xs text-ink-400">
            POST /api/orders • Live Sample
          </span>
          <span className="inline-flex items-center gap-1 rounded-md border border-risk-high-500/40 bg-risk-high-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-risk-high-100">
            <AlertTriangle className="h-3 w-3" />
            is_high_risk: true
          </span>
        </div>

        <pre className="mt-3.5 overflow-hidden whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-ink-200">
          {JSON.stringify(SAMPLE_VERDICT, null, 2)}
        </pre>

        <div className="mt-4 flex items-center justify-between border-t border-ink-800 pt-3 font-mono text-[11px] text-ink-400">
          <span>Model: workspace_csv_v3</span>
          <span className="text-risk-low-500">39ms response</span>
        </div>
      </div>

      <div className="relative z-10 grid grid-cols-3 gap-4 border-t border-ink-800 pt-5 text-xs">
        {HIGHLIGHTS.map((item) => (
          <div key={item.label}>
            <div className="font-mono text-sm font-bold text-white">
              {item.value}
            </div>
            <div className="mt-0.5 text-[11px] text-ink-400">{item.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
