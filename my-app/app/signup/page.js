"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/app/_lib/authClient";
import {
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  Eye,
  EyeOff,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Terminal,
  Lock,
  KeyRound,
  FileSpreadsheet,
} from "lucide-react";

const PLATFORM_OPTIONS = [
  "Custom Storefront (REST API)",
  "Shopify (Early Access)",
  "WooCommerce (Early Access)",
  "Other / Evaluating",
];

console.log("OAuth configuration:", {
  github: Boolean(
    process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET,
  ),
  google: Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET,
  ),
});

export default function SignUpPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [platform, setPlatform] = useState(PLATFORM_OPTIONS[0]);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(true);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(true);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const { data: session } = await authClient.getSession();

        if (session) {
          router.replace("/dashboard");
          router.refresh();
          return;
        }
      } catch (error) {
        console.error("Session check failed:", error);
      } finally {
        setIsCheckingSession(false);
      }
    };

    checkSession();
  }, [router]);

  const validate = () => {
    const nextErrors = {};

    if (!fullName.trim()) {
      nextErrors.fullName = "Full name is required.";
    }

    if (!companyName.trim()) {
      nextErrors.companyName = "Brand or company name is required.";
    }

    if (!email.trim()) {
      nextErrors.email = "Work email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = "Enter a valid work email address.";
    }

    if (!password) {
      nextErrors.password = "Password is required.";
    } else if (password.length < 8) {
      nextErrors.password = "Use at least 8 characters.";
    }

    if (!acceptedTerms) {
      nextErrors.terms = "Please accept the terms to create a workspace.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");
    if (!validate()) return;

    setIsLoading(true);
    try {
      const { error } = await authClient.signUp.email({
        name: fullName.trim(),
        email: email.trim(),
        password,
        callbackURL: "/dashboard",
      });

      if (error) {
        setSubmitError(
          error.message ||
            "Could not create workspace right now. Please try again.",
        );
        setIsLoading(false);
        return;
      }

      // Optional: persist companyName & platform to a /api/workspaces endpoint here
      // before routing to /dashboard

      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setSubmitError("Could not create workspace right now. Please try again.");
      setIsLoading(false);
    }
  };

  const handleOAuth = async (provider) => {
    console.log("Starting OAuth:", provider);

    try {
      const result = await authClient.signIn.social({
        provider,
        callbackURL: `${window.location.origin}/dashboard`,
      });

      console.log("OAuth result:", result);
    } catch (error) {
      console.error("OAuth failed:", error);
    }
  };

  const clearFieldError = (field) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  if (isCheckingSession) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface text-text antialiased selection:bg-brand-500/20 selection:text-brand-600 lg:grid lg:grid-cols-12">
      {/* Left Panel: Sign-Up & Workspace Form */}
      <div className="flex min-h-screen flex-col justify-between px-4 py-8 sm:px-8 lg:col-span-6 lg:px-14">
        {/* Top Nav */}
        <div className="mx-auto flex w-full max-w-md items-center justify-between">
          <Link href="/" className="group flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white transition-transform duration-300 group-hover:scale-105">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <span className="text-sm font-bold tracking-tight text-text">
              DispatchGate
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

        {/* Form Container */}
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

          {/* OAuth Providers */}
          <div className="mt-6 grid grid-cols-2 gap-3">
            <button
              type="button"
              disabled={isLoading}
              onClick={() => handleOAuth("github")}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-surface px-3.5 py-2.5 text-xs font-semibold text-text transition hover:bg-surface-muted disabled:opacity-50"
            >
              <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                />
              </svg>
              GitHub
            </button>

            <button
              type="button"
              disabled={isLoading}
              onClick={() => handleOAuth("google")}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-surface px-3.5 py-2.5 text-xs font-semibold text-text transition hover:bg-surface-muted disabled:opacity-50"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
                />
              </svg>
              Google
            </button>
          </div>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-surface px-3 font-mono text-[10.5px] uppercase tracking-wider text-text-muted">
                Or register with work email
              </span>
            </div>
          </div>

          {submitError && (
            <div className="mb-4 flex items-center gap-2 rounded-lg border border-danger/30 bg-risk-high-50 px-3.5 py-2.5 text-xs text-risk-high-700 dark:bg-risk-high-500/15 dark:text-risk-high-100">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{submitError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="fullName"
                  className="block text-xs font-semibold text-text"
                >
                  Full Name
                </label>
                <input
                  id="fullName"
                  type="text"
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    clearFieldError("fullName");
                  }}
                  placeholder="Rohan Kulkarni"
                  className={`mt-1 w-full rounded-lg border bg-surface-muted/70 px-3 py-2 text-xs text-text placeholder:text-text-muted/70 focus:bg-surface focus:outline-none focus:ring-2 sm:text-sm ${
                    errors.fullName
                      ? "border-danger focus:ring-danger/30"
                      : "border-border focus:border-primary focus:ring-focus-ring/40"
                  }`}
                />
                {errors.fullName && (
                  <p className="mt-1 text-[11px] font-medium text-danger">
                    {errors.fullName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="companyName"
                  className="block text-xs font-semibold text-text"
                >
                  Brand / Company
                </label>
                <input
                  id="companyName"
                  type="text"
                  autoComplete="organization"
                  value={companyName}
                  onChange={(e) => {
                    setCompanyName(e.target.value);
                    clearFieldError("companyName");
                  }}
                  placeholder="Solace Goods India"
                  className={`mt-1 w-full rounded-lg border bg-surface-muted/70 px-3 py-2 text-xs text-text placeholder:text-text-muted/70 focus:bg-surface focus:outline-none focus:ring-2 sm:text-sm ${
                    errors.companyName
                      ? "border-danger focus:ring-danger/30"
                      : "border-border focus:border-primary focus:ring-focus-ring/40"
                  }`}
                />
                {errors.companyName && (
                  <p className="mt-1 text-[11px] font-medium text-danger">
                    {errors.companyName}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="email"
                className="block text-xs font-semibold text-text"
              >
                Work Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  clearFieldError("email");
                }}
                placeholder="rohan@solacegoods.in"
                className={`mt-1 w-full rounded-lg border bg-surface-muted/70 px-3 py-2 text-xs text-text placeholder:text-text-muted/70 focus:bg-surface focus:outline-none focus:ring-2 sm:text-sm ${
                  errors.email
                    ? "border-danger focus:ring-danger/30"
                    : "border-border focus:border-primary focus:ring-focus-ring/40"
                }`}
              />
              {errors.email && (
                <p className="mt-1 text-[11px] font-medium text-danger">
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="platform"
                className="block text-xs font-semibold text-text"
              >
                Primary Storefront Stack
              </label>
              <select
                id="platform"
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                className="mt-1 w-full rounded-lg border border-border bg-surface-muted/70 px-3 py-2 text-xs text-text focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-focus-ring/40 sm:text-sm"
              >
                {PLATFORM_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-xs font-semibold text-text"
              >
                Password
              </label>
              <div className="relative mt-1">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    clearFieldError("password");
                  }}
                  placeholder="Min. 8 characters"
                  className={`w-full rounded-lg border bg-surface-muted/70 py-2 pl-3 pr-10 text-xs text-text placeholder:text-text-muted/70 focus:bg-surface focus:outline-none focus:ring-2 sm:text-sm ${
                    errors.password
                      ? "border-danger focus:ring-danger/30"
                      : "border-border focus:border-primary focus:ring-focus-ring/40"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-text-muted hover:text-text"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-[11px] font-medium text-danger">
                  {errors.password}
                </p>
              )}
            </div>

            <div className="pt-0.5">
              <label className="flex cursor-pointer items-start gap-2 text-xs text-text-muted">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => {
                    setAcceptedTerms(e.target.checked);
                    clearFieldError("terms");
                  }}
                  className="mt-0.5 h-3.5 w-3.5 rounded border-border accent-brand-600"
                />
                <span>
                  I agree to the{" "}
                  <Link
                    href="/workflow"
                    className="font-medium text-text underline decoration-border hover:text-primary"
                  >
                    API Terms & Advisory Scope
                  </Link>{" "}
                  and Data Processing Policy.
                </span>
              </label>
              {errors.terms && (
                <p className="mt-1 text-[11px] font-medium text-danger">
                  {errors.terms}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="group mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-focus-ring disabled:opacity-60 sm:text-sm"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating workspace...
                </>
              ) : (
                <>
                  Create Workspace & Get API Key
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </>
              )}
            </button>
          </form>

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

        {/* Footer Security Note */}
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

      {/* Right Panel: What You Get Immediately */}
      <div className="relative hidden overflow-hidden border-l border-border bg-ink-950 text-ink-50 lg:col-span-6 lg:flex lg:flex-col lg:justify-between lg:p-14">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
            backgroundSize: "36px 36px",
          }}
        />
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-brand-500/15 blur-3xl" />

        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-brand-700/70 bg-brand-950/70 px-3 py-1 font-mono text-[11px] font-semibold text-brand-300">
            <Terminal className="h-3.5 w-3.5" />
            Ready in Under 2 Minutes
          </div>
          <h2 className="mt-5 max-w-md text-2xl font-bold tracking-tight text-white">
            Start scoring COD orders and calibrating with your past CSVs.
          </h2>
          <p className="mt-3 max-w-md text-xs leading-relaxed text-ink-400 sm:text-sm">
            Every new workspace starts with baseline Indian D2C risk weights and
            unlocks brand-specific tuning as soon as you upload historical order
            outcomes.
          </p>
        </div>

        {/* Onboarding Checklist Card */}
        <div className="relative z-10 my-8 space-y-3.5 rounded-2xl border border-ink-800 bg-ink-900/90 p-5 shadow-lg">
          <div className="flex items-center gap-3 rounded-xl border border-ink-800 bg-ink-950/80 p-3.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-950 text-brand-300">
              <KeyRound className="h-4 w-4" />
            </div>
            <div>
              <div className="text-xs font-semibold text-white">
                Instant API Key Provisioning
              </div>
              <div className="font-mono text-[11px] text-ink-400">
                POST /v1/risk/evaluate • Bearer auth ready
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-ink-800 bg-ink-950/80 p-3.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-950 text-brand-300">
              <FileSpreadsheet className="h-4 w-4" />
            </div>
            <div>
              <div className="text-xs font-semibold text-white">
                Historical CSV Calibration
              </div>
              <div className="font-mono text-[11px] text-ink-400">
                Upload delivered vs. RTO logs to tune PIN & INR weights
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-ink-800 bg-ink-950/80 p-3.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-950 text-risk-low-500">
              <CheckCircle2 className="h-4 w-4" />
            </div>
            <div>
              <div className="text-xs font-semibold text-white">
                Non-Intrusive Advisory Verdicts
              </div>
              <div className="font-mono text-[11px] text-ink-400">
                Returns is_high_risk, risk_score & reasons—you own shipping
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Note */}
        <div className="relative z-10 flex items-center justify-between border-t border-ink-800 pt-5 font-mono text-[11px] text-ink-400">
          <span>Custom REST API live today</span>
          <span className="text-brand-300">Shopify connector coming soon</span>
        </div>
      </div>
    </div>
  );
}
