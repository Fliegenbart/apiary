import assert from "node:assert/strict";
import test from "node:test";
import { getAuditEntityLabel, getAuditMetadataLines } from "./audit-event-display.ts";

test("getAuditEntityLabel translates internal entity names into readable labels", () => {
  assert.equal(getAuditEntityLabel("invite_link"), "Einladungslink");
  assert.equal(getAuditEntityLabel("photo"), "Foto");
});

test("getAuditMetadataLines hides technical tokens and formats important details", () => {
  const lines = getAuditMetadataLines({
    role: "editor",
    email: "neu@example.com",
    token: "apiary-xyz123",
    aiAnalyzed: false,
    analysisStatus: "disabled",
  });

  assert.deepEqual(lines, [
    "E-Mail: neu@example.com",
    "Rolle: Bearbeiter",
    "KI-Auswertung: keine Auswertung",
    "Analyse-Status: nicht eingerichtet",
  ]);
});
