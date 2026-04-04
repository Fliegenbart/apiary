import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const appRoot = resolve(import.meta.dirname, "../..");
const cssPath = resolve(appRoot, "src/index.css");
const htmlPath = resolve(appRoot, "index.html");

test("SummSumm keeps a single Manrope sans-serif system across CSS and HTML font imports", () => {
  const css = readFileSync(cssPath, "utf8");
  const html = readFileSync(htmlPath, "utf8");

  assert.match(css, /--font-sans:\s*'Manrope',\s*sans-serif;/);
  assert.match(css, /--font-display:\s*'Manrope',\s*sans-serif;/);
  assert.doesNotMatch(css, /Fraunces/);
  assert.doesNotMatch(html, /Fraunces/);
  assert.match(html, /family=Manrope/);
});
