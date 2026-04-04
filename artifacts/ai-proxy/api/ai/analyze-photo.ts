import { analyzePhoto, getVisionModel } from "../../src/core";
import { createFixedWindowLimiter } from "../../src/security";

declare const process: {
  env: Record<string, string | undefined>;
};

function getAllowedOrigin(origin: string | undefined) {
  const extra = process.env.AI_PROXY_ALLOWED_ORIGINS
    ?.split(",")
    .map((entry: string) => entry.trim())
    .filter(Boolean);
  const allowed = new Set([
    "capacitor://localhost",
    "ionic://localhost",
    "http://127.0.0.1:4173",
    "http://localhost:4173",
    ...(extra ?? []),
  ]);

  return origin && allowed.has(origin) ? origin : "";
}

function setCorsHeaders(req: any, res: any) {
  const origin = getAllowedOrigin(req.headers.origin);
  if (origin) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  }
  res.setHeader("Access-Control-Allow-Methods", "POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
}

const limiter = createFixedWindowLimiter(20, 15 * 60 * 1000);

function readBody(req: any) {
  if (!req.body) {
    return {};
  }

  if (typeof req.body === "string") {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }

  return req.body;
}

export default async function handler(req: any, res: any) {
  setCorsHeaders(req, res);

  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }

  if (req.method !== "POST") {
    res.status(405).json({ error: "Nur POST ist erlaubt." });
    return;
  }

  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) {
    res.status(503).json({ error: "Der KI-Dienst ist gerade nicht verfügbar." });
    return;
  }

  const rateLimitResult = limiter.check(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "unknown");
  if (!rateLimitResult.allowed) {
    res.setHeader("Retry-After", Math.max(1, Math.ceil(rateLimitResult.retryAfterMs / 1000)).toString());
    res.status(429).json({ error: "Zu viele Analyse-Anfragen. Bitte versuche es später noch einmal." });
    return;
  }

  try {
    const analysis = await analyzePhoto(apiKey, getVisionModel(), readBody(req));
    res.status(200).json(analysis);
  } catch (error) {
    console.error("AI proxy edge request failed", error);
    res.status(502).json({ error: "Die KI-Analyse ist fehlgeschlagen." });
  }
}
