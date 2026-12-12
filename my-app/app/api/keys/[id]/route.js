// app/api/keys/[id]/route.js
import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { auth } from "@/app/_lib/auth";
import { db } from "@/app/_lib/db";
import { apiKeys } from "@/app/_schema";

export async function PATCH(request, context) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await request.json().catch(() => ({}));

  const [existing] = await db
    .select()
    .from(apiKeys)
    .where(and(eq(apiKeys.id, id), eq(apiKeys.userId, session.user.id)))
    .limit(1);

  if (!existing) {
    return NextResponse.json({ error: "Key not found" }, { status: 404 });
  }

  const nextActive =
    typeof body.isActive === "boolean" ? body.isActive : !existing.isActive;

  const [updated] = await db
    .update(apiKeys)
    .set({ isActive: nextActive })
    .where(and(eq(apiKeys.id, id), eq(apiKeys.userId, session.user.id)))
    .returning({
      id: apiKeys.id,
      label: apiKeys.label,
      keyPrefix: apiKeys.keyPrefix,
      isActive: apiKeys.isActive,
      lastUsedAt: apiKeys.lastUsedAt,
      createdAt: apiKeys.createdAt,
    });

  return NextResponse.json({ key: updated });
}

export async function DELETE(request, context) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;

  const [deleted] = await db
    .delete(apiKeys)
    .where(and(eq(apiKeys.id, id), eq(apiKeys.userId, session.user.id)))
    .returning({ id: apiKeys.id });

  if (!deleted) {
    return NextResponse.json({ error: "Key not found" }, { status: 404 });
  }

  return NextResponse.json({ deletedId: deleted.id });
}
