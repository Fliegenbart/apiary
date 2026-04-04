import express from "express";
import cors from "cors";
import {
  analyzePhoto,
  getHealthPayload,
  getVisionModel,
  parseAllowedOrigins,
} from "./core.ts";
import { createFixedWindowLimiter } from "./security.js";

export function createAiProxyApp() {
  const app = express();
  const model = getVisionModel();
  const allowedOrigins = parseAllowedOrigins(process.env.AI_PROXY_ALLOWED_ORIGINS);
  const limiter = createFixedWindowLimiter(20, 15 * 60 * 1000);

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.has(origin)) {
          callback(null, true);
          return;
        }

        callback(null, false);
      },
    }),
  );
  app.use(express.json({ limit: "10mb" }));
  app.disable("x-powered-by");
  app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Referrer-Policy", "no-referrer");
    next();
  });

  app.get("/api/healthz", (_req, res) => {
    res.json(getHealthPayload());
  });

  app.post("/api/ai/analyze-photo", async (req, res) => {
    const rateLimitResult = limiter.check(req.ip || "unknown");
    if (!rateLimitResult.allowed) {
      res.setHeader("Retry-After", Math.max(1, Math.ceil(rateLimitResult.retryAfterMs / 1000)).toString());
      res.status(429).json({ error: "Zu viele Analyse-Anfragen. Bitte versuche es später noch einmal." });
      return;
    }

    const apiKey = process.env.OPENAI_API_KEY?.trim();
    if (!apiKey) {
      res.status(503).json({ error: "Der KI-Dienst ist gerade nicht verfügbar." });
      return;
    }

    try {
      const analysis = await analyzePhoto(apiKey, model, req.body ?? {});
      res.json(analysis);
    } catch (error) {
      console.error("AI proxy request failed", error);
      res.status(502).json({ error: "Die KI-Analyse ist fehlgeschlagen." });
    }
  });

  return app;
}
