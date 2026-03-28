const DEFAULT_ALLOWED_ORIGINS = new Set([
  "https://apia-full-stack.replit.app",
  "http://localhost",
  "http://127.0.0.1",
  "capacitor://localhost",
  "ionic://localhost",
]);

const LOCALHOST_ORIGIN_RE = /^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?$/;

export function parseAllowedOrigins(rawValue: string | undefined): string[] {
  if (!rawValue) return [];

  return rawValue
    .split(",")
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);
}

export function isAllowedOrigin(origin: string, extraOrigins: string[] = []): boolean {
  return (
    DEFAULT_ALLOWED_ORIGINS.has(origin) ||
    extraOrigins.includes(origin) ||
    LOCALHOST_ORIGIN_RE.test(origin)
  );
}
