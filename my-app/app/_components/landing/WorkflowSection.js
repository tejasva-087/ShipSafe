// app/_components/landing/WorkflowSection.jsx
import React from "react";
import { Code2, Database, ShieldCheck } from "lucide-react";

const STEPS = [
  {
    num: "01",
    icon: Code2,
    title: "POST /api/orders",
    desc: "Send payment method, INR amount, pincode, buyer history, and address signals to create and score an order.",
  },
  {
    num: "02",
    icon: Database,
    title: "Score & Store Verdict",
    desc: "Evaluates risk via the ML model (falling back to the shared model if no business model is trained yet) and saves the order.",
  },
  {
    num: "03",
    icon: ShieldCheck,
    title: "GET /api/orders",
    desc: "Retrieve saved orders, risk scores, risk levels, and reason tags anytime from your dashboard or backend.",
  },
];

export default function WorkflowSection() {
  return (
    <section id="workflow" className="border-t border-border/70 py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-primary">
              How It Works
            </span>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-text sm:text-3xl">
              Three steps from order to risk signal
            </h2>
          </div>
          <p className="max-w-md text-xs leading-relaxed text-text-muted sm:text-sm">
            No warehouse lock-in or label takeover. Plug into order creation and
            act on the verdict your way.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.num}
                className="group h-full rounded-xl border border-border bg-surface p-6 transition-all duration-300 hover:-translate-y-1 hover:border-brand-400/70 hover:shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-primary transition-colors group-hover:bg-primary group-hover:text-white dark:bg-brand-950">
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="font-mono text-xs text-text-muted">
                    {step.num}
                  </span>
                </div>
                <h3 className="mt-4 text-base font-semibold text-text">
                  {step.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-text-muted sm:text-sm">
                  {step.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
