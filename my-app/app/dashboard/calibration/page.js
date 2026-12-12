"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  FileSpreadsheet,
  Upload,
  RefreshCw,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

async function readJsonSafe(response) {
  const rawText = await response.text();
  if (!rawText) return { data: {}, rawText: "" };
  try {
    return { data: JSON.parse(rawText), rawText };
  } catch {
    return { data: { error: rawText.trim() }, rawText };
  }
}

function previewCsvStats(csvText) {
  const lines = String(csvText || "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    return { totalRows: 0, rtoRows: 0, observedRtoRate: 0 };
  }

  const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
  const labelIdx = headers.findIndex((h) =>
    ["is_rto", "rto", "status", "order_status", "outcome"].includes(h),
  );

  const dataRows = lines.slice(1);
  let rtoRows = 0;

  for (const row of dataRows) {
    const cols = row.split(",").map((c) => c.trim().toLowerCase());
    const val = labelIdx >= 0 ? cols[labelIdx] : cols[cols.length - 1];
    if (["1", "true", "rto", "returned", "yes"].includes(val)) {
      rtoRows += 1;
    }
  }

  const totalRows = dataRows.length;
  const observedRtoRate = totalRows > 0 ? rtoRows / totalRows : 0;

  return { totalRows, rtoRows, observedRtoRate };
}

function formatDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function CsvCalibrationPage() {
  const [runs, setRuns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [trainingSummary, setTrainingSummary] = useState(null);

  const [fileName, setFileName] = useState("");
  const [csvText, setCsvText] = useState("");

  const fetchCalibrations = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/calibration", { cache: "no-store" });
      const { data } = await readJsonSafe(res);
      if (!res.ok) {
        throw new Error(data.error || "Failed to load calibration history");
      }
      setRuns(Array.isArray(data.calibrations) ? data.calibrations : []);
    } catch (err) {
      setErrorMsg(err.message || "Could not load calibration runs");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCalibrations();
  }, [fetchCalibrations]);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg("");
    setFileName(file.name || "business_orders.csv");
    const text = await file.text();
    setCsvText(text);
  };

  const handleTrainSubmit = async (e) => {
    e.preventDefault();
    if (!csvText.trim()) {
      setErrorMsg("Select a CSV file or paste CSV rows first.");
      return;
    }

    setSubmitting(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/calibration", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: fileName.trim() || "business_orders.csv",
          csv: csvText,
        }),
      });
      const { data } = await readJsonSafe(res);

      if (!res.ok) {
        throw new Error(data.error || "CSV calibration and training failed");
      }

      if (data.calibration) {
        setRuns((prev) => [data.calibration, ...prev]);
      } else {
        await fetchCalibrations();
      }

      setTrainingSummary(data.training || null);
    } catch (err) {
      setErrorMsg(err.message || "Error calibrating CSV");
    } finally {
      setSubmitting(false);
    }
  };

  const preview = previewCsvStats(csvText);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <h1 className="text-lg font-bold tracking-tight text-text">
            CSV Calibration & Model Training
          </h1>
          <p className="text-xs text-text-muted">
            Upload your complete labelled order history (10 feature columns +{" "}
            <code className="font-mono">is_rto</code>) to train a versioned
            model for your business via{" "}
            <code className="font-mono">/api/calibration</code>.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchCalibrations}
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

      {/* Upload & Train Form */}
      <div className="rounded-2xl border border-border bg-surface p-5">
        <div className="mb-3 flex items-center justify-between border-b border-border pb-3">
          <div className="flex items-center gap-2 text-sm font-bold text-text">
            <FileSpreadsheet className="h-4 w-4 text-primary" />
            <span>Full Retrain From Labelled CSV</span>
          </div>
          <span className="font-mono text-[11px] text-text-muted">
            300–50,000 rows • min 30 per class
          </span>
        </div>

        <form onSubmit={handleTrainSubmit} className="space-y-4">
          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label className="block font-mono text-[11px] text-text-muted">
                CSV File
              </label>
              <label className="mt-1 flex cursor-pointer items-center justify-between gap-2 rounded-lg border border-dashed border-border bg-surface-muted px-3 py-2 text-xs text-text-muted transition hover:border-primary hover:text-text">
                <span className="truncate font-mono">
                  {fileName || "No file selected"}
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 rounded bg-surface px-2 py-0.5 font-semibold text-text">
                  <Upload className="h-3.5 w-3.5" />
                  Choose CSV
                </span>
                <input
                  type="file"
                  accept=".csv,text/csv"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>

            <div>
              <label className="block font-mono text-[11px] text-text-muted">
                Dataset Name
              </label>
              <input
                type="text"
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                placeholder="business_orders.csv"
                className="mt-1 w-full rounded-lg border border-border bg-surface-muted px-3 py-2 font-mono text-xs text-text focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-[11px] text-text-muted">
              CSV Content (optional paste / preview)
            </label>
            <textarea
              rows={5}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              placeholder={
                "payment_method,order_amount_inr,pincode,customer_past_orders,customer_past_rto,address_length,has_house_or_flat_num,is_vague_landmark,city_pincode_mismatch,order_hour,is_rto\nCOD,1499,560001,1,0,72,1,0,0,14,0"
              }
              className="mt-1 w-full rounded-lg border border-border bg-surface-muted p-3 font-mono text-[11px] text-text placeholder:text-text-muted/60 focus:border-primary focus:outline-none"
            />
          </div>

          {/* Client-side preview */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-surface-muted/60 px-4 py-3 text-xs">
            <div className="flex flex-wrap items-center gap-4 font-mono">
              <span>
                Rows: <strong>{preview.totalRows}</strong>
              </span>
              <span>
                RTO rows: <strong>{preview.rtoRows}</strong>
              </span>
              <span>
                Observed RTO:{" "}
                <strong>{(preview.observedRtoRate * 100).toFixed(2)}%</strong>
              </span>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover disabled:opacity-60"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {submitting ? "Training Model..." : "Calibrate & Train"}
            </button>
          </div>
        </form>

        {/* Training Result */}
        {trainingSummary && (
          <div className="mt-4 rounded-xl border border-success/30 bg-risk-low-50/60 p-4 text-xs dark:bg-risk-low-500/10">
            <div className="flex items-center gap-2 font-bold text-text">
              <CheckCircle2 className="h-4 w-4 text-success" />
              <span>Model Trained & Registered</span>
            </div>
            <pre className="mt-2 max-h-60 overflow-auto rounded-lg border border-border bg-surface p-3 font-mono text-[11px] text-text">
              {JSON.stringify(trainingSummary, null, 2)}
            </pre>
          </div>
        )}
      </div>

      {/* Calibration History */}
      <div className="rounded-2xl border border-border bg-surface p-5">
        <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
          <h2 className="text-sm font-bold text-text">Calibration Runs</h2>
          <span className="font-mono text-[11px] text-text-muted">
            {runs.length} runs
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-border font-mono text-[11px] uppercase text-text-muted">
                <th className="py-2.5 pr-3">File</th>
                <th className="py-2.5 px-3">Rows</th>
                <th className="py-2.5 px-3">Observed RTO Rate</th>
                <th className="py-2.5 pl-3">Uploaded</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70 text-xs">
              {loading ? (
                <tr>
                  <td
                    colSpan={4}
                    className="py-8 text-center font-mono text-text-muted"
                  >
                    Loading calibration runs...
                  </td>
                </tr>
              ) : runs.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="py-8 text-center font-mono text-text-muted"
                  >
                    No CSV calibration runs yet.
                  </td>
                </tr>
              ) : (
                runs.map((run) => {
                  const rate = Number(
                    run.observedRtoRate ?? run.observed_rto_rate ?? 0,
                  );
                  const rowCount = Number(run.totalRows ?? run.total_rows ?? 0);
                  const name = run.fileName ?? run.file_name ?? "orders.csv";

                  return (
                    <tr key={run.id} className="hover:bg-surface-muted/50">
                      <td className="py-3 pr-3 font-mono font-semibold text-text">
                        {name}
                      </td>
                      <td className="py-3 px-3 font-mono text-text-muted">
                        {rowCount.toLocaleString("en-IN")}
                      </td>
                      <td className="py-3 px-3 font-mono font-bold text-text">
                        {(rate * 100).toFixed(2)}%
                      </td>
                      <td className="py-3 pl-3 font-mono text-text-muted">
                        {formatDate(run.createdAt)}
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
