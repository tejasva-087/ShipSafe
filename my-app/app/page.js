import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Terminal,
  Zap,
  FileSpreadsheet,
  Layers,
} from "lucide-react";
import Navbar from "./_components/landing/Navbar";
import LiveScorerCard from "./_components/landing/LiveScorerCard";
import WorkflowSection from "./_components/landing/WorkflowSection";
import OrdersApiSection from "./_components/landing/OrdersApiSection";
import CalibrationSection from "./_components/landing/CalibrationSection";
import IntegrationsSection from "./_components/landing/IntegrationsSection";
import Footer from "./_components/landing/Footer";
import ScrollReveal from "./_components/landing/ScrollReveal";

export default function LandingPage() {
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
        @keyframes heroFadeUp {
          from {
            opacity: 0;
            transform: translate3d(0, 16px, 0);
          }
          to {
            opacity: 1;
            transform: translate3d(0, 0, 0);
          }
        }
        @keyframes glowDrift {
          0%, 100% { transform: translate3d(-16px, -96px, 0); }
          50% { transform: translate3d(16px, -84px, 0); }
        }
        .animate-scanline {
          animation: scanline 2.4s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
        .animate-float-slow {
          animation: floatSlow 5s ease-in-out infinite;
        }
        .animate-hero-in {
          animation: heroFadeUp 0.65s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .animate-glow {
          animation: glowDrift 9s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-scanline,
          .animate-float-slow,
          .animate-hero-in,
          .animate-glow {
            animation: none !important;
            opacity: 1 !important;
            transform: none !important;
          }
        }
      `}</style>

      <div className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[540px] overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.035] dark:opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
        <div className="animate-glow mx-auto h-72 w-[780px] rounded-full bg-brand-500/15 blur-3xl dark:bg-brand-500/10" />
      </div>

      <Navbar />

      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="animate-hero-in lg:col-span-6">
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
                Create and score orders via{" "}
                <code className="font-mono text-xs font-semibold text-text">
                  POST /api/orders
                </code>{" "}
                and retrieve stored verdicts with{" "}
                <code className="font-mono text-xs font-semibold text-text">
                  GET /api/orders
                </code>
                . You keep 100% control of shipping decisions.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href="/signup"
                  className="group inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary-hover hover:shadow-md focus:outline-none focus:ring-2 focus:ring-focus-ring sm:text-sm"
                >
                  Generate API Key
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
                <a
                  href="#api"
                  className="group inline-flex items-center gap-2 rounded-lg border border-border bg-surface-muted/70 px-4 py-2.5 text-xs font-semibold text-text transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-400/60 hover:bg-surface sm:text-sm"
                >
                  <Terminal className="h-4 w-4 text-primary transition-transform duration-200 group-hover:scale-105" />
                  Orders Endpoints
                </a>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-5 border-t border-border/70 pt-5 text-xs text-text-muted">
                <span className="flex items-center gap-1.5 transition hover:text-text">
                  <Zap className="h-3.5 w-3.5 text-primary" />
                  Advisory verdict only
                </span>
                <span className="flex items-center gap-1.5 transition hover:text-text">
                  <FileSpreadsheet className="h-3.5 w-3.5 text-primary" />
                  Past CSV calibration
                </span>
                <span className="flex items-center gap-1.5 transition hover:text-text">
                  <Layers className="h-3.5 w-3.5 text-primary" />
                  Shopify app soon
                </span>
              </div>
            </div>

            <div
              style={{ animationDelay: "140ms" }}
              className="animate-hero-in lg:col-span-6"
            >
              <LiveScorerCard />
            </div>
          </div>
        </div>
      </section>

      <ScrollReveal>
        <WorkflowSection />
      </ScrollReveal>

      <ScrollReveal delay={70}>
        <OrdersApiSection />
      </ScrollReveal>

      <ScrollReveal delay={70}>
        <CalibrationSection />
      </ScrollReveal>

      <ScrollReveal delay={70}>
        <IntegrationsSection />
      </ScrollReveal>

      <Footer />
    </div>
  );
}
