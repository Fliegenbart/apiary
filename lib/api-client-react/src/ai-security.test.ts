import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const packageRoot = resolve(import.meta.dirname, "..");
const storePath = resolve(packageRoot, "src/local-store.ts");
const importMetaPath = resolve(packageRoot, "src/import-meta.d.ts");

test("client build does not ship AI proxy secrets", () => {
  const store = readFileSync(storePath, "utf8");
  const importMeta = readFileSync(importMetaPath, "utf8");

  assert.doesNotMatch(store, /x-ai-proxy-key/);
  assert.doesNotMatch(store, /VITE_AI_ANALYSIS_KEY/);
  assert.doesNotMatch(importMeta, /VITE_AI_ANALYSIS_KEY/);
});
