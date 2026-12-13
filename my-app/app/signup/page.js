import React from "react";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ShieldCheck, ArrowLeft, Lock } from "lucide-react";
import { auth } from "@/app/_lib/auth"; // adjust path to your Better Auth server instance
import SignUpForm from "../_components/SignUpForm";
import OnboardingPanel from "../_components/OnboardingPanel";

export const metadata = {
  title: "Create Workspace | SafeShip",
  description:
    "Create your SafeShip workspace to score COD RTO risk and calibrate with historical order CSVs.",
};

export default async function SignUpPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (session?.user) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-surface text-text antialiased selection:bg-brand-500/20 selection:text-brand-600 lg:grid lg:grid-cols-12">
      {/* Left Panel: Sign-Up & Workspace Form */}
      <div className="flex min-h-screen flex-col justify-between px-4 py-8 sm:px-8 lg:col-span-6 lg:px-14">
        <div className="mx-auto flex w-full max-w-md items-center justify-between">
          <Link href="/" className="group flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white transition-transform duration-300 group-hover:scale-105">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <span className="text-sm font-bold tracking-tight text-text">
              SafeShip
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-text-muted transition hover:bg-surface-muted hover:text-text"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Home
          </Link>
        </div>

        <div className="mx-auto my-8 w-full max-w-md">
          <div>
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-primary">
              Instant Sandbox Provisioning
            </span>
            <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-text sm:text-3xl">
              Create your B2B workspace
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-text-muted sm:text-sm">
              Generate an API key to score COD RTO risk and upload past order
              CSVs for brand calibration.
            </p>
          </div>

          <SignUpForm />

          <p className="mt-6 text-center text-xs text-text-muted">
            Already have a workspace?{" "}
            <Link
              href="/signin"
              className="font-semibold text-primary hover:text-primary-hover"
            >
              Sign in
            </Link>
          </p>
        </div>

        <div className="mx-auto flex w-full max-w-md items-center justify-between border-t border-border/70 pt-4 text-[11px] text-text-muted">
          <span className="inline-flex items-center gap-1.5">
            <Lock className="h-3 w-3 text-primary" />
            Free sandbox key included
          </span>
          <Link href="/workflow" className="hover:text-text">
            Explore workflow
          </Link>
        </div>
      </div>

      {/* Right Panel: Onboarding Highlights */}
      <OnboardingPanel />
    </div>
  );
}
