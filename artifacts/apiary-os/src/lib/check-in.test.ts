import assert from "node:assert/strict";
import test from "node:test";
import { buildCheckSummary, deriveCheckOutcome } from "./check-in";

test("deriveCheckOutcome recommends a calm follow-up when the check looks stable", () => {
  const outcome = deriveCheckOutcome({
    brood: "unauffällig",
    queenSeen: "ja",
    food: "genug",
    swarmCells: "keine",
    mood: "ruhig",
  });

  assert.equal(outcome.tone, "calm");
  assert.equal(outcome.followUpDays, 7);
  assert.match(outcome.nextStep, /7 Tagen/i);
});

test("deriveCheckOutcome reacts faster when swarm cells or low food are recorded", () => {
  const outcome = deriveCheckOutcome({
    brood: "auffällig",
    queenSeen: "unsicher",
    food: "knapp",
    swarmCells: "mehrere",
    mood: "nervös",
  });

  assert.equal(outcome.tone, "alert");
  assert.equal(outcome.followUpDays, 2);
  assert.match(outcome.nextStep, /bald|2 Tagen/i);
});

test("buildCheckSummary creates readable note text for a saved quick check", () => {
  const summary = buildCheckSummary({
    brood: "unauffällig",
    queenSeen: "ja",
    food: "beobachten",
    swarmCells: "keine",
    mood: "ruhig",
    note: "Viel Pollen am Flugloch.",
  });

  assert.match(summary, /Brut: unauffällig/);
  assert.match(summary, /Königin: ja/);
  assert.match(summary, /Futter: beobachten/);
  assert.match(summary, /Eigene Notiz: Viel Pollen am Flugloch\./);
  assert.match(summary, /Nächster Schritt:/);
});
