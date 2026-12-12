"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  KeyRound,
  Plus,
  Copy,
  Check,
  Trash2,
  RefreshCw,
  ShieldAlert,
} from "lucide-react";

function formatDate(value) {
  if (!value) return "Never";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "Recently";
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function ApiKeysPage() {
  const [keys, setKeys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [label, setLabel] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [newlyCreated, setNewlyCreated] = useState(null); // { id, secret }
  const [copiedId, setCopiedId] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const fetchKeys = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/keys", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to load API keys");
      }
      setKeys(Array.isArray(data.keys) ? data.keys : []);
    } catch (err) {
      setErrorMsg(err.message || "Could not load API keys");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchKeys();
  }, [fetchKeys]);

  const handleGenerateKey = async (e) => {
    e.preventDefault();
    const cleanLabel = label.trim() || `Storefront Key #${keys.length + 1}`;
    setCreating(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label: cleanLabel }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to generate API key");
      }

      if (data.key) {
        setKeys((prev) => [data.key, ...prev]);
      }
      if (data.secret) {
        setNewlyCreated({
          id: data.key?.id || `new_${Date.now()}`,
          secret: data.secret,
        });
      }
      setLabel("");
    } catch (err) {
      setErrorMsg(err.message || "Error creating API key");
    } finally {
      setCreating(false);
    }
  };

  const handleCopy = async (id, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setErrorMsg("Clipboard access blocked—copy the key manually.");
    }
  };

  const handleToggleActive = async (item) => {
    setBusyId(item.id);
    setErrorMsg("");
    try {
      const res = await fetch(`/api/keys/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !item.isActive }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to update key");
      }
      setKeys((prev) =>
        prev.map((k) =>
          k.id === item.id ? data.key || { ...k, isActive: !k.isActive } : k,
        ),
      );
    } catch (err) {
      setErrorMsg(err.message || "Error updating key");
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteKey = async (id) => {
    setBusyId(id);
    setErrorMsg("");
    try {
      const res = await fetch(`/api/keys/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to delete key");
      }
      setKeys((prev) => prev.filter((k) => k.id !== id));
      if (newlyCreated?.id === id) {
        setNewlyCreated(null);
      }
    } catch (err) {
      setErrorMsg(err.message || "Error deleting key");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <h1 className="text-lg font-bold tracking-tight text-text">
            API Keys
          </h1>
          <p className="text-xs text-text-muted">
            Authenticate external checkout or backend calls using{" "}
            <code className="font-mono">Authorization: Bearer dg_live_...</code>{" "}
            on <code className="font-mono">/api/orders</code>.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchKeys}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-text-muted transition hover:bg-surface-muted hover:text-text"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
          />
          Refresh
        </button>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-danger/40 bg-risk-high-50 px-4 py-3 text-xs font-medium text-risk-high-700 dark:bg-risk-high-500/15 dark:text-risk-high-100">
          {errorMsg}
        </div>
      )}

      {/* Create Key Form */}
      <div className="rounded-2xl border border-border bg-surface p-5">
        <div className="mb-3 flex items-center gap-2 text-sm font-bold text-text">
          <KeyRound className="h-4 w-4 text-primary" />
          <span>Generate New API Key</span>
        </div>

        <form
          onSubmit={handleGenerateKey}
          className="flex flex-col gap-3 sm:flex-row"
        >
          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Key label (e.g. Shopify COD Webhook, Staging)"
            className="flex-1 rounded-lg border border-border bg-surface-muted px-3 py-2 text-xs text-text placeholder:text-text-muted/70 focus:border-primary focus:outline-none"
          />
          <button
            type="submit"
            disabled={creating}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover disabled:opacity-60"
          >
            <Plus className="h-3.5 w-3.5" />
            {creating ? "Generating..." : "Generate Key"}
          </button>
        </form>

        {/* One-time Secret Reveal Box */}
        {newlyCreated?.secret && (
          <div className="mt-4 rounded-xl border border-brand-300 bg-brand-50/70 p-4 dark:border-brand-700 dark:bg-brand-950/45">
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-text">
                  Copy your secret key now — it will not be shown again
                </div>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-surface px-3 py-2">
                  <code className="break-all font-mono text-xs text-text">
                    {newlyCreated.secret}
                  </code>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(newlyCreated.id, newlyCreated.secret)
                    }
                    className="inline-flex shrink-0 items-center gap-1 rounded-md border border-border bg-surface-muted px-2.5 py-1 text-xs font-semibold text-text hover:bg-surface"
                  >
                    {copiedId === newlyCreated.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-success" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Existing Keys List */}
      <div className="rounded-2xl border border-border bg-surface p-5">
        <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
          <h2 className="text-sm font-bold text-text">Your API Keys</h2>
          <span className="font-mono text-[11px] text-text-muted">
            {keys.length} total
          </span>
        </div>

        {loading ? (
          <div className="py-8 text-center font-mono text-xs text-text-muted">
            Loading keys...
          </div>
        ) : keys.length === 0 ? (
          <div className="py-8 text-center font-mono text-xs text-text-muted">
            No API keys created yet.
          </div>
        ) : (
          <div className="divide-y divide-border rounded-xl border border-border">
            {keys.map((item) => {
              const isBusy = busyId === item.id;
              return (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-4 p-4"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-text">
                        {item.label}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                          item.isActive
                            ? "bg-risk-low-50 text-risk-low-700 dark:bg-risk-low-500/15 dark:text-risk-low-100"
                            : "bg-surface-muted text-text-muted"
                        }`}
                      >
                        {item.isActive ? "Active" : "Revoked"}
                      </span>
                    </div>

                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-text-muted">
                      <span>{item.keyPrefix}••••••••••••</span>
                      <span>•</span>
                      <span>Created {formatDate(item.createdAt)}</span>
                      <span>•</span>
                      <span>Last used: {formatDate(item.lastUsedAt)}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopy(item.id, item.keyPrefix)}
                      className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium text-text-muted transition hover:bg-surface-muted hover:text-text"
                    >
                      {copiedId === item.id ? (
                        <Check className="h-3.5 w-3.5 text-success" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      Prefix
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleToggleActive(item)}
                      className="rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium text-text-muted transition hover:bg-surface-muted hover:text-text disabled:opacity-50"
                    >
                      {item.isActive ? "Revoke" : "Enable"}
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleDeleteKey(item.id)}
                      aria-label={`Delete ${item.label}`}
                      className="inline-flex items-center rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium text-text-muted transition hover:border-danger/40 hover:text-danger disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
