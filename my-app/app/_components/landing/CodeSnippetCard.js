"use client";

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";

const CODE_SNIPPET = `// 1. Create & score an order
const createRes = await fetch("/api/orders", {
  method: "POST",
  headers: {
    "Authorization": "Bearer dg_live_98a7f4c2e10b...",
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    external_order_id: "ORD-10492",
    payment_method: "COD",
    order_amount_inr: 4299,
    pincode: "201301",
    customer_past_orders: 1,
    customer_past_rto: 1,
    address_length: 20,
    has_house_or_flat_num: 0,
    is_vague_landmark: 1,
    city_pincode_mismatch: 0,
    order_hour: 14
  })
});
const { verdict } = await createRes.json();

// 2. Get all saved orders
const listRes = await fetch("/api/orders", {
  headers: { "Authorization": "Bearer dg_live_98a7f4c2e10b..." }
});
const { orders } = await listRes.json();`;

export default function CodeSnippetCard() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(CODE_SNIPPET);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-ink-800 bg-ink-950 text-ink-50">
      <div className="flex items-center justify-between border-b border-ink-800 bg-ink-900/90 px-4 py-2.5">
        <span className="font-mono text-xs text-ink-300">ordersClient.js</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-md border border-ink-700 bg-ink-800/80 px-2.5 py-1 text-[11px] font-medium text-ink-200 transition hover:bg-ink-700"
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
      <pre className="overflow-hidden whitespace-pre-wrap break-words p-5 font-mono text-xs leading-relaxed text-ink-200">
        {CODE_SNIPPET}
      </pre>
    </div>
  );
}
