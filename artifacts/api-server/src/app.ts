import express, { type Express } from "express";
import type { NextFunction, Request, Response } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import path from "path";
import router from "./routes";
import { isAllowedOrigin, parseAllowedOrigins } from "./lib/origin";
import { MulterError } from "multer";
import { buildHttpsRedirectUrl, getPublicErrorMessage, isSecureRequest } from "./lib/request-security";

const app: Express = express();
const extraOrigins = parseAllowedOrigins(process.env.ALLOWED_ORIGINS);
const isProduction = process.env.NODE_ENV === "production";

function resolveTrustProxySetting() {
  const configured = process.env.TRUST_PROXY?.trim();
  if (!configured) {
    return isProduction ? 1 : false;
  }
  if (configured === "true") return true;
  if (configured === "false") return false;

  const asNumber = Number(configured);
  return Number.isFinite(asNumber) ? asNumber : configured;
}

app.disable("x-powered-by");
app.set("trust proxy", resolveTrustProxySetting());

app.use((req, res, next) => {
  if (!isProduction || isSecureRequest(req)) {
    next();
    return;
  }

  res.redirect(308, buildHttpsRedirectUrl(req));
});

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) {
        callback(null, true);
        return;
      }

      callback(null, isAllowedOrigin(origin, extraOrigins));
    },
    credentials: true,
  }),
);
app.use(cookieParser());
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb", parameterLimit: 100 }));
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  next();
});

app.use((req, res, next) => {
  if (req.method === "GET" || req.method === "HEAD" || req.method === "OPTIONS") {
    next();
    return;
  }

  const origin = req.get("origin");
  if (!origin || !isAllowedOrigin(origin, extraOrigins)) {
    res.status(403).json({ error: "Unzulässige Anfrageherkunft" });
    return;
  }

  next();
});

app.use("/api", router);

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error("API request failed", err);

  if (err instanceof MulterError) {
    const message = err.code === "LIMIT_UNEXPECTED_FILE" ? "Ungültiger Dateityp" : "Upload fehlgeschlagen";
    res.status(400).json({ error: message });
    return;
  }

  if (err instanceof Error) {
    res.status(500).json({ error: getPublicErrorMessage(err) });
    return;
  }

  res.status(500).json({ error: getPublicErrorMessage(err) });
});

export default app;
