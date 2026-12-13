"use client";

import React, { useState, useEffect } from "react";
import { AlertTriangle, CheckCircle2, Activity } from "lucide-react";

const SAMPLE_SCENARIOS = {
  highRisk: {
    label: "High-Risk COD",
    request: {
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
      order_hour: 14,
    },
    response: {
      order_id: "ORD-10492",
      risk_score: 0.88,
      risk_level: "high",
      is_high_risk: true,
      reasons: [
        "COD_PAYMENT_METHOD",
        "HIGH_RTO_PINCODE",
        "INCOMPLETE_ADDRESS",
        "REPEAT_PAST_RTO",
      ],
    },
  },
  mediumRisk: {
    label: "Medium COD",
    request: {
      external_order_id: "ORD-10493",
      payment_method: "COD",
      order_amount_inr: 1850,
      pincode: "452001",
      customer_past_orders: 0,
      customer_past_rto: 0,
      address_length: 36,
      has_house_or_flat_num: 1,
      is_vague_landmark: 0,
      city_pincode_mismatch: 0,
      order_hour: 11,
    },
    response: {
      order_id: "ORD-10493",
      risk_score: 0.46,
      risk_level: "medium",
      is_high_risk: false,
      reasons: ["COD_PAYMENT_METHOD", "FIRST_TIME_BUYER"],
    },
  },
  lowRisk: {
    label: "Prepaid Safe",
    request: {
      external_order_id: "ORD-10494",
      payment_method: "PREPAID",
      order_amount_inr: 2499,
      pincode: "201309",
      customer_past_orders: 4,
      customer_past_rto: 0,
      address_length: 34,
      has_house_or_flat_num: 1,
      is_vague_landmark: 0,
      city_pincode_mismatch: 0,
      order_hour: 16,
    },
    response: {
      order_id: "ORD-10494",
      risk_score: 0.12,
      risk_level: "low",
      is_high_risk: false,
      reasons: ["PREPAID_VERIFIED", "COMPLETE_ADDRESS", "CLEAN_BUYER_HISTORY"],
    },
  },
};

export default function LiveScorerCard() {
  const [selectedScenario, setSelectedScenario] = useState("highRisk");
  const [animatedScore, setAnimatedScore] = useState(88);
  const [isScoring, setIsScoring] = useState(false);

  const currentData = SAMPLE_SCENARIOS[selectedScenario];
  const { risk_level, risk_score, is_high_risk, reasons } =
    currentData.response;
  const targetPercent = Math.round(risk_score * 100);

  const handleScenarioChange = (key) => {
    if (key === selectedScenario) return;
    setIsScoring(true);
    setSelectedScenario(key);
    setTimeout(() => setIsScoring(false), 240);
  };

  useEffect(() => {
    let frameId;
    const startVal = animatedScore;
    const duration = 350;
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimatedScore(
        Math.round(startVal + (targetPercent - startVal) * eased),
      );
      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      }
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [targetPercent]);

  const riskAccent =
    risk_level === "high"
      ? {
          pill: "bg-risk-high-500/15 text-risk-high-100 border-risk-high-500/40",
          bar: "bg-risk-high-500",
          glow: "shadow-[0_0_30px_-8px_rgba(220,38,38,0.45)]",
        }
      : risk_level === "medium"
        ? {
            pill: "bg-risk-medium-500/15 text-risk-medium-100 border-risk-medium-500/40",
            bar: "bg-risk-medium-500",
            glow: "shadow-[0_0_30px_-8px_rgba(245,158,11,0.4)]",
          }
        : {
            pill: "bg-risk-low-500/15 text-risk-low-100 border-risk-low-500/40",
            bar: "bg-risk-low-500",
            glow: "shadow-[0_0_30px_-8px_rgba(22,163,74,0.4)]",
          };

  return (
    <div
      className={`animate-float-slow relative overflow-hidden rounded-2xl border border-ink-800 bg-ink-950 text-ink-50 transition-shadow duration-500 ${riskAccent.glow}`}
    >
      <div className="relative h-[2px] w-full overflow-hidden bg-ink-900">
        <div className="animate-scanline h-full w-1/3 bg-gradient-to-r from-transparent via-brand-400 to-transparent" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-800/90 bg-ink-900/80 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-ink-600" />
          <span className="font-mono text-[11px] text-ink-400">
            POST /api/orders
          </span>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-ink-800 bg-ink-950 p-0.5">
          {Object.entries(SAMPLE_SCENARIOS).map(([key, item]) => (
            <button
              type="button"
              key={key}
              onClick={() => handleScenarioChange(key)}
              className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-all duration-200 ${
                selectedScenario === key
                  ? "bg-brand-600 text-white shadow-xs"
                  : "text-ink-400 hover:text-ink-100"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div
        className={`grid divide-y divide-ink-800/90 transition-opacity duration-200 sm:grid-cols-2 sm:divide-x sm:divide-y-0 ${
          isScoring ? "opacity-50" : "opacity-100"
        }`}
      >
        <div className="p-4">
          <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-ink-400">
            <span>Order Input</span>
            <span className="text-brand-400">JSON</span>
          </div>
          <pre className="overflow-hidden whitespace-pre-wrap break-words font-mono text-[11px] leading-relaxed text-ink-300">
            {JSON.stringify(currentData.request, null, 2)}
          </pre>
        </div>

        <div className="flex flex-col justify-between bg-ink-900/30 p-4">
          <div>
            <div className="mb-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-ink-400">
              <span>Risk Verdict</span>
              <span className="flex items-center gap-1 text-risk-low-500">
                <Activity className="h-3 w-3" /> 201 Created
              </span>
            </div>

            <div className="rounded-xl border border-ink-800 bg-ink-900/90 p-3.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] text-ink-400">
                  is_high_risk
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold transition-all duration-300 ${riskAccent.pill}`}
                >
                  {is_high_risk ? (
                    <AlertTriangle className="h-3 w-3" />
                  ) : (
                    <CheckCircle2 className="h-3 w-3" />
                  )}
                  {String(is_high_risk)}
                </span>
              </div>

              <div className="mt-3 flex items-baseline justify-between">
                <span className="font-mono text-[11px] text-ink-400">
                  risk_score
                </span>
                <span className="font-mono text-2xl font-bold tracking-tight text-white">
                  {risk_score}
                  <span className="ml-1.5 text-xs font-normal text-ink-400">
                    ({animatedScore}%)
                  </span>
                </span>
              </div>

              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-ink-800">
                <div
                  style={{ width: `${animatedScore}%` }}
                  className={`h-full rounded-full transition-all duration-500 ease-out ${riskAccent.bar}`}
                />
              </div>
            </div>

            <div className="mt-3.5">
              <span className="font-mono text-[10px] uppercase tracking-wider text-ink-500">
                reasons
              </span>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {reasons.map((reason) => (
                  <span
                    key={reason}
                    className="rounded-md border border-ink-800 bg-ink-900/80 px-2 py-0.5 font-mono text-[10.5px] text-brand-300 transition hover:border-brand-500/40"
                  >
                    {reason}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 border-t border-ink-800/80 pt-2.5 font-mono text-[10.5px] text-ink-500">
            Advisory only • Shipping remains in your control
          </div>
        </div>
      </div>
    </div>
  );
}
