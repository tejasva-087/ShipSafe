"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/app/_lib/authClient";
import { ArrowRight, AlertTriangle, Loader2 } from "lucide-react";
import OAuthButtons from "@/app/_components/auth/OAuthButtons";
import AuthTextField from "@/app/_components/auth/AuthTextField";

export default function SignInForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberDevice, setRememberDevice] = useState(true);
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [oauthProvider, setOauthProvider] = useState(null);

  const isBusy = isSubmitting || Boolean(oauthProvider);

  const validate = () => {
    const nextErrors = {};
    if (!email.trim()) {
      nextErrors.email = "Work email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (!password) {
      nextErrors.password = "Password is required.";
    } else if (password.length < 8) {
      nextErrors.password = "Password must be at least 8 characters.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAuthError("");
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const { error } = await authClient.signIn.email({
        email: email.trim(),
        password,
        rememberMe: rememberDevice,
        callbackURL: "/dashboard",
      });
      if (error) {
        setAuthError(error.message || "Unable to sign in.");
        setIsSubmitting(false);
        return;
      }
      router.replace("/dashboard");
      router.refresh();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Unable to sign in.");
      setIsSubmitting(false);
    }
  };

  const handleOAuth = async (provider) => {
    setAuthError("");
    setOauthProvider(provider);
    try {
      const { error } = await authClient.signIn.social({
        provider,
        callbackURL: `${window.location.origin}/dashboard`,
        errorCallbackURL: `${window.location.origin}/signin?error=oauth_failed`,
      });
      if (error) {
        setAuthError(error.message || `Unable to continue with ${provider}.`);
        setOauthProvider(null);
      }
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : `Unable to continue with ${provider}.`,
      );
      setOauthProvider(null);
    }
  };

  return (
    <>
      <OAuthButtons
        disabled={isBusy}
        activeProvider={oauthProvider}
        onSelectProvider={handleOAuth}
      />

      {authError && (
        <div
          role="alert"
          className="mb-4 flex items-center gap-2 rounded-lg border border-danger/30 bg-risk-high-50 px-3.5 py-2.5 text-xs text-risk-high-700 dark:bg-risk-high-500/15 dark:text-risk-high-100"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{authError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <AuthTextField
          id="email"
          label="Work Email"
          type="email"
          autoComplete="email"
          placeholder="ops@yourbrand.in"
          value={email}
          error={errors.email}
          disabled={isBusy}
          onChange={(e) => {
            setEmail(e.target.value);
            if (errors.email) setErrors((prev) => ({ ...prev, email: "" }));
          }}
        />

        <AuthTextField
          id="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          value={password}
          error={errors.password}
          disabled={isBusy}
          forgotPasswordHref="/forgot-password"
          onChange={(e) => {
            setPassword(e.target.value);
            if (errors.password)
              setErrors((prev) => ({ ...prev, password: "" }));
          }}
        />

        <label className="flex cursor-pointer items-center gap-2 text-xs text-text-muted">
          <input
            type="checkbox"
            disabled={isBusy}
            checked={rememberDevice}
            onChange={(e) => setRememberDevice(e.target.checked)}
            className="h-3.5 w-3.5 rounded border-border accent-brand-600"
          />
          Keep session active for 30 days
        </label>

        <button
          type="submit"
          disabled={isBusy}
          className="group mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-focus-ring disabled:opacity-60 sm:text-sm"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Signing in...
            </>
          ) : (
            <>
              Sign In to Console
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </>
          )}
        </button>
      </form>
    </>
  );
}
