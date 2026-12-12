// app/api/keys/route.js
import crypto from "crypto";
import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { auth } from "@/app/_lib/auth";
import { db } from "@/app/_lib/db";
import { apiKeys } from "@/app/_schema";
import { generateApiKey } from "@/app/_lib/risk-engine";

const createKeySchema = z.object({
  label: z.string().trim().min(1).max(80),
});

export async function GET(request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const keys = await db
    .select({
      id: apiKeys.id,
      label: apiKeys.label,
      keyPrefix: apiKeys.keyPrefix,
      isActive: apiKeys.isActive,
      lastUsedAt: apiKeys.lastUsedAt,
      createdAt: apiKeys.createdAt,
    })
    .from(apiKeys)
    .where(eq(apiKeys.userId, session.user.id))
    .orderBy(desc(apiKeys.createdAt));

  return NextResponse.json({ keys });
}

export async function POST(request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const parsed = createKeySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Label is required", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const { rawKey, prefix, keyHash } = generateApiKey();
  const id = `key_${crypto.randomUUID()}`;

  const [created] = await db
    .insert(apiKeys)
    .values({
      id,
      userId: session.user.id,
      label: parsed.data.label,
      keyPrefix: prefix,
      keyHash,
      isActive: true,
    })
    .returning({
      id: apiKeys.id,
      label: apiKeys.label,
      keyPrefix: apiKeys.keyPrefix,
      isActive: apiKeys.isActive,
      lastUsedAt: apiKeys.lastUsedAt,
      createdAt: apiKeys.createdAt,
    });

  return NextResponse.json({ key: created, secret: rawKey }, { status: 201 });
}
