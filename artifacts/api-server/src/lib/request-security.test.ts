import assert from "node:assert/strict";
import test from "node:test";
import { buildHttpsRedirectUrl, getPublicErrorMessage, isSecureRequest } from "./request-security";

test("secure requests are accepted behind a trusted proxy", () => {
  assert.equal(
    isSecureRequest({
      secure: false,
      get: (name: string) => (name === "x-forwarded-proto" ? "https" : undefined),
    }),
    true,
  );
  assert.equal(
    isSecureRequest({
      secure: false,
      get: () => "http",
    }),
    false,
  );
});

test("https redirect keeps host and path", () => {
  assert.equal(
    buildHttpsRedirectUrl({
      get: (name: string) => {
        if (name === "host") return "api.summsumm.test";
        if (name === "x-forwarded-host") return undefined;
        return undefined;
      },
      originalUrl: "/api/hives?demo=1",
      hostname: "api.summsumm.test",
    }),
    "https://api.summsumm.test/api/hives?demo=1",
  );
});

test("public error messages stay generic for unexpected failures", () => {
  assert.equal(getPublicErrorMessage(new Error("database table users exploded")), "Unerwarteter Serverfehler");
  assert.equal(getPublicErrorMessage("plain failure"), "Unerwarteter Serverfehler");
});
