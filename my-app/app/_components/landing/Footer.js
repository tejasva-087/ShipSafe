import React from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";

const FOOTER_LINKS = [
  { href: "/workflow", label: "Workflow" },
  { href: "/orders-api", label: "Orders API" },
  { href: "/calibration", label: "CSV Calibration" },
  { href: "/integrations", label: "Integrations" },
  { href: "/signin", label: "Sign In" },
  { href: "/signup", label: "Sign Up" },
];

export default function Footer() {
  return (
    <footer className="border-t border-border bg-surface py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs text-text-muted sm:flex-row sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-md bg-primary text-white">
            <ShieldCheck className="h-3.5 w-3.5" />
          </div>
          <span className="font-semibold text-text">SafeShip</span>
          <span>• Advisory COD RTO Risk API</span>
        </Link>

        <nav className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          {FOOTER_LINKS.map((item) => (
            <Link key={item.href} href={item.href} className="hover:text-text">
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
