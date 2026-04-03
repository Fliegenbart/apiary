import assert from "node:assert/strict";
import test from "node:test";
import { getPhotoUploadFeedback } from "./photo-upload-feedback.ts";

test("getPhotoUploadFeedback returns an analysis message when the photo has AI hints", () => {
  const feedback = getPhotoUploadFeedback({
    analysisHealth: "Wirkt stabil",
    analysisBrood: null,
    analysisVarroa: null,
    analysisIssues: null,
  });

  assert.equal(feedback.title, "Foto gespeichert");
  assert.match(feedback.description, /KI-Einschätzung/i);
});

test("getPhotoUploadFeedback returns a fallback message when no AI result is present", () => {
  const feedback = getPhotoUploadFeedback({
    analysisStatus: "disabled",
    analysisHealth: null,
    analysisBrood: null,
    analysisVarroa: null,
    analysisIssues: null,
  });

  assert.equal(feedback.title, "Foto gespeichert");
  assert.match(feedback.description, /nicht eingerichtet/i);
});

test("getPhotoUploadFeedback explains network problems separately from disabled AI", () => {
  const feedback = getPhotoUploadFeedback({
    analysisStatus: "network-error",
    analysisHealth: null,
    analysisBrood: null,
    analysisVarroa: null,
    analysisIssues: null,
  });

  assert.equal(feedback.title, "Foto gespeichert");
  assert.match(feedback.description, /netz|verbindung/i);
});

test("getPhotoUploadFeedback explains service failures separately from network issues", () => {
  const feedback = getPhotoUploadFeedback({
    analysisStatus: "service-error",
    analysisHealth: null,
    analysisBrood: null,
    analysisVarroa: null,
    analysisIssues: null,
  });

  assert.equal(feedback.title, "Foto gespeichert");
  assert.match(feedback.description, /server|ki-dienst/i);
});
