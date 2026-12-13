import React from "react";
import {
  Terminal,
  KeyRound,
  FileSpreadsheet,
  CheckCircle2,
} from "lucide-react";

const ONBOARDING_ITEMS = [
  {
    icon: KeyRound,
    iconClass: "text-brand-300",
    title: "Instant API Key Provisioning",
    subtitle: "POST /api/orders • Bearer dg_live_... auth ready",
  },
  {
    icon: FileSpreadsheet,
    iconClass: "text-brand-300",
    title: "Historical CSV Calibration",
    subtitle: "Upload labelled is_rto CSVs via /api/calibration to train",
  },
  {
    icon: CheckCircle2,
    iconClass: "text-risk-low-500",
    title: "Non-Intrusive Advisory Verdicts",
    subtitle: "Returns is_high_risk, risk_score & reasons—you own shipping",
  },
];

export default function OnboardingPanel() {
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
          Ready in Under 2 Minutes
        </div>
        <h2 className="mt-5 max-w-md text-2xl font-bold tracking-tight text-white">
          Start scoring COD orders and calibrating with your past CSVs.
        </h2>
        <p className="mt-3 max-w-md text-xs leading-relaxed text-ink-400 sm:text-sm">
          Every new workspace starts with shared model scoring and unlocks
          brand-specific model training once you upload historical order CSVs.
        </p>
      </div>

      <div className="relative z-10 my-8 space-y-3.5 rounded-2xl border border-ink-800 bg-ink-900/90 p-5 shadow-lg">
        {ONBOARDING_ITEMS.map(({ icon: Icon, iconClass, title, subtitle }) => (
          <div
            key={title}
            className="flex items-center gap-3 rounded-xl border border-ink-800 bg-ink-950/80 p-3.5"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-950">
              <Icon className={`h-4 w-4 ${iconClass}`} />
            </div>
            <div>
              <div className="text-xs font-semibold text-white">{title}</div>
              <div className="font-mono text-[11px] text-ink-400">
                {subtitle}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="relative z-10 flex items-center justify-between border-t border-ink-800 pt-5 font-mono text-[11px] text-ink-400">
        <span>Custom REST API live today</span>
        <span className="text-brand-300">Shopify connector coming soon</span>
      </div>
    </div>
  );
}
