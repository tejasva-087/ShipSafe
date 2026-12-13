import React from "react";

export function HeroEntrance({ children, delay = 0, className = "" }) {
  return (
    <div
      style={{ animationDelay: `${delay}ms` }}
      className={`safeship-hero-enter ${className}`}
    >
      {children}
    </div>
  );
}

export function SectionReveal({ children, delay = 0, className = "" }) {
  return (
    <div
      style={{ animationDelay: `${delay}ms` }}
      className={`safeship-section-reveal ${className}`}
    >
      {children}
    </div>
  );
}

export function AmbientBackdrop() {
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[560px] overflow-hidden">
      <div
        className="absolute inset-0 opacity-[0.035] dark:opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />
      <div className="safeship-ambient-glow mx-auto h-80 w-[820px] rounded-full bg-brand-500/15 blur-3xl dark:bg-brand-500/12" />
    </div>
  );
}
