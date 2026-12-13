"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";

export default function AuthTextField({
  id,
  label,
  type = "text",
  autoComplete,
  placeholder,
  value,
  error,
  disabled = false,
  forgotPasswordHref,
  onChange,
}) {
  const [showSecret, setShowSecret] = useState(false);
  const isPassword = type === "password";
  const resolvedType = isPassword ? (showSecret ? "text" : "password") : type;

  return (
    <div>
      <div className="flex items-center justify-between">
        <label htmlFor={id} className="block text-xs font-semibold text-text">
          {label}
        </label>
        {forgotPasswordHref && (
          <Link
            href={forgotPasswordHref}
            className="text-[11px] font-medium text-primary hover:text-primary-hover"
          >
            Forgot password?
          </Link>
        )}
      </div>

      <div className={isPassword ? "relative mt-1" : "mt-1"}>
        <input
          id={id}
          type={resolvedType}
          autoComplete={autoComplete}
          disabled={disabled}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`w-full rounded-lg border bg-surface-muted/70 px-3 py-2 text-xs text-text placeholder:text-text-muted/70 focus:bg-surface focus:outline-none focus:ring-2 disabled:opacity-60 sm:text-sm ${
            isPassword ? "pr-10" : ""
          } ${
            error
              ? "border-danger focus:ring-danger/30"
              : "border-border focus:border-primary focus:ring-focus-ring/40"
          }`}
        />

        {isPassword && (
          <button
            type="button"
            disabled={disabled}
            onClick={() => setShowSecret((prev) => !prev)}
            aria-label={showSecret ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-0 flex items-center px-3 text-text-muted hover:text-text disabled:opacity-50"
          >
            {showSecret ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        )}
      </div>

      {error && (
        <p className="mt-1 text-[11px] font-medium text-danger">{error}</p>
      )}
    </div>
  );
}
