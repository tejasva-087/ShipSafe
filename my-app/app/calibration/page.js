import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  UploadCloud,
  CheckCircle2,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";
import Navbar from "../_components/landing/Navbar";
import Footer from "../_components/landing/Footer";
import ScrollReveal from "../_components/landing/ScrollReveal";
import CalibrationSampleCard from "../_components/calibration/CalibrationSampleCard";

export const metadata = {
  title: "CSV Calibration | SafeShip",
  description:
    "Calibrate SafeShip COD RTO risk scoring on your historical order CSVs with is_rto labels via /api/calibration.",
};

const REQUIRED_COLUMNS = [
  { col: "payment_method", desc: "Order payment type (e.g. COD or PREPAID)" },
  { col: "order_amount_inr", desc: "Order amount in INR" },
  { col: "pincode", desc: "Raw Indian delivery PIN code" },
  {
    col: "customer_past_orders",
    desc: "Historical order count before this order",
  },
  { col: "customer_past_rto", desc: "Historical RTO count before this order" },
  { col: "address_length", desc: "Character length of delivery address" },
  {
    col: "has_house_or_flat_num",
    desc: "1 if house/flat/unit is present, else 0",
  },
  {
    col: "is_vague_landmark",
    desc: "1 if vague landmark phrasing is present, else 0",
  },
  {
    col: "city_pincode_mismatch",
    desc: "1 if city and PIN code conflict, else 0",
  },
  { col: "order_hour", desc: "Hour of day order was placed (0–23)" },
  {
    col: "is_rto",
    desc: "Ground-truth outcome label (1 = RTO, 0 = delivered)",
  },
];

const PREP_CHECKLIST = [
  "Include settled historical orders with known is_rto labels (1 for RTO, 0 for delivered).",
  "Keep raw pincode strings intact without stripping leading zeros or re-grouping by region.",
  "Use pre-order customer history values so scoring reflects what was known at order time.",
  "Keep shared model fallback enabled when starting out or before a brand-specific CSV is uploaded.",
];

export default function CalibrationPage() {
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
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-muted/70 px-3 py-1.5 text-xs font-medium text-text-muted transition hover:border-brand-400/60 hover:text-text"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Overview
          </Link>

          <div className="mt-6 max-w-3xl">
            <div className="inline-flex items-center gap-1.5 rounded-md bg-brand-50 px-2.5 py-1 font-mono text-[11px] font-semibold text-brand-700 dark:bg-brand-950 dark:text-brand-300">
              <UploadCloud className="h-3.5 w-3.5" />
              Historical CSV Calibration
            </div>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-text sm:text-4xl lg:text-5xl">
              Tune risk scoring on your brand&apos;s past orders
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-text-muted sm:text-base">
              Upload historical order records labeled with{" "}
              <code className="font-mono text-xs font-semibold text-text">
                is_rto
              </code>{" "}
              via{" "}
              <code className="font-mono text-xs font-semibold text-text">
                /api/calibration
              </code>{" "}
              so scoring adapts to your product mix, price points, and PIN
              codes.
            </p>
          </div>
        </div>

        {/* How Calibration Behaves */}
        <ScrollReveal className="mt-12 grid gap-5 md:grid-cols-3">
          <div className="rounded-2xl border border-border bg-surface p-5">
            <div className="flex items-center gap-2 font-mono text-xs font-semibold text-primary">
              <UploadCloud className="h-4 w-4" />
              1. Upload Past CSV
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-text-muted sm:text-sm">
              Submit your 10 order features plus{" "}
              <code className="font-mono text-text">is_rto</code> through{" "}
              <code className="font-mono text-text">/api/calibration</code> to
              train or update a workspace-specific model.
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-5">
            <div className="flex items-center gap-2 font-mono text-xs font-semibold text-primary">
              <RefreshCw className="h-4 w-4" />
              2. Automatic Shared Fallback
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-text-muted sm:text-sm">
              If no custom CSV model has been trained yet,{" "}
              <code className="font-mono text-text">POST /api/orders</code>{" "}
              seamlessly scores against the shared baseline model with zero
              downtime.
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-5">
            <div className="flex items-center gap-2 font-mono text-xs font-semibold text-primary">
              <ShieldCheck className="h-4 w-4" />
              3. Advisory Only
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-text-muted sm:text-sm">
              Calibration sharpens risk signals and reason tags—it never
              automatically cancels orders or blocks dispatch without your
              rules.
            </p>
          </div>
        </ScrollReveal>

        {/* Interactive CSV & Curl Card */}
        <ScrollReveal delay={60} className="mt-12">
          <CalibrationSampleCard />
        </ScrollReveal>

        {/* Schema Columns + Prep Checklist */}
        <ScrollReveal
          delay={80}
          className="mt-14 grid items-start gap-10 lg:grid-cols-12"
        >
          <div className="overflow-hidden rounded-xl border border-border bg-surface lg:col-span-7">
            <div className="border-b border-border bg-surface-muted px-4 py-3 font-mono text-xs font-semibold text-text">
              Expected CSV Columns (10 Features + is_rto)
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border bg-surface-muted/60 font-mono text-[11px] text-text-muted">
                  <tr>
                    <th className="px-4 py-2.5">Column</th>
                    <th className="px-4 py-2.5">Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-text">
                  {REQUIRED_COLUMNS.map((item) => (
                    <tr
                      key={item.col}
                      className="transition hover:bg-surface-muted/40"
                    >
                      <td className="px-4 py-2.5 font-mono font-medium">
                        {item.col}
                      </td>
                      <td className="px-4 py-2.5 text-text-muted">
                        {item.desc}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-xl border border-border bg-surface p-6">
              <h2 className="text-base font-bold text-text">
                CSV Preparation Checklist
              </h2>
              <ul className="mt-4 space-y-3 text-xs leading-relaxed text-text-muted sm:text-sm">
                {PREP_CHECKLIST.map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 flex flex-wrap gap-3 border-t border-border/70 pt-5">
                <Link
                  href="/signup"
                  className="group inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover"
                >
                  Create Workspace
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </Link>
                <Link
                  href="/orders-api"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-muted/70 px-4 py-2 text-xs font-semibold text-text transition hover:bg-surface"
                >
                  Orders API Docs
                </Link>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </main>

      <Footer />
    </div>
  );
}
