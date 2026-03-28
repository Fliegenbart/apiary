import assert from "node:assert/strict";
import test from "node:test";
import { isAllowedOrigin, parseAllowedOrigins } from "./origin";

test("parseAllowedOrigins splits and trims origin lists", () => {
  assert.deepEqual(parseAllowedOrigins(" https://a.example , http://b.test ,, "), [
    "https://a.example",
    "http://b.test",
  ]);
});

test("isAllowedOrigin accepts the known app and localhost origins", () => {
  assert.equal(isAllowedOrigin("https://apia-full-stack.replit.app"), true);
  assert.equal(isAllowedOrigin("capacitor://localhost"), true);
  assert.equal(isAllowedOrigin("http://localhost:4173"), true);
  assert.equal(isAllowedOrigin("https://evil.example"), false);
});
