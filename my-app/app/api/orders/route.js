import crypto from "crypto";
import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { auth } from "@/app/_lib/auth";
import { db } from "@/app/_lib/db";
import { orders, apiKeys } from "@/app/_schema";
import { predictOrderRisk } from "@/app/_lib/ml-client";

const orderFeatureSchema = z.object({
  external_order_id: z.string().trim().min(1).max(120).optional(),
  payment_method: z.enum(["COD", "PREPAID"]),
  order_amount_inr: z.coerce.number().positive(),
  pincode: z.string().trim().min(3).max(12),
  customer_past_orders: z.coerce.number().int().min(0),
  customer_past_rto: z.coerce.number().int().min(0),
  address_length: z.coerce.number().int().min(1),
  has_house_or_flat_num: z.coerce.number().int().min(0).max(1),
  is_vague_landmark: z.coerce.number().int().min(0).max(1),
  city_pincode_mismatch: z.coerce.number().int().min(0).max(1),
  order_hour: z.coerce.number().int().min(0).max(23),
});

async function authenticateBearerKey(request) {
  const authHeader = request.headers.get("authorization") || "";
  if (!authHeader.startsWith("Bearer ")) return null;
  const rawKey = authHeader.slice(7).trim();
  if (!rawKey) return null;

  const keyHash = crypto.createHash("sha256").update(rawKey).digest("hex");
  const rows = await db.select().from(apiKeys);
  const match = rows.find((k) => k.keyHash === keyHash && k.isActive);
  if (!match) return null;

  await db
    .update(apiKeys)
    .set({ lastUsedAt: new Date() })
    .where(eq(apiKeys.id, match.id));

  return match;
}

async function resolveActor(request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (session?.user?.id) {
    return { userId: session.user.id, apiKeyId: null };
  }

  const keyRecord = await authenticateBearerKey(request);
  if (keyRecord) {
    return { userId: keyRecord.userId, apiKeyId: keyRecord.id };
  }

  return null;
}

export async function GET(request) {
  const actor = await resolveActor(request);
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rows = await db
    .select()
    .from(orders)
    .where(eq(orders.userId, actor.userId))
    .orderBy(desc(orders.createdAt))
    .limit(100);

  return NextResponse.json({ orders: rows });
}

export async function POST(request) {
  const actor = await resolveActor(request);
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = orderFeatureSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const { external_order_id, ...modelInput } = parsed.data;

  let verdict;
  try {
    verdict = await predictOrderRisk(modelInput, actor.userId);
  } catch (err) {
    const status = [400, 415, 503].includes(err.status) ? err.status : 502;
    return NextResponse.json(
      {
        error: err.message || "Prediction service error",
        details: err.details || null,
      },
      { status },
    );
  }

  const id = `ord_${crypto.randomUUID()}`;
  const [inserted] = await db
    .insert(orders)
    .values({
      id,
      userId: actor.userId,
      apiKeyId: actor.apiKeyId,
      externalOrderId: external_order_id || null,
      paymentMethod: modelInput.payment_method,
      orderAmountInr: modelInput.order_amount_inr,
      pincode: modelInput.pincode,
      customerPastOrders: modelInput.customer_past_orders,
      customerPastRto: modelInput.customer_past_rto,
      addressLength: modelInput.address_length,
      hasHouseOrFlatNum: modelInput.has_house_or_flat_num,
      isVagueLandmark: modelInput.is_vague_landmark,
      cityPincodeMismatch: modelInput.city_pincode_mismatch,
      orderHour: modelInput.order_hour,
      isHighRisk: verdict.is_high_risk,
      riskScore: verdict.risk_score,
      riskLevel: verdict.risk_level,
      reasons: verdict.reasons,
    })
    .returning();

  return NextResponse.json(
    {
      id: inserted.id,
      order: inserted,
      verdict: {
        is_high_risk: verdict.is_high_risk,
        risk_score: verdict.risk_score,
        risk_level: verdict.risk_level,
        reasons: verdict.reasons,
        model_version: verdict.model_version,
      },
    },
    { status: 201 },
  );
}
