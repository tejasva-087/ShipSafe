import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  KeyRound,
  Send,
  Cpu,
  Database,
  FileSpreadsheet,
  ListChecks,
} from "lucide-react";
import Navbar from "../_components/landing/Navbar";
import Footer from "../_components/landing/Footer";
import ScrollReveal from "../_components/landing/ScrollReveal";

export const metadata = {
  title: "Workflow | SafeShip",
  description:
    "End-to-end advisory COD RTO risk workflow: API keys, 10-feature order scoring via POST /api/orders, CSV calibration, and GET /api/orders.",
};

const PIPELINE_STAGES = [
  {
    step: "01",
    icon: KeyRound,
    title: "Provision Workspace & API Key",
    endpoint: "Session / /api/keys",
    summary:
      "Sign in to your workspace and issue a scoped API key (such as Bearer dg_live_...) or use an active session cookie from your backend service.",
    details: [
      "Keep secret keys server-side; never expose live tokens in public storefront bundles.",
      "Rotate keys anytime from the console without changing order payload schemas.",
    ],
  },
  {
    step: "02",
    icon: Send,
    title: "Submit Order Signals",
    endpoint: "POST /api/orders",
    summary:
      "Send order attributes—payment_method, order_amount_inr, pincode, buyer order/RTO history, address completeness/landmark flags, city_pincode_mismatch, and order_hour.",
    details: [
      "Pass raw pincode values alongside address and payment signals so the scorer captures local and address risk cues.",
      "Optional external_order_id links each verdict back to your OMS or checkout record.",
    ],
  },
  {
    step: "03",
    icon: Cpu,
    title: "Evaluate Risk via ML Model",
    endpoint: "Flask ML Scorer",
    summary:
      "Scores the 10-feature order payload through your calibrated business model when available, falling back smoothly to the shared baseline model.",
    details: [
      "Returns risk_score, risk_level, is_high_risk, and human-readable reason codes.",
      "Advisory only—SafeShip never blocks checkout or mutates courier labels automatically.",
    ],
  },
  {
    step: "04",
    icon: FileSpreadsheet,
    title: "Calibrate on Historical CSVs",
    endpoint: "POST /api/calibration",
    summary:
      "Upload past order exports containing is_rto ground-truth labels to tune risk scoring around your brand's real COD return patterns.",
    details: [
      "Aligns scoring with category return rates, price bands, and PIN code behavior.",
      "Re-run calibration as new settled RTO outcomes accumulate.",
    ],
  },
  {
    step: "05",
    icon: Database,
    title: "Persist & Audit Verdicts",
    endpoint: "PostgreSQL / Drizzle",
    summary:
      "Stores the order record, computed score, risk level, and reason tags per authenticated account for ops review and reconciliation.",
    details: [
      "Preserves an audit trail of why an order was flagged before dispatch.",
      "Supports fast lookups alongside your operational order queue.",
    ],
  },
  {
    step: "06",
    icon: ListChecks,
    title: "Fetch Orders & Act Your Way",
    endpoint: "GET /api/orders",
    summary:
      "Query saved orders and risk verdicts via GET /api/orders to power ops queues, confirmation call lists, or custom workflows.",
    details: [
      "Combine risk_level and reasons with your own fulfillment rules.",
      "Keep 100% operational control over COD confirmation, prepaid nudges, or dispatch.",
    ],
  },
];

const FEATURE_ROWS = [
  { field: "payment_method", type: "string", note: "e.g. COD or PREPAID" },
  { field: "order_amount_inr", type: "number", note: "Order value in INR" },
  { field: "pincode", type: "string", note: "Raw delivery PIN code" },
  { field: "customer_past_orders", type: "number", note: "Prior order count" },
  { field: "customer_past_rto", type: "number", note: "Prior RTO count" },
  {
    field: "address_length",
    type: "number",
    note: "Character length of address",
  },
  {
    field: "has_house_or_flat_num",
    type: "0 | 1",
    note: "Unit or house number present",
  },
  {
    field: "is_vague_landmark",
    type: "0 | 1",
    note: "Relies on vague landmark cues",
  },
  {
    field: "city_pincode_mismatch",
    type: "0 | 1",
    note: "City and PIN code conflict",
  },
  { field: "order_hour", type: "number", note: "Hour of day order was placed" },
];

export default function WorkflowPage() {
  return (
    <div className="min-h-screen bg-surface text-text antialiased selection:bg-brand-500/20 selection:text-brand-600">
      <div className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[520px] overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.035] dark:opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
        <div className="mx-auto h-72 w-[780px] -translate-y-24 rounded-full bg-brand-500/15 blur-3xl dark:bg-brand-500/10" />
      </div>

      <Navbar />

      <main className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        {/* Top Breadcrumb + Header */}
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-muted/70 px-3 py-1.5 text-xs font-medium text-text-muted transition hover:border-brand-400/60 hover:text-text"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Overview
          </Link>

          <div className="mt-6 max-w-3xl">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-primary">
              Advisory Architecture & Workflow
            </span>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-text sm:text-4xl lg:text-5xl">
              How SafeShip scores COD risk without taking over fulfillment
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-text-muted sm:text-base">
              Every order enters through{" "}
              <code className="font-mono text-xs font-semibold text-text">
                POST /api/orders
              </code>
              , gets evaluated by the ML model with optional{" "}
              <code className="font-mono text-xs font-semibold text-text">
                /api/calibration
              </code>{" "}
              history, and stays inspectable via{" "}
              <code className="font-mono text-xs font-semibold text-text">
                GET /api/orders
              </code>
              .
            </p>
          </div>
        </div>

        {/* 6-Stage Pipeline Grid */}
        <ScrollReveal className="mt-14">
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {PIPELINE_STAGES.map((stage) => {
              const Icon = stage.icon;
              return (
                <article
                  key={stage.step}
                  className="flex h-full flex-col justify-between rounded-2xl border border-border bg-surface p-6 shadow-2xs transition-all duration-300 hover:-translate-y-1 hover:border-brand-400/70 hover:shadow-sm"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-primary dark:bg-brand-950">
                        <Icon className="h-4 w-4" />
                      </div>
                      <span className="rounded-md border border-border bg-surface-muted px-2 py-0.5 font-mono text-[11px] font-medium text-text-muted">
                        {stage.endpoint}
                      </span>
                    </div>

                    <div className="mt-4 font-mono text-[11px] font-semibold text-primary">
                      STAGE {stage.step}
                    </div>
                    <h2 className="mt-1 text-base font-bold text-text">
                      {stage.title}
                    </h2>
                    <p className="mt-2 text-xs leading-relaxed text-text-muted sm:text-sm">
                      {stage.summary}
                    </p>
                  </div>

                  <ul className="mt-4 space-y-1.5 border-t border-border/70 pt-3.5 text-xs text-text-muted">
                    {stage.details.map((bullet) => (
                      <li key={bullet} className="leading-relaxed">
                        • {bullet}
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </ScrollReveal>

        {/* 10-Feature Input Schema Reference */}
        <ScrollReveal delay={70} className="mt-16">
          <div className="grid items-start gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-primary">
                Input Contract
              </span>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-text sm:text-3xl">
                10-feature scoring payload
              </h2>
              <p className="mt-3 text-xs leading-relaxed text-text-muted sm:text-sm">
                Send these fields in{" "}
                <code className="font-mono text-text">POST /api/orders</code>{" "}
                alongside an optional{" "}
                <code className="font-mono text-text">external_order_id</code>.
                Raw <code className="font-mono text-text">pincode</code> is
                preserved directly for scoring.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/signup"
                  className="group inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-primary-hover sm:text-sm"
                >
                  Create Workspace
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </Link>
                <Link
                  href="/signin"
                  className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface-muted/70 px-4 py-2.5 text-xs font-semibold text-text transition hover:border-brand-400/60 hover:bg-surface sm:text-sm"
                >
                  Sign In
                </Link>
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-border bg-surface lg:col-span-7">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-border bg-surface-muted font-mono text-[11px] text-text-muted">
                    <tr>
                      <th className="px-4 py-2.5">Feature</th>
                      <th className="px-4 py-2.5">Type</th>
                      <th className="px-4 py-2.5">Role</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border text-text">
                    {FEATURE_ROWS.map((row) => (
                      <tr
                        key={row.field}
                        className="transition hover:bg-surface-muted/40"
                      >
                        <td className="px-4 py-2.5 font-mono font-medium">
                          {row.field}
                        </td>
                        <td className="px-4 py-2.5 font-mono text-text-muted">
                          {row.type}
                        </td>
                        <td className="px-4 py-2.5 text-text-muted">
                          {row.note}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </main>

      <Footer />
    </div>
  );
}
