"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/app/_lib/authClient";
import { ArrowRight, AlertTriangle, Loader2 } from "lucide-react";
import OAuthButtons from "@/app/_components/auth/OAuthButtons";
import AuthTextField from "@/app/_components/auth/AuthTextField";

const PLATFORM_OPTIONS = [
  "Custom Storefront (REST API)",
  "Shopify (Early Access)",
  "WooCommerce (Early Access)",
  "Other / Evaluating",
];

export default function SignUpForm() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [platform, setPlatform] = useState(PLATFORM_OPTIONS[0]);
  const [password, setPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(true);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [oauthProvider, setOauthProvider] = useState(null);

  const isBusy = isSubmitting || Boolean(oauthProvider);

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

    setIsSubmitting(true);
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
        setIsSubmitting(false);
        return;
      }

      // Optional: persist companyName & platform to a /api/workspaces endpoint here
      // before routing to /dashboard

      router.push("/dashboard");
      router.refresh();
    } catch {
      setSubmitError("Could not create workspace right now. Please try again.");
      setIsSubmitting(false);
    }
  };

  const handleOAuth = async (provider) => {
    setSubmitError("");
    setOauthProvider(provider);
    try {
      const { error } = await authClient.signIn.social({
        provider,
        callbackURL: `${window.location.origin}/dashboard`,
      });
      if (error) {
        setSubmitError(error.message || `Could not sign in with ${provider}.`);
        setOauthProvider(null);
      }
    } catch {
      setSubmitError(`Could not sign in with ${provider}.`);
      setOauthProvider(null);
    }
  };

  const clearFieldError = (field) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  return (
    <>
      <OAuthButtons
        disabled={isBusy}
        activeProvider={oauthProvider}
        dividerLabel="Or register with work email"
        onSelectProvider={handleOAuth}
      />

      {submitError && (
        <div
          role="alert"
          className="mb-4 flex items-center gap-2 rounded-lg border border-danger/30 bg-risk-high-50 px-3.5 py-2.5 text-xs text-risk-high-700 dark:bg-risk-high-500/15 dark:text-risk-high-100"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{submitError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
        <div className="grid gap-3.5 sm:grid-cols-2">
          <AuthTextField
            id="fullName"
            label="Full Name"
            type="text"
            autoComplete="name"
            placeholder="Rohan Kulkarni"
            value={fullName}
            error={errors.fullName}
            disabled={isBusy}
            onChange={(e) => {
              setFullName(e.target.value);
              clearFieldError("fullName");
            }}
          />

          <AuthTextField
            id="companyName"
            label="Brand / Company"
            type="text"
            autoComplete="organization"
            placeholder="Solace Goods India"
            value={companyName}
            error={errors.companyName}
            disabled={isBusy}
            onChange={(e) => {
              setCompanyName(e.target.value);
              clearFieldError("companyName");
            }}
          />
        </div>

        <AuthTextField
          id="email"
          label="Work Email"
          type="email"
          autoComplete="email"
          placeholder="rohan@solacegoods.in"
          value={email}
          error={errors.email}
          disabled={isBusy}
          onChange={(e) => {
            setEmail(e.target.value);
            clearFieldError("email");
          }}
        />

        <div>
          <label
            htmlFor="platform"
            className="block text-xs font-semibold text-text"
          >
            Primary Storefront Stack
          </label>
          <select
            id="platform"
            disabled={isBusy}
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
            className="mt-1 w-full rounded-lg border border-border bg-surface-muted/70 px-3 py-2 text-xs text-text focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-focus-ring/40 disabled:opacity-60 sm:text-sm"
          >
            {PLATFORM_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <AuthTextField
          id="password"
          label="Password"
          type="password"
          autoComplete="new-password"
          placeholder="Min. 8 characters"
          value={password}
          error={errors.password}
          disabled={isBusy}
          onChange={(e) => {
            setPassword(e.target.value);
            clearFieldError("password");
          }}
        />

        <div className="pt-0.5">
          <label className="flex cursor-pointer items-start gap-2 text-xs text-text-muted">
            <input
              type="checkbox"
              disabled={isBusy}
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
          disabled={isBusy}
          className="group mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-focus-ring disabled:opacity-60 sm:text-sm"
        >
          {isSubmitting ? (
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
    </>
  );
}
