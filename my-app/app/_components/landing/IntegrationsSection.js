// app/_components/landing/IntegrationsSection.jsx
import React from "react";
import Link from "next/link";
import { Webhook, ShoppingBag, ChevronRight } from "lucide-react";

export default function IntegrationsSection() {
  return (
    <section
      id="integrations"
      className="border-t border-border/70 bg-surface-muted/40 py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-primary">
              Integrations
            </span>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-text sm:text-3xl">
              Built for custom backends today, store apps soon
            </h2>
          </div>
          <Link
            href="/signup"
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
          >
            Start with REST API <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div className="rounded-xl border border-brand-500/30 bg-surface p-6 transition hover:border-brand-500/60">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Webhook className="h-4 w-4 text-primary" />
                <h3 className="text-base font-semibold text-text">
                  Custom REST API & Webhooks
                </h3>
              </div>
              <span className="rounded-full bg-risk-low-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-risk-low-700 dark:bg-risk-low-500/15 dark:text-risk-low-100">
                Available Now
              </span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-text-muted sm:text-sm">
              Call <code className="font-mono text-text">POST /api/orders</code>{" "}
              and <code className="font-mono text-text">GET /api/orders</code>{" "}
              from any backend or checkout service using scoped API keys.
            </p>
          </div>

          <div className="rounded-xl border border-border bg-surface p-6 transition hover:border-brand-400/50">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-4 w-4 text-text-muted" />
                <h3 className="text-base font-semibold text-text">
                  Shopify & WooCommerce Apps
                </h3>
              </div>
              <span className="rounded-full border border-border bg-surface-muted px-2.5 py-0.5 font-mono text-[11px] font-medium text-text-muted">
                Coming Soon
              </span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-text-muted sm:text-sm">
              Native storefront connectors are planned to sync orders and
              surface advisory COD risk flags automatically without manual API
              glue.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
