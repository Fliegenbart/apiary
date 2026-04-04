import assert from "node:assert/strict";
import test from "node:test";
import { createFixedWindowLimiter } from "./security";

test("AI proxy limiter blocks after the configured limit", () => {
  const originalNow = Date.now;
  let now = 1_700_000_000_000;
  Date.now = () => now;

  try {
    const limiter = createFixedWindowLimiter(2, 60_000);
    assert.equal(limiter.check("client-a").allowed, true);
    assert.equal(limiter.check("client-a").allowed, true);
    assert.equal(limiter.check("client-a").allowed, false);

    now += 60_001;
    assert.equal(limiter.check("client-a").allowed, true);
  } finally {
    Date.now = originalNow;
  }
});
