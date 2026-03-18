import express, { type Express } from "express";
import type { NextFunction, Request, Response } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import path from "path";
import router from "./routes";
import { isAllowedOrigin, parseAllowedOrigins } from "./lib/origin";
import { MulterError } from "multer";

const app: Express = express();
const extraOrigins = parseAllowedOrigins(process.env.ALLOWED_ORIGINS);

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
app.use(express.urlencoded({ extended: true }));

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

app.use("/api/uploads", express.static(path.resolve(process.cwd(), "uploads")));

app.use("/api", router);

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof MulterError) {
    res.status(400).json({ error: err.message });
    return;
  }

  if (err instanceof Error) {
    res.status(400).json({ error: err.message });
    return;
  }

  res.status(500).json({ error: "Unerwarteter Serverfehler" });
});

export default app;
