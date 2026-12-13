import crypto from "crypto";
import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { auth } from "@/app/_lib/auth";
import { db } from "@/app/_lib/db";
import { csvCalibrations } from "@/app/_schema";

const precomputedCalibrationSchema = z.object({
  fileName: z.string().trim().min(1).max(200).optional(),
  totalRows: z.coerce.number().int().positive(),
  observedRtoRate: z.coerce.number().min(0).max(1),
});

const rawCsvCalibrationSchema = z.object({
  fileName: z.string().trim().min(1).max(200).optional(),
  csv: z.string().trim().min(1),
});

function splitCsvRow(line) {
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

function parseCsvRto(csvText) {
  const lines = String(csvText || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    return { totalRows: 0, observedRtoRate: 0 };
  }

  const headers = splitCsvRow(lines[0]).map((h) => h.trim().toLowerCase());
  const outcomeIdx = headers.findIndex((h) =>
    ["status", "order_status", "outcome", "is_rto", "rto"].includes(h),
  );

  const dataRows = lines.slice(1);
  let rtoCount = 0;

  for (const row of dataRows) {
    const cols = splitCsvRow(row).map((c) => c.trim().toLowerCase());
    const val = outcomeIdx >= 0 ? cols[outcomeIdx] : cols[cols.length - 1];
    if (["rto", "1", "true", "returned", "yes"].includes(val)) {
      rtoCount += 1;
    }
  }

  const totalRows = dataRows.length;
  const observedRtoRate =
    totalRows > 0 ? Number((rtoCount / totalRows).toFixed(4)) : 0;

  return { totalRows, observedRtoRate };
}

export async function GET(request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const runs = await db
    .select()
    .from(csvCalibrations)
    .where(eq(csvCalibrations.userId, session.user.id))
    .orderBy(desc(csvCalibrations.createdAt))
    .limit(50);

  return NextResponse.json({ calibrations: runs });
}

export async function POST(request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const contentType = request.headers.get("content-type") || "";
  let fileName = "orders_calibration.csv";
  let totalRows = 0;
  let observedRtoRate = 0;

  if (contentType.includes("multipart/form-data")) {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || typeof file.text !== "function") {
      return NextResponse.json(
        { error: "CSV file is required" },
        { status: 400 },
      );
    }

    fileName = file.name || fileName;
    const text = await file.text();
    const parsedCsv = parseCsvRto(text);

    if (parsedCsv.totalRows === 0) {
      return NextResponse.json(
        { error: "CSV contains no data rows" },
        { status: 400 },
      );
    }

    totalRows = parsedCsv.totalRows;
    observedRtoRate = parsedCsv.observedRtoRate;
  } else {
    const body = await request.json().catch(() => null);

    const csvParsed = rawCsvCalibrationSchema.safeParse(body);
    if (csvParsed.success) {
      fileName = csvParsed.data.fileName || fileName;
      const parsedCsv = parseCsvRto(csvParsed.data.csv);

      if (parsedCsv.totalRows === 0) {
        return NextResponse.json(
          { error: "CSV contains no data rows" },
          { status: 400 },
        );
      }

      totalRows = parsedCsv.totalRows;
      observedRtoRate = parsedCsv.observedRtoRate;
    } else {
      const precomputedParsed = precomputedCalibrationSchema.safeParse(body);
      if (!precomputedParsed.success) {
        return NextResponse.json(
          {
            error: "Invalid calibration payload",
            details: precomputedParsed.error.flatten(),
          },
          { status: 400 },
        );
      }

      fileName = precomputedParsed.data.fileName || fileName;
      totalRows = precomputedParsed.data.totalRows;
      observedRtoRate = precomputedParsed.data.observedRtoRate;
    }
  }

  const id = `cal_${crypto.randomUUID()}`;
  const [created] = await db
    .insert(csvCalibrations)
    .values({
      id,
      userId: session.user.id,
      fileName,
      totalRows,
      observedRtoRate,
    })
    .returning();

  return NextResponse.json({ calibration: created }, { status: 201 });
}
