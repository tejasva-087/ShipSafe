"use client";

import React, { useState } from "react";
import { Check, Copy, FileSpreadsheet, Terminal } from "lucide-react";

const SAMPLE_CSV = `payment_method,order_amount_inr,pincode,customer_past_orders,customer_past_rto,address_length,has_house_or_flat_num,is_vague_landmark,city_pincode_mismatch,order_hour,is_rto
COD,3899,201301,1,1,20,0,1,0,14,1
PREPAID,1450,560038,4,0,38,1,0,0,11,0
COD,2699,452001,0,0,24,1,0,0,19,1`;

const SAMPLE_CURL = `curl -X POST http://localhost:3000/api/calibration \\
  -H "Authorization: Bearer dg_live_98a7f4c2e10b..." \\
  -F "file=@past_cod_orders.csv"`;

const SAMPLE_RESPONSE = `{
  "status": "calibrated",
  "records_processed": 14280,
  "model_version": "workspace_csv_v3",
  "fallback_shared_model": false,
  "advisory_only": true
}`;

export default function CalibrationSampleCard() {
  const [mode, setMode] = useState("csv");
  const [copied, setCopied] = useState(false);

  const activeSnippet = mode === "csv" ? SAMPLE_CSV : SAMPLE_CURL;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeSnippet);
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
          {mode === "csv" ? (
            <FileSpreadsheet className="h-3.5 w-3.5 text-brand-400" />
          ) : (
            <Terminal className="h-3.5 w-3.5 text-brand-400" />
          )}
          <span>
            {mode === "csv" ? "past_cod_orders.csv" : "POST /api/calibration"}
          </span>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-ink-800 bg-ink-950 p-0.5 font-mono text-[11px]">
          <button
            type="button"
            onClick={() => setMode("csv")}
            className={`rounded-md px-2.5 py-1 font-medium transition ${
              mode === "csv"
                ? "bg-brand-600 text-white"
                : "text-ink-400 hover:text-ink-100"
            }`}
          >
            Sample CSV
          </button>
          <button
            type="button"
            onClick={() => setMode("curl")}
            className={`rounded-md px-2.5 py-1 font-medium transition ${
              mode === "curl"
                ? "bg-brand-600 text-white"
                : "text-ink-400 hover:text-ink-100"
            }`}
          >
            Upload Request
          </button>
        </div>
      </div>

      <div className="grid divide-y divide-ink-800 lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        <div className="p-4 sm:p-5 lg:col-span-7">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-wider text-ink-400">
              {mode === "csv" ? "CSV Header & Rows" : "Multipart Upload"}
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
            {activeSnippet}
          </pre>
        </div>

        <div className="bg-ink-900/35 p-4 sm:p-5 lg:col-span-5">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-wider text-ink-400">
              Calibration Output
            </span>
            <span className="rounded bg-risk-low-500/15 px-2 py-0.5 font-mono text-[10.5px] font-semibold text-risk-low-100">
              200 OK
            </span>
          </div>
          <pre className="overflow-hidden whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-ink-200">
            {SAMPLE_RESPONSE}
          </pre>
        </div>
      </div>
    </div>
  );
}
