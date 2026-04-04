type WindowEntry = {
  count: number;
  resetAt: number;
};

export function createFixedWindowLimiter(maxRequests: number, windowMs: number) {
  const entries = new Map<string, WindowEntry>();

  return {
    check(key: string) {
      const currentTime = Date.now();
      const entry = entries.get(key);

      if (!entry || currentTime >= entry.resetAt) {
        entries.set(key, { count: 1, resetAt: currentTime + windowMs });
        return { allowed: true, retryAfterMs: 0 };
      }

      if (entry.count >= maxRequests) {
        return { allowed: false, retryAfterMs: entry.resetAt - currentTime };
      }

      entry.count += 1;
      return { allowed: true, retryAfterMs: 0 };
    },
  };
}
