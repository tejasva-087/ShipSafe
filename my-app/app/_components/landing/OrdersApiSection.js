// app/_components/landing/OrdersApiSection.jsx
import React from "react";
import CodeSnippetCard from "./CodeSnippetCard";

const ORDER_ENDPOINTS = [
  {
    method: "POST",
    path: "/api/orders",
    title: "Create & Score Order",
    summary:
      "Evaluates a 10-feature order payload via the ML model, persists the order and verdict, and returns HTTP 201.",
  },
  {
    method: "GET",
    path: "/api/orders",
    title: "List All Orders",
    summary:
      "Fetches saved orders and their RTO risk scores, risk levels, and reason tags for the authenticated account.",
  },
];

export default function OrdersApiSection() {
  return (
    <section
      id="api"
      className="border-t border-border/70 bg-surface-muted/40 py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-start gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <CodeSnippetCard />
          </div>

          <div className="lg:col-span-5">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-primary">
              Orders API Endpoints
            </span>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-text sm:text-3xl">
              Create and fetch orders cleanly
            </h2>
            <p className="mt-3 text-xs leading-relaxed text-text-muted sm:text-sm">
              Authenticate with a session cookie or a{" "}
              <code className="font-mono text-text">Bearer dg_live_...</code>{" "}
              API key.
            </p>

            <div className="mt-5 space-y-3">
              {ORDER_ENDPOINTS.map((ep) => (
                <div
                  key={`${ep.method}-${ep.path}`}
                  className="rounded-xl border border-border/80 bg-surface p-4"
                >
                  <div className="flex items-center gap-2 font-mono text-xs">
                    <span className="rounded bg-brand-50 px-2 py-0.5 font-bold text-primary dark:bg-brand-950">
                      {ep.method}
                    </span>
                    <span className="font-semibold text-text">{ep.path}</span>
                  </div>
                  <div className="mt-1.5 text-xs font-semibold text-text">
                    {ep.title}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-text-muted">
                    {ep.summary}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
