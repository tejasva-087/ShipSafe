// app/_components/landing/CalibrationSection.jsx
import React from "react";
import { Sparkles, UploadCloud } from "lucide-react";

const SAMPLE_ROWS = [
  {
    payment_method: "COD",
    order_amount_inr: "3899",
    pincode: "201301",
    is_rto: "1",
    rto: true,
  },
  {
    payment_method: "PREPAID",
    order_amount_inr: "1450",
    pincode: "560038",
    is_rto: "0",
    rto: false,
  },
  {
    payment_method: "COD",
    order_amount_inr: "2699",
    pincode: "452001",
    is_rto: "1",
    rto: true,
  },
];

export default function CalibrationSection() {
  return (
    <section id="calibration" className="border-t border-border/70 py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="inline-flex items-center gap-1.5 rounded-md bg-brand-50 px-2.5 py-1 font-mono text-[11px] font-semibold text-brand-700 dark:bg-brand-950 dark:text-brand-300">
              <Sparkles className="h-3 w-3" />
              CSV Calibration
            </div>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-text sm:text-3xl">
              Train on your past orders via CSV upload
            </h2>
            <p className="mt-3 text-xs leading-relaxed text-text-muted sm:text-sm">
              Upload a CSV of historical orders with{" "}
              <code className="font-mono text-text">is_rto</code> labels via{" "}
              <code className="font-mono text-text">/api/calibration</code> to
              register a business-specific model.
            </p>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-xl border border-border bg-surface p-5 shadow-xs transition hover:border-brand-400/60">
              <div className="flex items-center justify-between border-b border-border pb-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-primary dark:bg-brand-950">
                    <UploadCloud className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="font-mono text-xs font-semibold text-text">
                      past_cod_orders.csv
                    </div>
                    <div className="text-[11px] text-text-muted">
                      Historical order CSV calibration via /api/calibration
                    </div>
                  </div>
                </div>
                <span className="rounded-full bg-risk-low-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-risk-low-700 dark:bg-risk-low-500/15 dark:text-risk-low-100">
                  Active Model
                </span>
              </div>

              <div className="mt-4 overflow-x-auto rounded-lg border border-border">
                <table className="w-full text-left font-mono text-xs">
                  <thead className="border-b border-border bg-surface-muted text-[11px] text-text-muted">
                    <tr>
                      <th className="px-3 py-2">payment_method</th>
                      <th className="px-3 py-2">order_amount_inr</th>
                      <th className="px-3 py-2">pincode</th>
                      <th className="px-3 py-2">is_rto</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border text-text">
                    {SAMPLE_ROWS.map((row) => (
                      <tr
                        key={`${row.pincode}-${row.order_amount_inr}`}
                        className="transition hover:bg-surface-muted/50"
                      >
                        <td className="px-3 py-2">{row.payment_method}</td>
                        <td className="px-3 py-2">{row.order_amount_inr}</td>
                        <td className="px-3 py-2">{row.pincode}</td>
                        <td
                          className={`px-3 py-2 ${
                            row.rto
                              ? "text-risk-high-700 dark:text-risk-high-500"
                              : "text-risk-low-700 dark:text-risk-low-500"
                          }`}
                        >
                          {row.is_rto}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
