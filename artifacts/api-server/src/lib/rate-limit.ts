import type { NextFunction, Request, Response } from "express";

type WindowEntry = {
  count: number;
  resetAt: number;
};

export type FixedWindowLimiter = {
  check(
    key: string,
    options?: { consume?: boolean },
  ): { allowed: boolean; retryAfterMs: number; remaining: number };
  reset(key: string): void;
};

type FixedWindowOptions = {
  keyPrefix: string;
  maxRequests: number;
  windowMs: number;
  now?: () => number;
};

export function createFixedWindowLimiter({
  keyPrefix,
  maxRequests,
  windowMs,
  now = () => Date.now(),
}: FixedWindowOptions): FixedWindowLimiter {
  const entries = new Map<string, WindowEntry>();
  const getScopedKey = (key: string) => `${keyPrefix}:${key}`;

  return {
    check(key: string, options?: { consume?: boolean }) {
      const scopedKey = getScopedKey(key);
      const consume = options?.consume ?? true;
      const currentTime = now();
      const existing = entries.get(scopedKey);

      if (!existing || currentTime >= existing.resetAt) {
        if (!consume) {
          return { allowed: true, retryAfterMs: 0, remaining: maxRequests };
        }

        const resetAt = currentTime + windowMs;
        entries.set(scopedKey, { count: 1, resetAt });
        return {
          allowed: true,
          retryAfterMs: maxRequests === 1 ? Math.max(0, resetAt - currentTime) : 0,
          remaining: Math.max(0, maxRequests - 1),
        };
      }

      if (existing.count >= maxRequests) {
        return {
          allowed: false,
          retryAfterMs: Math.max(0, existing.resetAt - currentTime),
          remaining: 0,
        };
      }

      if (!consume) {
        return {
          allowed: true,
          retryAfterMs: 0,
          remaining: Math.max(0, maxRequests - existing.count),
        };
      }

      existing.count += 1;
      const remaining = Math.max(0, maxRequests - existing.count);
      return {
        allowed: true,
        retryAfterMs: remaining === 0 ? Math.max(0, existing.resetAt - currentTime) : 0,
        remaining,
      };
    },
    reset(key: string) {
      entries.delete(getScopedKey(key));
    },
  };
}

type MiddlewareOptions = FixedWindowOptions & {
  message: string;
  statusCode?: number;
  keyForRequest?: (req: Request) => string;
};

export function createRateLimitMiddleware({
  message,
  statusCode = 429,
  keyForRequest = (req) => req.ip || "unknown",
  ...limiterOptions
}: MiddlewareOptions) {
  const limiter = createFixedWindowLimiter(limiterOptions);

  return (req: Request, res: Response, next: NextFunction) => {
    const result = limiter.check(keyForRequest(req));
    if (result.allowed) {
      next();
      return;
    }

    const retryAfterSeconds = Math.max(1, Math.ceil(result.retryAfterMs / 1000));
    res.setHeader("Retry-After", retryAfterSeconds.toString());
    res.status(statusCode).json({ error: message });
  };
}
