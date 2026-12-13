"use client";

import React, { useRef, useState } from "react";
import {
  FileSpreadsheet,
  Upload,
  RefreshCw,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

const REQUIRED_CALIBRATION_COLUMNS = [
  "payment_method",
  "order_amount_inr",
  "pincode",
  "customer_past_orders",
  "customer_past_rto",
  "address_length",
  "has_house_or_flat_num",
  "is_vague_landmark",
  "city_pincode_mismatch",
  "order_hour",
  "is_rto",
];

function parseCsvRow(line) {
  const values = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === "," && !inQuotes) {
      values.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  values.push(current.trim());
  return values;
}

function buildCleanCalibrationCsv(rawCsv) {
  const lines = String(rawCsv || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length < 2) return rawCsv;

  const headers = parseCsvRow(lines[0]).map((h) => h.toLowerCase());
  const colIndex = Object.fromEntries(
    REQUIRED_CALIBRATION_COLUMNS.map((col) => [col, headers.indexOf(col)]),
  );

  if (
    colIndex.payment_method === -1 ||
    colIndex.order_amount_inr === -1 ||
    colIndex.pincode === -1 ||
    colIndex.is_rto === -1
  ) {
    return rawCsv;
  }

  const output = [REQUIRED_CALIBRATION_COLUMNS.join(",")];

  for (let i = 1; i < lines.length; i += 1) {
    const cells = parseCsvRow(lines[i]);
    if (cells.length < 2) continue;

    const row = REQUIRED_CALIBRATION_COLUMNS.map((col) => {
      const idx = colIndex[col];
      const rawVal = idx >= 0 ? (cells[idx] ?? "") : "";

      if (col === "payment_method") {
        return String(rawVal).toUpperCase();
      }
      if (col === "pincode") {
        return String(rawVal).replace(/\.0$/, "").trim();
      }
      if (col === "is_rto") {
        const lower = String(rawVal).toLowerCase();
        return ["1", "true", "rto", "returned", "yes"].includes(lower)
          ? "1"
          : "0";
      }
      return rawVal;
    });

    output.push(row.join(","));
  }

  return output.join("\n");
}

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

  const headers = parseCsvRow(lines[0]).map((h) => h.toLowerCase());
  const labelIdx = headers.findIndex((h) =>
    ["is_rto", "rto", "status", "order_status", "outcome"].includes(h),
  );

  const dataRows = lines.slice(1);
  let rtoRows = 0;

  for (const row of dataRows) {
    const cols = parseCsvRow(row).map((c) => c.toLowerCase());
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

export default function CalibrationTrainer({
  initialRuns = [],
  initialError = "",
}) {
  const [runs, setRuns] = useState(
    Array.isArray(initialRuns) ? initialRuns : [],
  );
  const [refreshing, setRefreshing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState(initialError || "");
  const [trainingSummary, setTrainingSummary] = useState(null);

  const [fileName, setFileName] = useState("");
  const [csvText, setCsvText] = useState("");
  const fileInputRef = useRef(null);

  const resetFormState = ({ keepFileName = "" } = {}) => {
    setErrorMsg("");
    setTrainingSummary(null);
    setFileName(keepFileName);
    setCsvText("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const fetchCalibrations = async () => {
    setRefreshing(true);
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
      setRefreshing(false);
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      resetFormState();
      return;
    }

    // Replace previous form data immediately when a new file is selected
    setErrorMsg("");
    setTrainingSummary(null);
    setFileName(file.name || "business_orders.csv");
    const text = await file.text();
    setCsvText(text);
  };

  const handleCsvTextChange = (e) => {
    const nextText = e.target.value;
    setErrorMsg("");
    setTrainingSummary(null);
    if (!nextText.trim() && fileInputRef.current) {
      fileInputRef.current.value = "";
      setFileName("");
    }
    setCsvText(nextText);
  };

  const handleDatasetNameChange = (e) => {
    setErrorMsg("");
    setTrainingSummary(null);
    setFileName(e.target.value);
  };

  const handleTrainSubmit = async (e) => {
    e.preventDefault();
    if (!csvText.trim()) {
      setErrorMsg("Select a CSV file or paste CSV rows first.");
      return;
    }

    setSubmitting(true);
    setErrorMsg("");
    setTrainingSummary(null);

    const cleanCsv = buildCleanCalibrationCsv(csvText);

    try {
      const res = await fetch("/api/calibration", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: fileName.trim() || "business_orders.csv",
          csv: cleanCsv,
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

      // Clear form data after successful submission
      setFileName("");
      setCsvText("");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (err) {
      setErrorMsg(err.message || "Error calibrating CSV");
    } finally {
      setSubmitting(false);
    }
  };

  const preview = previewCsvStats(csvText);

  return (
    <div className="space-y-6">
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
          disabled={refreshing}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-text-muted transition hover:bg-surface-muted hover:text-text disabled:opacity-60"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
          />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-danger/40 bg-risk-high-50 px-4 py-3 text-xs font-medium text-risk-high-700 dark:bg-risk-high-500/15 dark:text-risk-high-100">
          {errorMsg}
        </div>
      )}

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
              <label
                htmlFor="calibration-csv-file"
                className="block font-mono text-[11px] text-text-muted"
              >
                CSV File
              </label>
              <label
                htmlFor="calibration-csv-file"
                className="mt-1 flex cursor-pointer items-center justify-between gap-2 rounded-lg border border-dashed border-border bg-surface-muted px-3 py-2 text-xs text-text-muted transition hover:border-primary hover:text-text"
              >
                <span className="truncate font-mono">
                  {fileName || "No file selected"}
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 rounded bg-surface px-2 py-0.5 font-semibold text-text">
                  <Upload className="h-3.5 w-3.5" />
                  Choose CSV
                </span>
                <input
                  ref={fileInputRef}
                  id="calibration-csv-file"
                  type="file"
                  accept=".csv,text/csv"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>

            <div>
              <label
                htmlFor="calibration-dataset-name"
                className="block font-mono text-[11px] text-text-muted"
              >
                Dataset Name
              </label>
              <input
                id="calibration-dataset-name"
                type="text"
                value={fileName}
                onChange={handleDatasetNameChange}
                placeholder="business_orders.csv"
                className="mt-1 w-full rounded-lg border border-border bg-surface-muted px-3 py-2 font-mono text-xs text-text focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="calibration-csv-content"
                className="block font-mono text-[11px] text-text-muted"
              >
                CSV Content (optional paste / preview)
              </label>
              {(fileName || csvText || trainingSummary || errorMsg) && (
                <button
                  type="button"
                  onClick={() => resetFormState()}
                  className="font-mono text-[11px] text-text-muted underline-offset-2 hover:text-text hover:underline"
                >
                  Clear form
                </button>
              )}
            </div>
            <textarea
              id="calibration-csv-content"
              rows={5}
              value={csvText}
              onChange={handleCsvTextChange}
              placeholder={
                "payment_method,order_amount_inr,pincode,customer_past_orders,customer_past_rto,address_length,has_house_or_flat_num,is_vague_landmark,city_pincode_mismatch,order_hour,is_rto\nCOD,1499,560001,1,0,72,1,0,0,14,0"
              }
              className="mt-1 w-full rounded-lg border border-border bg-surface-muted p-3 font-mono text-[11px] text-text placeholder:text-text-muted/60 focus:border-primary focus:outline-none"
            />
          </div>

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
              {runs.length === 0 ? (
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
