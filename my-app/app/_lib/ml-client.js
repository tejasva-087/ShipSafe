const ML_BASE_URL = (
  process.env.DISPATCHGATE_ML_URL || "https://dispatchgateml.memorymap.space"
).replace(/\/+$/, "");

const ML_API_KEY =
  process.env.DISPATCHGATE_ML_API_KEY || process.env.DISPATCHGATE_API_KEY || "";

async function readJsonSafe(response) {
  const rawText = await response.text();
  if (!rawText) {
    return { data: {}, rawText: "", isJson: false };
  }

  try {
    return { data: JSON.parse(rawText), rawText, isJson: true };
  } catch {
    return { data: { error: rawText.trim() }, rawText, isJson: false };
  }
}

function buildMlHeaders(extra = {}) {
  const headers = { ...extra };
  if (ML_API_KEY) {
    headers["X-API-Key"] = ML_API_KEY;
  }
  return headers;
}

function extractScore(data) {
  const candidates = [
    data.rto_probability,
    data.probability,
    data.risk_score,
    data.score,
    data.rto_score,
  ];
  for (const val of candidates) {
    if (typeof val === "number" && !Number.isNaN(val)) {
      return val > 1 ? val / 100 : val;
    }
  }
  return 0;
}

function extractHighRisk(data, score, threshold) {
  if (typeof data.is_high_risk === "boolean") return data.is_high_risk;
  if (typeof data.high_risk === "boolean") return data.high_risk;
  if (typeof data.at_risk === "boolean") return data.at_risk;
  if (typeof data.is_rto === "boolean") return data.is_rto;
  if (typeof data.prediction === "number") return data.prediction === 1;
  if (typeof data.prediction === "string") {
    const p = data.prediction.toLowerCase();
    if (
      p === "high" ||
      p === "high_risk" ||
      p === "rto" ||
      p === "1" ||
      p === "true"
    ) {
      return true;
    }
    if (p === "low" || p === "safe" || p === "0" || p === "false") {
      return false;
    }
  }
  return score >= threshold;
}

function normalizePredictionResponse(data) {
  const score = Number(
    Math.min(0.99, Math.max(0.01, extractScore(data))).toFixed(4),
  );
  const threshold = typeof data.threshold === "number" ? data.threshold : 0.7;
  const is_high_risk = extractHighRisk(data, score, threshold);

  const risk_level =
    data.risk_level ||
    data.risk ||
    (is_high_risk ? "high" : score >= 0.4 ? "medium" : "low");

  const rawReasons =
    data.reasons || data.top_reasons || data.factors || data.explanations;
  const reasons =
    Array.isArray(rawReasons) && rawReasons.length > 0
      ? rawReasons
      : [is_high_risk ? "ML_HIGH_RTO_PROBABILITY" : "ML_LOW_RTO_PROBABILITY"];

  return {
    is_high_risk,
    risk_score: score,
    risk_level,
    reasons,
    model_version: data.model_version || data.version || "dispatchgate-ml",
    raw: data,
  };
}

export async function predictOrderRisk(orderFeatures, businessId) {
  const url = `${ML_BASE_URL}/api/v1/predict`;

  const sendPredict = async (includeBusinessId) => {
    const payload =
      includeBusinessId && businessId
        ? { order: orderFeatures, business_id: businessId }
        : { order: orderFeatures };

    const res = await fetch(url, {
      method: "POST",
      headers: buildMlHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(payload),
      cache: "no-store",
    });

    const { data, rawText } = await readJsonSafe(res);
    return { res, data, rawText };
  };

  let { res, data, rawText } = await sendPredict(Boolean(businessId));

  const code = data?.error || data?.code || "";
  const message = data?.message || "";
  const isModelNotFound =
    !res.ok &&
    businessId &&
    (code === "business_model_not_found" ||
      String(message).includes("business_model_not_found"));

  if (isModelNotFound) {
    ({ res, data, rawText } = await sendPredict(false));
  }

  if (!res.ok) {
    const err = new Error(
      data.error || data.message || `ML predict failed (${res.status})`,
    );
    err.status = res.status;
    err.details = data;
    throw err;
  }

  if (!rawText) {
    const err = new Error("ML predict returned an empty response body");
    err.status = 502;
    throw err;
  }

  return normalizePredictionResponse(data);
}

export async function trainBusinessModel({ csvText, businessId }) {
  const res = await fetch(`${ML_BASE_URL}/api/v1/train`, {
    method: "POST",
    headers: buildMlHeaders({
      "Content-Type": "text/csv",
      "X-Business-ID": businessId,
    }),
    body: csvText,
    cache: "no-store",
  });

  const { data, rawText } = await readJsonSafe(res);

  if (!res.ok) {
    const err = new Error(
      data.error || data.message || `ML training failed (${res.status})`,
    );
    err.status = res.status;
    err.details = data;
    throw err;
  }

  if (!rawText) {
    return { status: "ok", message: "Training completed with empty body" };
  }

  return data;
}

export async function getBusinessModelMetrics(businessId) {
  const res = await fetch(
    `${ML_BASE_URL}/api/v1/models/${encodeURIComponent(businessId)}`,
    {
      headers: buildMlHeaders(),
      cache: "no-store",
    },
  );

  const { data } = await readJsonSafe(res);
  if (!res.ok) {
    const err = new Error(
      data.error || data.message || `ML model lookup failed (${res.status})`,
    );
    err.status = res.status;
    throw err;
  }
  return data;
}
