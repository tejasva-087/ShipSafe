import React from "react";
import { headers } from "next/headers";
import OrdersWorkspace from "./_components/OrdersWorkspace";

export const metadata = {
  title: "Dashboard — Orders & RTO Risk Verdicts | SafeShip",
  description:
    "Create and score orders with POST /api/orders and inspect stored COD RTO risk verdicts.",
};

async function getInitialOrders() {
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

    if (cookieHeader) {
      requestHeaders.cookie = cookieHeader;
    }
    if (authHeader) {
      requestHeaders.authorization = authHeader;
    }

    const res = await fetch(`${proto}://${host}/api/orders`, {
      method: "GET",
      headers: requestHeaders,
      cache: "no-store",
    });

    if (!res.ok) {
      return { orders: [], error: "" };
    }

    const data = await res.json();
    return {
      orders: Array.isArray(data.orders) ? data.orders : [],
      error: "",
    };
  } catch (err) {
    return {
      orders: [],
      error: err?.message || "Could not load existing orders",
    };
  }
}

export default async function DashboardPage() {
  const { orders, error } = await getInitialOrders();

  return <OrdersWorkspace initialOrders={orders} initialError={error} />;
}
