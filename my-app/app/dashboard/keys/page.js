import React from "react";
import { headers } from "next/headers";
import ApiKeysManager from "./_components/ApiKeysManager";

export const metadata = {
  title: "API Keys | SafeShip",
  description:
    "Generate, revoke, and manage Bearer dg_live_... API keys for /api/orders.",
};

async function getInitialKeys() {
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

    const res = await fetch(`${proto}://${host}/api/keys`, {
      method: "GET",
      headers: requestHeaders,
      cache: "no-store",
    });

    if (!res.ok) {
      return { keys: [], error: "" };
    }

    const data = await res.json();
    return {
      keys: Array.isArray(data.keys) ? data.keys : [],
      error: "",
    };
  } catch (err) {
    return {
      keys: [],
      error: err?.message || "Could not load API keys",
    };
  }
}

export default async function ApiKeysPage() {
  const { keys, error } = await getInitialKeys();

  return <ApiKeysManager initialKeys={keys} initialError={error} />;
}
