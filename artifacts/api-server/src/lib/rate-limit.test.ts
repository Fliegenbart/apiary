import assert from "node:assert/strict";
import test from "node:test";
import { createFixedWindowLimiter } from "./rate-limit";

test("fixed window limiter blocks requests after the configured maximum", () => {
  let now = 1_700_000_000_000;
  const limiter = createFixedWindowLimiter({
    keyPrefix: "auth",
    maxRequests: 2,
    windowMs: 60_000,
    now: () => now,
  });

  assert.equal(limiter.check("127.0.0.1").allowed, true);
  assert.equal(limiter.check("127.0.0.1").allowed, true);

  const blocked = limiter.check("127.0.0.1");
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.retryAfterMs > 0, true);

  now += 60_001;
  assert.equal(limiter.check("127.0.0.1").allowed, true);
});

test("fixed window limiter keeps counters separate per key", () => {
  const limiter = createFixedWindowLimiter({
    keyPrefix: "auth",
    maxRequests: 1,
    windowMs: 60_000,
  });

  assert.equal(limiter.check("client-a").allowed, true);
  assert.equal(limiter.check("client-b").allowed, true);
  assert.equal(limiter.check("client-a").allowed, false);
});

test("fixed window limiter can clear a lockout after a successful login", () => {
  const limiter = createFixedWindowLimiter({
    keyPrefix: "auth-failures",
    maxRequests: 2,
    windowMs: 60_000,
  });

  assert.equal(limiter.check("user@example.com").allowed, true);
  assert.equal(limiter.check("user@example.com").allowed, true);
  assert.equal(limiter.check("user@example.com").allowed, false);

  limiter.reset("user@example.com");

  assert.equal(limiter.check("user@example.com").allowed, true);
});
