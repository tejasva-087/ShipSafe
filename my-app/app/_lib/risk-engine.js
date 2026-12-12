import crypto from "crypto";
import { eq, and } from "drizzle-orm";
import { db } from "@/app/_lib/db";
import { apiKeys } from "@/app/_schema";

export function hashApiKey(rawKey) {
  return crypto.createHash("sha256").update(rawKey).digest("hex");
}

export function generateApiKey() {
  const randomPart = crypto.randomBytes(20).toString("hex");
  const prefix = `dg_live_${randomPart.slice(0, 6)}`;
  const rawKey = `${prefix}_${randomPart.slice(6)}`;
  return { rawKey, prefix, keyHash: hashApiKey(rawKey) };
}

export async function authenticateBearerKey(request) {
  const authHeader = request.headers.get("authorization") || "";
  if (!authHeader.startsWith("Bearer ")) return null;

  const rawKey = authHeader.slice(7).trim();
  if (!rawKey) return null;

  const keyHash = hashApiKey(rawKey);
  const [record] = await db
    .select()
    .from(apiKeys)
    .where(and(eq(apiKeys.keyHash, keyHash), eq(apiKeys.isActive, true)))
    .limit(1);

  if (!record) return null;

  await db
    .update(apiKeys)
    .set({ lastUsedAt: new Date() })
    .where(eq(apiKeys.id, record.id));

  return record;
}

export function evaluateOrderFeatures(input, calibrationBoost = 0) {
  let score = 0.08 + calibrationBoost;
  const reasons = [];

  if (input.payment_method === "COD") {
    score += 0.22;
    reasons.push("COD_PAYMENT_METHOD");
  }

  if (input.payment_method === "COD" && input.order_amount_inr >= 3000) {
    score += 0.14;
    reasons.push("HIGH_VALUE_COD");
  }

  if (input.pincode_rto_rate >= 0.25) {
    score += 0.18;
    reasons.push("HIGH_PINCODE_RTO_RATE");
  } else if (input.pincode_rto_rate >= 0.15) {
    score += 0.08;
  }

  if (input.customer_past_rto > 0) {
    score += 0.22;
    reasons.push("REPEAT_PAST_RTO");
  }

  if (input.customer_past_orders === 0 && input.payment_method === "COD") {
    score += 0.07;
    reasons.push("FIRST_TIME_COD_BUYER");
  }

  if (!input.has_house_or_flat_num || input.address_length < 20) {
    score += 0.12;
    reasons.push("INCOMPLETE_ADDRESS");
  }

  if (input.is_vague_landmark) {
    score += 0.09;
    reasons.push("VAGUE_LANDMARK");
  }

  if (input.city_pincode_mismatch) {
    score += 0.18;
    reasons.push("CITY_PINCODE_MISMATCH");
  }

  if (input.order_hour >= 0 && input.order_hour <= 5) {
    score += 0.05;
    reasons.push("LATE_NIGHT_ORDER");
  }

  const clampedScore = Number(Math.min(0.99, Math.max(0.01, score)).toFixed(2));
  const is_high_risk = clampedScore >= 0.7;
  const risk_level =
    clampedScore >= 0.7 ? "high" : clampedScore >= 0.4 ? "medium" : "low";

  if (reasons.length === 0) {
    reasons.push("LOW_RISK_PROFILE");
  }

  return {
    is_high_risk,
    risk_score: clampedScore,
    risk_level,
    reasons,
  };
}
