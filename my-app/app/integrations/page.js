import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Webhook,
  ShoppingBag,
  Server,
  ShieldCheck,
} from "lucide-react";
import Navbar from "../_components/landing/Navbar";
import Footer from "../_components/landing/Footer";
import ScrollReveal from "../_components/landing/ScrollReveal";
import IntegrationSnippetCard from "../_components/integrations/IntegrationSnippetCard";

export const metadata = {
  title: "Integrations | SafeShip",
  description:
    "Connect SafeShip via custom REST API and webhooks today, with Shopify and WooCommerce storefront apps coming soon.",
};

const INTEGRATION_CARDS = [
  {
    icon: Webhook,
    title: "Custom REST API & Webhooks",
    status: "Available Now",
    badgeClass:
      "bg-risk-low-50 text-risk-low-700 dark:bg-risk-low-500/15 dark:text-risk-low-100",
    summary:
      "Call POST /api/orders when orders are created and GET /api/orders to review stored verdicts using a Bearer API key or session cookie.",
    points: [
      "Works with Node.js, Python, or any custom storefront backend.",
      "Supports raw pincode and address risk signals out of the box.",
    ],
  },
  {
    icon: ShoppingBag,
    title: "Shopify Connector",
    status: "Coming Soon",
    badgeClass: "border border-border bg-surface-muted text-text-muted",
    summary:
      "Planned native Shopify integration to sync order events automatically and surface advisory COD risk signals without manual API wiring.",
    points: [
      "Designed to keep merchant fulfillment control advisory-only.",
      "Early access signups can start from the workspace onboarding flow.",
    ],
  },
  {
    icon: Server,
    title: "WooCommerce Connector",
    status: "Coming Soon",
    badgeClass: "border border-border bg-surface-muted text-text-muted",
    summary:
      "Planned WordPress / WooCommerce plugin to forward checkout order signals and inspect risk verdicts alongside order records.",
    points: [
      "Pairs order signals with historical CSV calibration.",
      "Avoids forced checkout blocking or carrier lock-in.",
    ],
  },
];

export default function IntegrationsPage() {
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
              Integrations & Connectors
            </span>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-text sm:text-4xl lg:text-5xl">
              Custom REST API today, store apps coming soon
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-text-muted sm:text-base">
              Start immediately with{" "}
              <code className="font-mono text-xs font-semibold text-text">
                POST /api/orders
              </code>{" "}
              and{" "}
              <code className="font-mono text-xs font-semibold text-text">
                GET /api/orders
              </code>{" "}
              from your backend, while native Shopify and WooCommerce apps are
              on the roadmap.
            </p>
          </div>
        </div>

        {/* Connector Cards */}
        <ScrollReveal className="mt-12 grid gap-5 md:grid-cols-3">
          {INTEGRATION_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <article
                key={card.title}
                className="flex h-full flex-col justify-between rounded-2xl border border-border bg-surface p-6 shadow-2xs transition-all duration-300 hover:-translate-y-1 hover:border-brand-400/70 hover:shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-primary dark:bg-brand-950">
                      <Icon className="h-4 w-4" />
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold ${card.badgeClass}`}
                    >
                      {card.status}
                    </span>
                  </div>

                  <h2 className="mt-4 text-base font-bold text-text">
                    {card.title}
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-text-muted sm:text-sm">
                    {card.summary}
                  </p>
                </div>

                <ul className="mt-4 space-y-1.5 border-t border-border/70 pt-3.5 text-xs text-text-muted">
                  {card.points.map((pt) => (
                    <li key={pt} className="leading-relaxed">
                      • {pt}
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </ScrollReveal>

        {/* Code & Roadmap Preview */}
        <ScrollReveal delay={60} className="mt-12">
          <IntegrationSnippetCard />
        </ScrollReveal>

        {/* Bottom Advisory Callout */}
        <ScrollReveal delay={80} className="mt-12">
          <div className="flex flex-col justify-between gap-6 rounded-2xl border border-border bg-surface p-6 sm:flex-row sm:items-center sm:p-8">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-primary">
                <ShieldCheck className="h-4 w-4" />
                Non-Blocking Advisory Model
              </div>
              <h2 className="mt-1.5 text-lg font-bold text-text sm:text-xl">
                Integrate risk signals without surrendering dispatch control
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-text-muted sm:text-sm">
                Generate an API key to test{" "}
                <code className="font-mono text-text">POST /api/orders</code>{" "}
                and <code className="font-mono text-text">GET /api/orders</code>{" "}
                in minutes.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/signup"
                className="group inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-primary-hover sm:text-sm"
              >
                Get API Key
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="/orders-api"
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface-muted/70 px-4 py-2.5 text-xs font-semibold text-text transition hover:bg-surface sm:text-sm"
              >
                Orders API Docs
              </Link>
            </div>
          </div>
        </ScrollReveal>
      </main>

      <Footer />
    </div>
  );
}
