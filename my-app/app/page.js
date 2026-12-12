"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  ShieldCheck,
  Terminal,
  UploadCloud,
  ArrowRight,
  Check,
  Copy,
  AlertTriangle,
  CheckCircle2,
  Code2,
  Layers,
  Database,
  Sparkles,
  Menu,
  X,
  Zap,
  Activity,
  FileSpreadsheet,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";

const SAMPLE_SCENARIOS = {
  highRisk: {
    label: "High-Risk COD",
    badge: "is_high_risk: true",
    request: {
      order_id: "ORD-10492",
      payment_method: "COD",
      amount_inr: 4299,
      address: "Near main bus stand",
      city: "Noida",
      state: "Uttar Pradesh",
      pincode: "201301",
      customer_past_orders: 1,
      customer_past_rto: 1,
    },
    response: {
      order_id: "ORD-10492",
      risk_score: 88,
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
    badge: "is_high_risk: false",
    request: {
      order_id: "ORD-10493",
      payment_method: "COD",
      amount_inr: 1850,
      address: "Flat 402, Shanti Residency, MG Road",
      city: "Indore",
      state: "Madhya Pradesh",
      pincode: "452001",
      customer_past_orders: 0,
      customer_past_rto: 0,
    },
    response: {
      order_id: "ORD-10493",
      risk_score: 46,
      risk_level: "medium",
      is_high_risk: false,
      reasons: ["COD_PAYMENT_METHOD", "FIRST_TIME_BUYER"],
    },
  },
  lowRisk: {
    label: "Prepaid Safe",
    badge: "is_high_risk: false",
    request: {
      order_id: "ORD-10494",
      payment_method: "PREPAID",
      amount_inr: 2499,
      address: "B-14, Sector 62, Electronic City",
      city: "Noida",
      state: "Uttar Pradesh",
      pincode: "201309",
      customer_past_orders: 4,
      customer_past_rto: 0,
    },
    response: {
      order_id: "ORD-10494",
      risk_score: 12,
      risk_level: "low",
      is_high_risk: false,
      reasons: ["PREPAID_VERIFIED", "COMPLETE_ADDRESS", "CLEAN_BUYER_HISTORY"],
    },
  },
};

const CODE_SNIPPET = `const res = await fetch("https://api.dispatchgate.in/v1/risk/evaluate", {
  method: "POST",
  headers: {
    "Authorization": "Bearer dg_live_98a7f4c2e10b...",
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    order_id: "ORD-10492",
    payment_method: "COD",
    amount_inr: 4299,
    address: "Near main bus stand",
    pincode: "201301",
    customer_past_rto: 1
  })
});

const { is_high_risk, risk_score, reasons } = await res.json();`;

function Reveal({ children, delay = 0, className = "" }) {
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out ${
        visible ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"
      } ${className}`}
    >
      {children}
    </div>
  );
}

export default function LandingPage({ onNavigateAuth }) {
  const [selectedScenario, setSelectedScenario] = useState("highRisk");
  const [animatedScore, setAnimatedScore] = useState(88);
  const [isScoring, setIsScoring] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const currentData = SAMPLE_SCENARIOS[selectedScenario];
  const { risk_level, risk_score, is_high_risk, reasons } =
    currentData.response;

  const handleScenarioChange = (key) => {
    if (key === selectedScenario) return;
    setIsScoring(true);
    setSelectedScenario(key);
    setTimeout(() => setIsScoring(false), 260);
  };

  useEffect(() => {
    let frame;
    const start = animatedScore;
    const end = risk_score;
    const duration = 350;
    const startTime = performance.now();

    const animate = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimatedScore(Math.round(start + (end - start) * eased));
      if (progress < 1) frame = requestAnimationFrame(animate);
    };

    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [risk_score]);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(CODE_SNIPPET);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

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
    <div className="min-h-screen bg-surface text-text antialiased selection:bg-brand-500/20 selection:text-brand-600">
      <style>{`
        @keyframes scanline {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(250%); }
        }
        @keyframes floatSlow {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }
        .animate-scanline {
          animation: scanline 2.4s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
        .animate-float-slow {
          animation: floatSlow 5s ease-in-out infinite;
        }
      `}</style>

      {/* Subtle Ambient Top Glow + Grid */}
      <div className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[540px] overflow-hidden">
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

      {/* Floating Glass Navbar */}
      <header className="sticky top-0 z-40 border-b border-border/80 bg-surface/80 backdrop-blur-xl">
        <div className="mx-auto flex h-15 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <a href="#" className="group flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white transition-transform duration-300 group-hover:scale-105">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <span className="text-sm font-bold tracking-tight text-text">
              DispatchGate
            </span>
          </a>

          <nav className="hidden items-center gap-7 text-xs font-medium text-text-muted md:flex">
            <a href="#workflow" className="transition hover:text-text">
              Workflow
            </a>
            <a href="#api" className="transition hover:text-text">
              API
            </a>
            <a href="#calibration" className="transition hover:text-text">
              CSV Calibration
            </a>
            <a href="#integrations" className="transition hover:text-text">
              Integrations
            </a>
          </nav>

          <div className="hidden items-center gap-2.5 md:flex">
            <Link
              href="/signin"
              className="rounded-lg px-3 py-1.5 text-xs font-medium text-text-muted transition hover:bg-surface-muted hover:text-text"
            >
              Sign In
            </Link>
            <Link
              href="signup"
              className="group inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-1.5 text-xs font-semibold text-white transition-all hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-focus-ring"
            >
              Get API Key
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </div>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="rounded-lg border border-border p-1.5 text-text-muted hover:text-text md:hidden"
            aria-label="Menu"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-border bg-surface px-4 py-4 md:hidden">
            <div className="flex flex-col gap-3 text-xs font-medium text-text-muted">
              <a href="#workflow" onClick={() => setMobileMenuOpen(false)}>
                Workflow
              </a>
              <a href="#api" onClick={() => setMobileMenuOpen(false)}>
                API
              </a>
              <a href="#calibration" onClick={() => setMobileMenuOpen(false)}>
                CSV Calibration
              </a>
              <a href="#integrations" onClick={() => setMobileMenuOpen(false)}>
                Integrations
              </a>
              <div className="mt-2 flex gap-2 border-t border-border pt-3">
                <Link
                  href="signin"
                  className="flex-1 rounded-lg border border-border py-2 text-center font-medium text-text"
                >
                  Sign In
                </Link>
                <Link
                  herf="signup"
                  className="flex-1 rounded-lg bg-primary py-2 text-center font-semibold text-white"
                >
                  Get API Key
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Left Column */}
            <Reveal className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-brand-200/80 bg-brand-50/80 px-3 py-1 text-[11px] font-semibold text-brand-700 backdrop-blur-xs dark:border-brand-800/80 dark:bg-brand-950/60 dark:text-brand-300">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-500" />
                </span>
                Advisory COD RTO Risk API • v1
              </div>

              <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-text sm:text-5xl lg:leading-[1.08]">
                Spot high-risk{" "}
                <span className="bg-gradient-to-r from-brand-500 to-brand-700 bg-clip-text text-transparent dark:from-brand-300 dark:to-brand-500">
                  COD orders
                </span>{" "}
                before dispatch.
              </h1>

              <p className="mt-4 max-w-lg text-sm leading-relaxed text-text-muted sm:text-base">
                Hit one REST endpoint to score Return-to-Origin risk in{" "}
                <span className="font-mono text-xs font-semibold text-text">
                  &lt;80ms
                </span>
                . Upload past order CSVs to calibrate scoring to your store—you
                keep 100% control of shipping.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href="signup"
                  className="group inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition-all hover:bg-primary-hover hover:shadow-md focus:outline-none focus:ring-2 focus:ring-focus-ring sm:text-sm"
                >
                  Generate API Key
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </Link>
                <a
                  href="#api"
                  className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface-muted/70 px-4 py-2.5 text-xs font-semibold text-text transition hover:border-brand-400/60 hover:bg-surface sm:text-sm"
                >
                  <Terminal className="h-4 w-4 text-primary" />
                  View Endpoint
                </a>
              </div>

              {/* Lean Trust Strip */}
              <div className="mt-8 flex flex-wrap items-center gap-5 border-t border-border/70 pt-5 text-xs text-text-muted">
                <span className="flex items-center gap-1.5">
                  <Zap className="h-3.5 w-3.5 text-primary" />
                  Advisory verdict only
                </span>
                <span className="flex items-center gap-1.5">
                  <FileSpreadsheet className="h-3.5 w-3.5 text-primary" />
                  Past CSV calibration
                </span>
                <span className="flex items-center gap-1.5">
                  <Layers className="h-3.5 w-3.5 text-primary" />
                  Shopify app soon
                </span>
              </div>
            </Reveal>

            {/* Right Interactive Live Scorer */}
            <Reveal delay={120} className="lg:col-span-6">
              <div
                className={`animate-float-slow relative overflow-hidden rounded-2xl border border-ink-800 bg-ink-950 text-ink-50 transition-shadow duration-500 ${riskAccent.glow}`}
              >
                {/* Animated Top Scan Beam */}
                <div className="relative h-[2px] w-full overflow-hidden bg-ink-900">
                  <div className="animate-scanline h-full w-1/3 bg-gradient-to-r from-transparent via-brand-400 to-transparent" />
                </div>

                {/* Terminal Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-800/90 bg-ink-900/80 px-4 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-ink-600" />
                    <span className="font-mono text-[11px] text-ink-400">
                      POST /v1/risk/evaluate
                    </span>
                  </div>

                  {/* Interactive Pill Switcher */}
                  <div className="flex items-center gap-1 rounded-lg border border-ink-800 bg-ink-950 p-0.5">
                    {Object.entries(SAMPLE_SCENARIOS).map(([key, item]) => (
                      <button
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

                {/* Split Payload & Live Verdict */}
                <div
                  className={`grid divide-y divide-ink-800/90 transition-opacity duration-200 sm:grid-cols-2 sm:divide-x sm:divide-y-0 ${
                    isScoring ? "opacity-50" : "opacity-100"
                  }`}
                >
                  {/* Request JSON */}
                  <div className="p-4">
                    <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-ink-400">
                      <span>Order Input</span>
                      <span className="text-brand-400">JSON</span>
                    </div>
                    <pre className="overflow-x-auto font-mono text-[11.5px] leading-relaxed text-ink-300">
                      {JSON.stringify(currentData.request, null, 2)}
                    </pre>
                  </div>

                  {/* Live Verdict Output */}
                  <div className="flex flex-col justify-between bg-ink-900/30 p-4">
                    <div>
                      <div className="mb-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-ink-400">
                        <span>Risk Verdict</span>
                        <span className="flex items-center gap-1 text-risk-low-500">
                          <Activity className="h-3 w-3" /> 38ms
                        </span>
                      </div>

                      {/* Score Meter Card */}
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
                            {animatedScore}
                            <span className="text-xs font-normal text-ink-500">
                              /100
                            </span>
                          </span>
                        </div>

                        {/* Animated Progress Gauge */}
                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-ink-800">
                          <div
                            style={{ width: `${animatedScore}%` }}
                            className={`h-full rounded-full transition-all duration-500 ease-out ${riskAccent.bar}`}
                          />
                        </div>
                      </div>

                      {/* Reason Chips */}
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
            </Reveal>
          </div>
        </div>
      </section>

      {/* Lean 3-Step Workflow */}
      <section id="workflow" className="border-t border-border/70 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-primary">
                  How It Works
                </span>
                <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-text sm:text-3xl">
                  Three steps from order to risk signal
                </h2>
              </div>
              <p className="max-w-md text-xs leading-relaxed text-text-muted sm:text-sm">
                No warehouse lock-in or label takeover. Plug into checkout or
                order creation and act on the verdict your way.
              </p>
            </div>
          </Reveal>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[
              {
                num: "01",
                icon: Code2,
                title: "POST Order Payload",
                desc: "Send payment method, INR value, address, PIN code, and buyer history to POST /v1/risk/evaluate.",
              },
              {
                num: "02",
                icon: Database,
                title: "Score With Calibrated Rules",
                desc: "Checks PIN-to-city match, vague landmarks, and risk weights tuned from your historical CSV uploads.",
              },
              {
                num: "03",
                icon: ShieldCheck,
                title: "Receive is_high_risk Verdict",
                desc: "Get back true/false, a 0–100 score, and reason tags so your system can flag or verify risky COD orders.",
              },
            ].map((step, idx) => {
              const Icon = step.icon;
              return (
                <Reveal key={step.num} delay={idx * 90}>
                  <div className="group h-full rounded-xl border border-border bg-surface p-6 transition-all duration-300 hover:-translate-y-1 hover:border-brand-400/70 hover:shadow-sm">
                    <div className="flex items-center justify-between">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-primary transition-colors group-hover:bg-primary group-hover:text-white dark:bg-brand-950">
                        <Icon className="h-4 w-4" />
                      </div>
                      <span className="font-mono text-xs text-text-muted">
                        {step.num}
                      </span>
                    </div>
                    <h3 className="mt-4 text-base font-semibold text-text">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-text-muted sm:text-sm">
                      {step.desc}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Minimal API + CSV Calibration Split */}
      <section
        id="api"
        className="border-t border-border/70 bg-surface-muted/40 py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            {/* Code Block */}
            <Reveal className="lg:col-span-7">
              <div className="overflow-hidden rounded-xl border border-ink-800 bg-ink-950 text-ink-50">
                <div className="flex items-center justify-between border-b border-ink-800 bg-ink-900/90 px-4 py-2.5">
                  <span className="font-mono text-xs text-ink-300">
                    evaluateRisk.js
                  </span>
                  <button
                    onClick={handleCopyCode}
                    className="inline-flex items-center gap-1.5 rounded-md border border-ink-700 bg-ink-800/80 px-2.5 py-1 text-[11px] font-medium text-ink-200 transition hover:bg-ink-700"
                  >
                    {copiedCode ? (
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
                <pre className="overflow-x-auto p-5 font-mono text-xs leading-relaxed text-ink-200">
                  {CODE_SNIPPET}
                </pre>
              </div>
            </Reveal>

            {/* Right API Highlights */}
            <Reveal delay={100} className="lg:col-span-5">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-primary">
                Developer API
              </span>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-text sm:text-3xl">
                Drop into any checkout in minutes
              </h2>
              <p className="mt-3 text-xs leading-relaxed text-text-muted sm:text-sm">
                Clean JSON responses designed for instant integration without
                touching your shipping aggregator or warehouse ops.
              </p>

              <div className="mt-6 space-y-3">
                {[
                  "Returns boolean is_high_risk + 0–100 risk_score",
                  "Flags vague Indian addresses & PIN mismatches",
                  "Sub-80ms response latency with scoped API keys",
                ].map((point) => (
                  <div
                    key={point}
                    className="flex items-center gap-2.5 rounded-lg border border-border/80 bg-surface px-3.5 py-2.5 text-xs font-medium text-text"
                  >
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-primary" />
                    <span>{point}</span>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Historical CSV Calibration */}
      <section id="calibration" className="border-t border-border/70 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <Reveal className="lg:col-span-5">
              <div className="inline-flex items-center gap-1.5 rounded-md bg-brand-50 px-2.5 py-1 font-mono text-[11px] font-semibold text-brand-700 dark:bg-brand-950 dark:text-brand-300">
                <Sparkles className="h-3 w-3" />
                CSV Calibration
              </div>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-text sm:text-3xl">
                Train on your past orders via CSV upload
              </h2>
              <p className="mt-3 text-xs leading-relaxed text-text-muted sm:text-sm">
                Upload a CSV of historical orders with their final outcomes (
                <code className="font-mono text-text">delivered</code> vs.{" "}
                <code className="font-mono text-text">rto</code>). DispatchGate
                tunes PIN risk rates and COD order thresholds specifically for
                your catalog.
              </p>
            </Reveal>

            <Reveal delay={100} className="lg:col-span-7">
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
                        14,280 historical records calibrated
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
                        <th className="px-3 py-2">payment</th>
                        <th className="px-3 py-2">amount_inr</th>
                        <th className="px-3 py-2">pincode</th>
                        <th className="px-3 py-2">outcome</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border text-text">
                      <tr className="transition hover:bg-surface-muted/50">
                        <td className="px-3 py-2">COD</td>
                        <td className="px-3 py-2">3899</td>
                        <td className="px-3 py-2">201301</td>
                        <td className="px-3 py-2 text-risk-high-700 dark:text-risk-high-500">
                          rto
                        </td>
                      </tr>
                      <tr className="transition hover:bg-surface-muted/50">
                        <td className="px-3 py-2">PREPAID</td>
                        <td className="px-3 py-2">1450</td>
                        <td className="px-3 py-2">560038</td>
                        <td className="px-3 py-2 text-risk-low-700 dark:text-risk-low-500">
                          delivered
                        </td>
                      </tr>
                      <tr className="transition hover:bg-surface-muted/50">
                        <td className="px-3 py-2">COD</td>
                        <td className="px-3 py-2">2750</td>
                        <td className="px-3 py-2">452001</td>
                        <td className="px-3 py-2 text-risk-high-700 dark:text-risk-high-500">
                          rto
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Compact Integrations Strip */}
      <section
        id="integrations"
        className="border-t border-border/70 bg-surface-muted/40 py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-primary">
              Integrations
            </span>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-text sm:text-3xl">
              API today, store plugins next
            </h2>
          </Reveal>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {[
              {
                title: "Custom Storefronts (REST API)",
                badge: "Live Now",
                live: true,
                desc: "Direct REST endpoint & CSV calibration for React, Next.js, Node.js, or custom backends.",
              },
              {
                title: "Shopify App",
                badge: "Coming Soon",
                live: false,
                desc: "One-click store link to evaluate incoming COD orders and sync past history automatically.",
              },
              {
                title: "WooCommerce & Commerce Apps",
                badge: "Coming Soon",
                live: false,
                desc: "Native plugins that display is_high_risk flags inside your existing order dashboard.",
              },
            ].map((item, idx) => (
              <Reveal key={item.title} delay={idx * 80}>
                <div
                  className={`h-full rounded-xl border p-5 transition-all duration-300 hover:-translate-y-1 ${
                    item.live
                      ? "border-brand-400/70 bg-surface shadow-xs"
                      : "border-border bg-surface/80"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-text">
                      {item.title}
                    </h3>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 font-mono text-[10.5px] font-semibold ${
                        item.live
                          ? "bg-risk-low-50 text-risk-low-700 dark:bg-risk-low-500/15 dark:text-risk-low-100"
                          : "bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300"
                      }`}
                    >
                      {item.badge}
                    </span>
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-text-muted">
                    {item.desc}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Lean Final CTA */}
      <section className="border-t border-border/70 py-20">
        <Reveal className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold tracking-tight text-text sm:text-3xl">
            Start scoring COD risk in under 5 minutes
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-xs text-text-muted sm:text-sm">
            Create your workspace, grab a sandbox API key, and upload past CSV
            records to calibrate your risk endpoint.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="signup"
              className="group inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-primary-hover sm:text-sm"
            >
              Create Workspace
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="signin"
              className="rounded-lg border border-border bg-surface px-5 py-2.5 text-xs font-semibold text-text transition hover:bg-surface-muted sm:text-sm"
            >
              Sign In
            </Link>
          </div>
        </Reveal>
      </section>

      {/* Minimal Footer */}
      <footer className="border-t border-border/70 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-xs text-text-muted sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-primary" />
            <span className="font-semibold text-text">DispatchGate</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="#workflow" className="transition hover:text-text">
              Workflow
            </a>
            <a href="#api" className="transition hover:text-text">
              API
            </a>
            <a href="#calibration" className="transition hover:text-text">
              CSV Calibration
            </a>
            <a href="#integrations" className="transition hover:text-text">
              Integrations
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

// {
//   "features": [
//     "payment_method",
//     "order_amount_inr",
//     "pincode_rto_rate",
//     "customer_past_orders",
//     "customer_past_rto",
//     "address_length",
//     "has_house_or_flat_num",
//     "is_vague_landmark",
//     "city_pincode_mismatch",
//     "order_hour"
//   ],
//   "target": "is_rto",
//   "categorical": [
//     "payment_method"
//   ],
//   "numeric": [
//     "order_amount_inr",
//     "pincode_rto_rate",
//     "customer_past_orders",
//     "customer_past_rto",
//     "address_length",
//     "has_house_or_flat_num",
//     "is_vague_landmark",
//     "city_pincode_mismatch",
//     "order_hour"
//   ],
//   "domains": {
//     "payment_method": [
//       "COD",
//       "PREPAID"
//     ],
//     "pincode_rto_rate": [
//       0,
//       1
//     ],
//     "order_hour": [
//       0,
//       23
//     ],
//     "binary_features": [
//       "has_house_or_flat_num",
//       "is_vague_landmark",
//       "city_pincode_mismatch"
//     ]
//   }
// }
