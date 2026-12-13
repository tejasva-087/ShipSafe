import React from "react";
import { headers } from "next/headers";
import CalibrationTrainer from "./_components/CalibrationTrainer";

export const metadata = {
  title: "CSV Calibration & Model Training | SafeShip",
  description:
    "Upload historical order CSVs with is_rto labels via /api/calibration to train a workspace risk model.",
};

async function getInitialCalibrations() {
  try {
    const incomingHeaders = await headers();
    const host =
      incomingHeaders.get("x-forwarded-host") ||
      incomingHeaders.get("host") ||
      "localhost:3000";
    const proto =
      incomingHeaders.get("x-forwarded-proto") ||
      (host.includes("localhost") || host.startsWith("127.0.0.1")
        ? "http"
        : "https");

    const requestHeaders = {};
    const cookieHeader = incomingHeaders.get("cookie");
    const authHeader = incomingHeaders.get("authorization");

    if (cookieHeader) requestHeaders.cookie = cookieHeader;
    if (authHeader) requestHeaders.authorization = authHeader;

    const res = await fetch(`${proto}://${host}/api/calibration`, {
      method: "GET",
      headers: requestHeaders,
      cache: "no-store",
    });

    if (!res.ok) {
      return { runs: [], error: "" };
    }

    const data = await res.json();
    return {
      runs: Array.isArray(data.calibrations) ? data.calibrations : [],
      error: "",
    };
  } catch (err) {
    return {
      runs: [],
      error: err?.message || "Could not load calibration runs",
    };
  }
}

export default async function CsvCalibrationDashboardPage() {
  const { runs, error } = await getInitialCalibrations();

  return <CalibrationTrainer initialRuns={runs} initialError={error} />;
}
