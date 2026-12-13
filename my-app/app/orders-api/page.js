import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  KeyRound,
  Send,
  ListOrdered,
  ShieldAlert,
} from "lucide-react";
import Navbar from "../_components/landing/Navbar";
import Footer from "../_components/landing/Footer";
import ScrollReveal from "../_components/landing/ScrollReveal";
import EndpointTester from "../_components/orders-api/EndpointTester";

export const metadata = {
  title: "Orders API | SafeShip",
  description:
    "API reference for POST /api/orders and GET /api/orders: 10-feature COD RTO risk payloads, authentication, and advisory verdicts.",
};

const PAYLOAD_FIELDS = [
  {
    name: "external_order_id",
    type: "string (optional)",
    desc: "Your order reference ID for mapping verdicts back to your OMS or store.",
  },
  {
    name: "payment_method",
    type: "string",
    desc: "Payment mode such as COD or PREPAID.",
  },
  {
    name: "order_amount_inr",
    type: "number",
    desc: "Order total in Indian Rupees (INR).",
  },
  {
    name: "pincode",
    type: "string",
    desc: "Raw delivery PIN code passed directly for local risk evaluation.",
  },
  {
    name: "customer_past_orders",
    type: "number",
    desc: "Count of previous orders placed by the customer.",
  },
  {
    name: "customer_past_rto",
    type: "number",
    desc: "Count of previous RTO returns for the customer.",
  },
  {
    name: "address_length",
    type: "number",
    desc: "Character length of the shipping address string.",
  },
  {
    name: "has_house_or_flat_num",
    type: "0 | 1",
    desc: "Indicator flag showing whether a house, flat, or unit number is present.",
  },
  {
    name: "is_vague_landmark",
    type: "0 | 1",
    desc: "Indicator flag for vague or ambiguous landmark text.",
  },
  {
    name: "city_pincode_mismatch",
    type: "0 | 1",
    desc: "Indicator flag when city and PIN code do not align.",
  },
  {
    name: "order_hour",
    type: "number",
    desc: "Hour of day (0-23) when the order was created.",
  },
];

const ERROR_RESPONSES = [
  {
    code: "400 Bad Request",
    meaning: "Missing or invalid required fields in the order payload.",
  },
  {
    code: "401 Unauthorized",
    meaning: "Missing, invalid, or revoked Bearer API key or session cookie.",
  },
  {
    code: "502 / 503 Bad Gateway",
    meaning: "ML scoring service or database is temporarily unreachable.",
  },
];

export default function OrdersApiPage() {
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
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-primary">
              REST API Specification • v1
            </span>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-text sm:text-4xl lg:text-5xl">
              Orders API Reference
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-text-muted sm:text-base">
              Score incoming orders with{" "}
              <code className="font-mono text-xs font-semibold text-text">
                POST /api/orders
              </code>{" "}
              and fetch stored orders with risk verdicts via{" "}
              <code className="font-mono text-xs font-semibold text-text">
                GET /api/orders
              </code>
              . Verdicts are advisory only—your fulfillment flow stays in your
              hands.
            </p>
          </div>
        </div>

        {/* Auth & Endpoint Summary Cards */}
        <ScrollReveal className="mt-12 grid gap-5 md:grid-cols-3">
          <div className="rounded-2xl border border-border bg-surface p-5">
            <div className="flex items-center gap-2 font-mono text-xs font-semibold text-primary">
              <KeyRound className="h-4 w-4" />
              Authentication
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-text-muted sm:text-sm">
              Pass{" "}
              <code className="font-mono text-text">
                Authorization: Bearer dg_live_...
              </code>{" "}
              for server-to-server calls or use an authenticated session cookie.
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-5">
            <div className="flex items-center gap-2 font-mono text-xs font-semibold text-primary">
              <Send className="h-4 w-4" />
              POST /api/orders
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-text-muted sm:text-sm">
              Evaluates the 10-feature payload against your calibrated or shared
              ML model, persists the order and verdict, and returns HTTP{" "}
              <code className="font-mono text-text">201</code>.
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-5">
            <div className="flex items-center gap-2 font-mono text-xs font-semibold text-primary">
              <ListOrdered className="h-4 w-4" />
              GET /api/orders
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-text-muted sm:text-sm">
              Returns up to 100 persisted orders and their risk scores, levels,
              and reason codes for the authenticated workspace.
            </p>
          </div>
        </ScrollReveal>

        {/* Interactive Request / Response Inspector */}
        <ScrollReveal delay={60} className="mt-12">
          <EndpointTester />
        </ScrollReveal>

        {/* Payload Schema + Status Codes */}
        <ScrollReveal
          delay={80}
          className="mt-14 grid items-start gap-10 lg:grid-cols-12"
        >
          <div className="overflow-hidden rounded-xl border border-border bg-surface lg:col-span-8">
            <div className="border-b border-border bg-surface-muted px-4 py-3 font-mono text-xs font-semibold text-text">
              POST /api/orders — Request Fields
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border bg-surface-muted/60 font-mono text-[11px] text-text-muted">
                  <tr>
                    <th className="px-4 py-2.5">Field</th>
                    <th className="px-4 py-2.5">Type</th>
                    <th className="px-4 py-2.5">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-text">
                  {PAYLOAD_FIELDS.map((field) => (
                    <tr
                      key={field.name}
                      className="transition hover:bg-surface-muted/40"
                    >
                      <td className="px-4 py-2.5 font-mono font-medium">
                        {field.name}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-text-muted">
                        {field.type}
                      </td>
                      <td className="px-4 py-2.5 text-text-muted">
                        {field.desc}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-4 lg:col-span-4">
            <div className="rounded-xl border border-border bg-surface p-5">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold text-text">
                <ShieldAlert className="h-4 w-4 text-primary" />
                Common Error Codes
              </div>
              <div className="mt-4 space-y-3 text-xs">
                {ERROR_RESPONSES.map((err) => (
                  <div
                    key={err.code}
                    className="rounded-lg border border-border/80 bg-surface-muted/40 p-3"
                  >
                    <div className="font-mono font-semibold text-text">
                      {err.code}
                    </div>
                    <p className="mt-1 leading-relaxed text-text-muted">
                      {err.meaning}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-border bg-surface p-5">
              <div className="text-xs font-semibold text-text">
                Ready to start scoring?
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-text-muted">
                Create an account to generate an API key or explore the
                end-to-end scoring pipeline.
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <Link
                  href="/signup"
                  className="group inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover"
                >
                  Get API Key
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </Link>
                <Link
                  href="/workflow"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-muted/70 px-3.5 py-2 text-xs font-semibold text-text transition hover:bg-surface"
                >
                  View Workflow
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
