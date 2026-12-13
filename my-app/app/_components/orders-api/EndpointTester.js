"use client";

import React, { useState } from "react";
import { Check, Copy, Terminal } from "lucide-react";

const ENDPOINT_TABS = {
  create: {
    id: "create",
    method: "POST",
    path: "/api/orders",
    statusLabel: "201 Created",
    requestCode: `curl -X POST http://localhost:3000/api/orders \\
  -H "Authorization: Bearer dg_live_98a7f4c2e10b..." \\
  -H "Content-Type: application/json" \\
  -d '{
    "external_order_id": "ORD-10492",
    "payment_method": "COD",
    "order_amount_inr": 4299,
    "pincode": "201301",
    "customer_past_orders": 1,
    "customer_past_rto": 1,
    "address_length": 20,
    "has_house_or_flat_num": 0,
    "is_vague_landmark": 1,
    "city_pincode_mismatch": 0,
    "order_hour": 14
  }'`,
    responseCode: `{
  "order": {
    "id": "ord_8f92a1c4",
    "external_order_id": "ORD-10492",
    "payment_method": "COD",
    "order_amount_inr": 4299,
    "pincode": "201301"
  },
  "verdict": {
    "order_id": "ORD-10492",
    "risk_score": 0.88,
    "risk_level": "high",
    "is_high_risk": true,
    "reasons": [
      "COD_PAYMENT_METHOD",
      "HIGH_RTO_PINCODE",
      "INCOMPLETE_ADDRESS",
      "REPEAT_PAST_RTO"
    ]
  }
}`,
  },
  list: {
    id: "list",
    method: "GET",
    path: "/api/orders",
    statusLabel: "200 OK",
    requestCode: `curl -X GET http://localhost:3000/api/orders \\
  -H "Authorization: Bearer dg_live_98a7f4c2e10b..."`,
    responseCode: `{
  "orders": [
    {
      "id": "ord_8f92a1c4",
      "external_order_id": "ORD-10492",
      "payment_method": "COD",
      "order_amount_inr": 4299,
      "pincode": "201301",
      "risk_score": 0.88,
      "risk_level": "high",
      "is_high_risk": true,
      "reasons": [
        "COD_PAYMENT_METHOD",
        "HIGH_RTO_PINCODE",
        "INCOMPLETE_ADDRESS",
        "REPEAT_PAST_RTO"
      ]
    }
  ]
}`,
  },
};

export default function EndpointTester() {
  const [activeTab, setActiveTab] = useState("create");
  const [copiedBlock, setCopiedBlock] = useState(null);

  const current = ENDPOINT_TABS[activeTab];

  const handleCopy = async (key, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedBlock(key);
      setTimeout(() => setCopiedBlock(null), 1800);
    } catch {
      setCopiedBlock(null);
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-ink-800 bg-ink-950 text-ink-50 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-800 bg-ink-900/90 px-4 py-3">
        <div className="flex items-center gap-2 font-mono text-xs text-ink-300">
          <Terminal className="h-3.5 w-3.5 text-brand-400" />
          <span>Interactive Endpoint Reference</span>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-ink-800 bg-ink-950 p-0.5 font-mono text-[11px]">
          {Object.values(ENDPOINT_TABS).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-md px-2.5 py-1 font-medium transition ${
                activeTab === tab.id
                  ? "bg-brand-600 text-white"
                  : "text-ink-400 hover:text-ink-100"
              }`}
            >
              {tab.method} {tab.path}
            </button>
          ))}
        </div>
      </div>

      <div className="grid divide-y divide-ink-800 lg:grid-cols-2 lg:divide-x lg:divide-y-0">
        <div className="p-4 sm:p-5">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-wider text-ink-400">
              Request
            </span>
            <button
              type="button"
              onClick={() => handleCopy("req", current.requestCode)}
              className="inline-flex items-center gap-1 rounded-md border border-ink-700 bg-ink-800/80 px-2 py-1 font-mono text-[10.5px] text-ink-200 transition hover:bg-ink-700"
            >
              {copiedBlock === "req" ? (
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
            {current.requestCode}
          </pre>
        </div>

        <div className="bg-ink-900/35 p-4 sm:p-5">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-wider text-ink-400">
              Response • {current.statusLabel}
            </span>
            <button
              type="button"
              onClick={() => handleCopy("res", current.responseCode)}
              className="inline-flex items-center gap-1 rounded-md border border-ink-700 bg-ink-800/80 px-2 py-1 font-mono text-[10.5px] text-ink-200 transition hover:bg-ink-700"
            >
              {copiedBlock === "res" ? (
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
            {current.responseCode}
          </pre>
        </div>
      </div>
    </div>
  );
}
