"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  PlusCircle,
  RefreshCw,
  Search,
} from "lucide-react";

const EMPTY_FORM = {
  external_order_id: "",
  payment_method: "",
  order_amount_inr: "",
  pincode: "",
  customer_past_orders: "",
  customer_past_rto: "",
  address_length: "",
  has_house_or_flat_num: "",
  is_vague_landmark: "",
  city_pincode_mismatch: "",
  order_hour: "",
};

function formatScorePercent(score) {
  const num = Number(score) || 0;
  const pct = num <= 1 ? Math.round(num * 100) : Math.round(num);
  return Math.min(100, Math.max(0, pct));
}

export default function OrdersWorkspace({ initialOrders = [] }) {
  const [ordersList, setOrdersList] = useState(
    Array.isArray(initialOrders) ? initialOrders : [],
  );
  const [refreshing, setRefreshing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [latestVerdict, setLatestVerdict] = useState(null);

  const [filterStatus, setFilterStatus] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);

  const loadOrders = async () => {
    setRefreshing(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/orders", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to load orders");
      }
      setOrdersList(Array.isArray(data.orders) ? data.orders : []);
    } catch (err) {
      setErrorMsg(err.message || "Could not fetch orders");
    } finally {
      setRefreshing(false);
    }
  };

  const handleFieldChange = (field, value, type = "text") => {
    setForm((prev) => ({
      ...prev,
      [field]: type === "number" ? (value === "" ? "" : Number(value)) : value,
    }));
  };

  const handleCreateOrder = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg("");

    const payload = {
      external_order_id: form.external_order_id?.trim() || undefined,
      payment_method: form.payment_method,
      order_amount_inr: Number(form.order_amount_inr),
      pincode: String(form.pincode || "").trim(),
      customer_past_orders: Number(form.customer_past_orders),
      customer_past_rto: Number(form.customer_past_rto),
      address_length: Number(form.address_length),
      has_house_or_flat_num: Number(form.has_house_or_flat_num),
      is_vague_landmark: Number(form.is_vague_landmark),
      city_pincode_mismatch: Number(form.city_pincode_mismatch),
      order_hour: Number(form.order_hour),
    };

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to evaluate and save order");
      }

      if (data.order) {
        setOrdersList((prev) => [data.order, ...prev]);
      } else {
        await loadOrders();
      }

      setLatestVerdict(data.verdict || null);
      setForm(EMPTY_FORM);
    } catch (err) {
      setErrorMsg(err.message || "Error creating order");
    } finally {
      setSubmitting(false);
    }
  };

  const filteredOrders = ordersList.filter((item) => {
    const highRisk = Boolean(item.isHighRisk ?? item.is_high_risk);
    if (filterStatus === "high" && !highRisk) return false;
    if (filterStatus === "low" && highRisk) return false;

    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;

    const orderRef = String(
      item.externalOrderId || item.external_order_id || item.id || "",
    ).toLowerCase();
    const payment = String(
      item.paymentMethod || item.payment_method || "",
    ).toLowerCase();
    const pin = String(item.pincode || "").toLowerCase();
    const level = String(item.riskLevel || item.risk_level || "").toLowerCase();

    return (
      orderRef.includes(q) ||
      payment.includes(q) ||
      pin.includes(q) ||
      level.includes(q)
    );
  });

  const highRiskTotal = ordersList.filter((o) =>
    Boolean(o.isHighRisk ?? o.is_high_risk),
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <h1 className="text-lg font-bold tracking-tight text-text">
            Orders & RTO Risk Verdicts
          </h1>
          <p className="text-xs text-text-muted">
            Create an order with the 10-feature payload (using{" "}
            <code className="font-mono">pincode</code>), score via{" "}
            <code className="font-mono">POST /api/orders</code>, and review
            saved advisory verdicts.
          </p>
        </div>

        <button
          type="button"
          onClick={loadOrders}
          disabled={refreshing}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-text-muted transition hover:bg-surface-muted hover:text-text disabled:opacity-60"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
          />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-surface p-4">
          <div className="font-mono text-[11px] uppercase text-text-muted">
            Total Stored Orders
          </div>
          <div className="mt-1 font-mono text-2xl font-bold text-text">
            {ordersList.length}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-surface p-4">
          <div className="font-mono text-[11px] uppercase text-text-muted">
            Flagged At Risk
          </div>
          <div className="mt-1 font-mono text-2xl font-bold text-danger">
            {highRiskTotal}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-surface p-4">
          <div className="font-mono text-[11px] uppercase text-text-muted">
            Standard / Low Risk
          </div>
          <div className="mt-1 font-mono text-2xl font-bold text-success">
            {Math.max(0, ordersList.length - highRiskTotal)}
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-danger/40 bg-risk-high-50 px-4 py-3 text-xs font-medium text-risk-high-700 dark:bg-risk-high-500/15 dark:text-risk-high-100">
          {errorMsg}
        </div>
      )}

      <div className="rounded-2xl border border-border bg-surface p-5">
        <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
          <h2 className="text-sm font-bold text-text">
            Create & Score New Order
          </h2>
          <span className="font-mono text-[11px] text-text-muted">
            Model Input Schema (10 features)
          </span>
        </div>

        <form onSubmit={handleCreateOrder} className="space-y-4">
          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label
                htmlFor="external_order_id"
                className="block font-mono text-[11px] text-text-muted"
              >
                external_order_id
              </label>
              <input
                id="external_order_id"
                type="text"
                value={form.external_order_id}
                onChange={(e) =>
                  handleFieldChange("external_order_id", e.target.value)
                }
                placeholder="eg: ORD-91001"
                className="mt-1 w-full rounded-lg border border-border bg-surface-muted px-3 py-2 font-mono text-xs text-text focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="payment_method"
                className="block font-mono text-[11px] text-text-muted"
              >
                payment_method
              </label>
              <select
                id="payment_method"
                required
                value={form.payment_method}
                onChange={(e) =>
                  handleFieldChange("payment_method", e.target.value)
                }
                className="mt-1 w-full rounded-lg border border-border bg-surface-muted px-3 py-2 font-mono text-xs text-text focus:border-primary focus:outline-none"
              >
                <option value="">Select method</option>
                <option value="COD">COD</option>
                <option value="PREPAID">PREPAID</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="order_amount_inr"
                className="block font-mono text-[11px] text-text-muted"
              >
                order_amount_inr
              </label>
              <input
                id="order_amount_inr"
                type="number"
                step="any"
                min="1"
                required
                value={form.order_amount_inr}
                onChange={(e) =>
                  handleFieldChange(
                    "order_amount_inr",
                    e.target.value,
                    "number",
                  )
                }
                placeholder="eg: 1499"
                className="mt-1 w-full rounded-lg border border-border bg-surface-muted px-3 py-2 font-mono text-xs text-text focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="pincode"
                className="block font-mono text-[11px] text-text-muted"
              >
                pincode
              </label>
              <input
                id="pincode"
                type="text"
                minLength={3}
                maxLength={12}
                required
                value={form.pincode}
                onChange={(e) => handleFieldChange("pincode", e.target.value)}
                placeholder="eg: 560001"
                className="mt-1 w-full rounded-lg border border-border bg-surface-muted px-3 py-2 font-mono text-xs text-text focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="customer_past_orders"
                className="block font-mono text-[11px] text-text-muted"
              >
                customer_past_orders
              </label>
              <input
                id="customer_past_orders"
                type="number"
                min="0"
                required
                value={form.customer_past_orders}
                onChange={(e) =>
                  handleFieldChange(
                    "customer_past_orders",
                    e.target.value,
                    "number",
                  )
                }
                placeholder="eg: 3"
                className="mt-1 w-full rounded-lg border border-border bg-surface-muted px-3 py-2 font-mono text-xs text-text focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="customer_past_rto"
                className="block font-mono text-[11px] text-text-muted"
              >
                customer_past_rto
              </label>
              <input
                id="customer_past_rto"
                type="number"
                min="0"
                required
                value={form.customer_past_rto}
                onChange={(e) =>
                  handleFieldChange(
                    "customer_past_rto",
                    e.target.value,
                    "number",
                  )
                }
                placeholder="eg: 1"
                className="mt-1 w-full rounded-lg border border-border bg-surface-muted px-3 py-2 font-mono text-xs text-text focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="address_length"
                className="block font-mono text-[11px] text-text-muted"
              >
                address_length
              </label>
              <input
                id="address_length"
                type="number"
                min="1"
                required
                value={form.address_length}
                onChange={(e) =>
                  handleFieldChange("address_length", e.target.value, "number")
                }
                placeholder="eg: 72"
                className="mt-1 w-full rounded-lg border border-border bg-surface-muted px-3 py-2 font-mono text-xs text-text focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="order_hour"
                className="block font-mono text-[11px] text-text-muted"
              >
                order_hour (0-23)
              </label>
              <input
                id="order_hour"
                type="number"
                min="0"
                max="23"
                required
                value={form.order_hour}
                onChange={(e) =>
                  handleFieldChange("order_hour", e.target.value, "number")
                }
                placeholder="eg: 14"
                className="mt-1 w-full rounded-lg border border-border bg-surface-muted px-3 py-2 font-mono text-xs text-text focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="has_house_or_flat_num"
                className="block font-mono text-[11px] text-text-muted"
              >
                has_house_or_flat_num (0/1)
              </label>
              <select
                id="has_house_or_flat_num"
                required
                value={form.has_house_or_flat_num}
                onChange={(e) =>
                  handleFieldChange(
                    "has_house_or_flat_num",
                    e.target.value,
                    "number",
                  )
                }
                className="mt-1 w-full rounded-lg border border-border bg-surface-muted px-3 py-2 font-mono text-xs text-text focus:border-primary focus:outline-none"
              >
                <option value="">Select (0/1)</option>
                <option value={1}>1 (Yes)</option>
                <option value={0}>0 (No)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="is_vague_landmark"
                className="block font-mono text-[11px] text-text-muted"
              >
                is_vague_landmark (0/1)
              </label>
              <select
                id="is_vague_landmark"
                required
                value={form.is_vague_landmark}
                onChange={(e) =>
                  handleFieldChange(
                    "is_vague_landmark",
                    e.target.value,
                    "number",
                  )
                }
                className="mt-1 w-full rounded-lg border border-border bg-surface-muted px-3 py-2 font-mono text-xs text-text focus:border-primary focus:outline-none"
              >
                <option value="">Select (0/1)</option>
                <option value={0}>0 (No)</option>
                <option value={1}>1 (Yes)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="city_pincode_mismatch"
                className="block font-mono text-[11px] text-text-muted"
              >
                city_pincode_mismatch (0/1)
              </label>
              <select
                id="city_pincode_mismatch"
                required
                value={form.city_pincode_mismatch}
                onChange={(e) =>
                  handleFieldChange(
                    "city_pincode_mismatch",
                    e.target.value,
                    "number",
                  )
                }
                className="mt-1 w-full rounded-lg border border-border bg-surface-muted px-3 py-2 font-mono text-xs text-text focus:border-primary focus:outline-none"
              >
                <option value="">Select (0/1)</option>
                <option value={0}>0 (No)</option>
                <option value={1}>1 (Yes)</option>
              </select>
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover disabled:opacity-60"
              >
                <PlusCircle className="h-3.5 w-3.5" />
                {submitting ? "Scoring..." : "Create & Predict"}
              </button>
            </div>
          </div>
        </form>

        {latestVerdict && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface-muted/60 px-4 py-3 text-xs">
            <div className="flex items-center gap-2">
              {latestVerdict.is_high_risk ? (
                <AlertTriangle className="h-4 w-4 text-danger" />
              ) : (
                <CheckCircle2 className="h-4 w-4 text-success" />
              )}
              <span className="font-semibold text-text">
                Latest Verdict:{" "}
                {latestVerdict.is_high_risk ? "AT RISK" : "NOT AT RISK"}
              </span>
              <span className="font-mono text-text-muted">
                (score: {latestVerdict.risk_score}, level:{" "}
                {latestVerdict.risk_level})
              </span>
            </div>
            <div className="flex flex-wrap gap-1">
              {(latestVerdict.reasons || []).map((r) => (
                <span
                  key={r}
                  className="rounded bg-surface px-2 py-0.5 font-mono text-[10.5px] text-text-muted"
                >
                  {r}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-border bg-surface p-5">
        <div className="flex flex-col justify-between gap-3 border-b border-border pb-4 sm:flex-row sm:items-center">
          <h2 className="text-sm font-bold text-text">All Orders</h2>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search order, pincode..."
                className="w-44 rounded-lg border border-border bg-surface-muted py-1.5 pl-8 pr-3 font-mono text-xs text-text focus:border-primary focus:outline-none sm:w-52"
              />
            </div>

            <div className="inline-flex rounded-lg border border-border bg-surface-muted p-0.5 text-xs">
              {[
                { id: "all", label: "All" },
                { id: "high", label: "At Risk" },
                { id: "low", label: "Low Risk" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterStatus(tab.id)}
                  className={`rounded-md px-2.5 py-1 font-medium transition ${
                    filterStatus === tab.id
                      ? "bg-surface text-text shadow-2xs"
                      : "text-text-muted hover:text-text"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-border font-mono text-[11px] uppercase text-text-muted">
                <th className="py-2.5 pr-3">Order</th>
                <th className="py-2.5 px-3">Payment</th>
                <th className="py-2.5 px-3">Amount</th>
                <th className="py-2.5 px-3">Pincode</th>
                <th className="py-2.5 px-3">Score</th>
                <th className="py-2.5 px-3">At Risk?</th>
                <th className="py-2.5 pl-3">Reasons</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70 text-xs">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-8 text-center font-mono text-text-muted"
                  >
                    No orders found. Create one above to test prediction and
                    storage.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((ord) => {
                  const highRisk = Boolean(ord.isHighRisk ?? ord.is_high_risk);
                  const payment = ord.paymentMethod ?? ord.payment_method;
                  const amount = Number(
                    ord.orderAmountInr ?? ord.order_amount_inr ?? 0,
                  );
                  const pincode = ord.pincode || "—";
                  const rawScore = Number(ord.riskScore ?? ord.risk_score ?? 0);
                  const pct = formatScorePercent(rawScore);
                  const reasons = Array.isArray(ord.reasons) ? ord.reasons : [];
                  const orderLabel =
                    ord.externalOrderId || ord.external_order_id || ord.id;

                  return (
                    <tr key={ord.id} className="hover:bg-surface-muted/50">
                      <td className="py-3 pr-3 font-mono font-semibold text-text">
                        {orderLabel}
                      </td>
                      <td className="py-3 px-3 font-mono text-text-muted">
                        {payment}
                      </td>
                      <td className="py-3 px-3 font-mono font-medium text-text">
                        ₹{amount.toLocaleString("en-IN")}
                      </td>
                      <td className="py-3 px-3 font-mono text-text-muted">
                        {pincode}
                      </td>
                      <td className="py-3 px-3 font-mono font-bold text-text">
                        {rawScore} ({pct}%)
                      </td>
                      <td className="py-3 px-3">
                        {highRisk ? (
                          <span className="inline-flex items-center gap-1 rounded-md border border-danger/30 bg-risk-high-50 px-2 py-0.5 font-mono text-[10.5px] font-semibold text-risk-high-700 dark:bg-risk-high-500/15 dark:text-risk-high-100">
                            <AlertTriangle className="h-3 w-3" />
                            AT RISK
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-md border border-success/30 bg-risk-low-50 px-2 py-0.5 font-mono text-[10.5px] font-semibold text-risk-low-700 dark:bg-risk-low-500/15 dark:text-risk-low-100">
                            <CheckCircle2 className="h-3 w-3" />
                            NOT AT RISK
                          </span>
                        )}
                      </td>
                      <td className="py-3 pl-3">
                        <div className="flex flex-wrap gap-1">
                          {reasons.map((r) => (
                            <span
                              key={r}
                              className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-[10px] text-text-muted"
                            >
                              {r}
                            </span>
                          ))}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
