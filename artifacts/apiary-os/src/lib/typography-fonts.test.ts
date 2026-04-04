import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const appRoot = resolve(import.meta.dirname, "../..");
const cssPath = resolve(appRoot, "src/index.css");
const htmlPath = resolve(appRoot, "index.html");

test("SummSumm uses Space Grotesk for headlines and Manrope for body copy", () => {
  const css = readFileSync(cssPath, "utf8");
  const html = readFileSync(htmlPath, "utf8");

  assert.match(css, /--font-sans:\s*'Manrope',\s*sans-serif;/);
  assert.match(css, /--font-display:\s*'Space Grotesk',\s*sans-serif;/);
  assert.doesNotMatch(css, /Fraunces/);
  assert.doesNotMatch(html, /Fraunces/);
  assert.match(html, /family=Manrope/);
  assert.match(html, /family=Space\+Grotesk/);
});
