"use client";

import React, { useState } from "react";
import { Check, Copy, Webhook, ShoppingBag } from "lucide-react";

const INTEGRATION_SNIPPETS = {
  rest: {
    id: "rest",
    label: "Custom REST / Webhook (Live)",
    filename: "scoreOrderHook.js",
    badge: "Available Now",
    code: `export async function scoreOrderOnCreate(orderPayload) {
  const res = await fetch("/api/orders", {
    method: "POST",
    headers: {
      Authorization: \`Bearer \${process.env.SAFESHIP_API_KEY}\`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(orderPayload),
  });

  if (!res.ok) {
    throw new Error(\`SafeShip order scoring failed: \${res.status}\`);
  }

  // Advisory verdict only — your backend decides how to proceed
  return res.json();
}`,
  },
  storefront: {
    id: "storefront",
    label: "Shopify & WooCommerce (Coming Soon)",
    filename: "storefront-roadmap.json",
    badge: "Coming Soon",
    code: `{
  "connectors": [
    {
      "platform": "Shopify",
      "status": "coming_soon",
      "planned_flow": "Order webhook -> 10-feature mapper -> /api/orders advisory flag"
    },
    {
      "platform": "WooCommerce",
      "status": "coming_soon",
      "planned_flow": "Checkout order event -> /api/orders verdict -> ops review tag"
    }
  ],
  "advisory_only": true
}`,
  },
};

export default function IntegrationSnippetCard() {
  const [selectedTab, setSelectedTab] = useState("rest");
  const [copied, setCopied] = useState(false);

  const active = INTEGRATION_SNIPPETS[selectedTab];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(active.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-ink-800 bg-ink-950 text-ink-50 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-800 bg-ink-900/90 px-4 py-3">
        <div className="flex items-center gap-2 font-mono text-xs text-ink-300">
          {selectedTab === "rest" ? (
            <Webhook className="h-3.5 w-3.5 text-brand-400" />
          ) : (
            <ShoppingBag className="h-3.5 w-3.5 text-brand-400" />
          )}
          <span>{active.filename}</span>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-ink-800 bg-ink-950 p-0.5 font-mono text-[11px]">
          {Object.values(INTEGRATION_SNIPPETS).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSelectedTab(tab.id)}
              className={`rounded-md px-2.5 py-1 font-medium transition ${
                selectedTab === tab.id
                  ? "bg-brand-600 text-white"
                  : "text-ink-400 hover:text-ink-100"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-4 sm:p-5">
        <div className="mb-2.5 flex items-center justify-between">
          <span className="font-mono text-[11px] uppercase tracking-wider text-ink-400">
            Status • {active.badge}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 rounded-md border border-ink-700 bg-ink-800/80 px-2 py-1 font-mono text-[10.5px] text-ink-200 transition hover:bg-ink-700"
          >
            {copied ? (
              <>
                <Check className="h-3 w-3 text-risk-low-500" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                Copy
              </>
            )}
          </button>
        </div>

        <pre className="overflow-hidden whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-ink-200">
          {active.code}
        </pre>
      </div>
    </div>
  );
}
