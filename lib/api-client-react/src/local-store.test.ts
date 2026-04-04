import assert from "node:assert/strict";
import test from "node:test";
import {
  createLocalHive,
  createLocalNote,
  getLocalHive,
  listLocalTreatments,
  registerLocalUser,
} from "./local-store";

test("createLocalHive starts new hives without invented sensor values", async () => {
  await registerLocalUser({
    name: "Test Imker",
    email: `test-${Date.now()}@example.com`,
    password: "geheim123",
  });

  const hive = await createLocalHive({
    name: "Volk Nord",
    location: "Lehrbienenstand",
  });

  assert.equal(hive.weight, null);
  assert.equal(hive.temperature, null);
  assert.equal(hive.humidity, null);
});

test("createLocalHive keeps the urban site profile fields for SummSumm", async () => {
  await registerLocalUser({
    name: "Urban Imkerin",
    email: `urban-${Date.now()}@example.com`,
    password: "geheim123",
  });

  const hive = await createLocalHive({
    name: "Dach West",
    location: "Prenzlauer Berg",
    siteType: "Dach",
    sunExposure: "Südost mit Morgenlicht",
    windProtection: "Brüstung und Kräuterkästen",
    waterSource: "Schale auf der Dachterrasse",
    sensitiveArea: "Innenhof mit Nachbarn",
    neighborNotes: "Aushang im Treppenhaus wurde gut aufgenommen",
    siteDescription: "Ruhiger Dachrand neben Tomaten und Lavendel",
    siteAccess: "Schwierig",
    inspectionSpace: "Kritisch",
    flightPath: "Richtung Laufweg",
    heatRisk: "Hoch",
    siteSketch: "Leiter links, Prüfbereich neben der Mauer.",
    publicCardEnabled: true,
    publicCardTitle: "Bienen auf dem Dach",
    publicCardBody: "Sanftes Stadtvolk mit ruhigem Flugkorridor",
  } as any);

  assert.equal((hive as any).siteType, "Dach");
  assert.equal((hive as any).sunExposure, "Südost mit Morgenlicht");
  assert.equal((hive as any).siteAccess, "Schwierig");
  assert.equal((hive as any).inspectionSpace, "Kritisch");
  assert.equal((hive as any).flightPath, "Richtung Laufweg");
  assert.equal((hive as any).heatRisk, "Hoch");
  assert.equal((hive as any).siteSketch, "Leiter links, Prüfbereich neben der Mauer.");
  assert.equal((hive as any).publicCardEnabled, true);
  assert.equal((hive as any).publicCardTitle, "Bienen auf dem Dach");
});

test("SummSumm can create and list neighborhood logs in reverse chronological order", async () => {
  const store = await import("./local-store");

  await registerLocalUser({
    name: "Kiez Imker",
    email: `kiez-${Date.now()}@example.com`,
    password: "geheim123",
  });

  const hive = await createLocalHive({
    name: "Hofgarten",
    location: "Neukölln",
  });

  assert.equal(typeof (store as any).createLocalNeighborhoodLog, "function");
  assert.equal(typeof (store as any).listLocalNeighborhoodLogs, "function");

  const first = await (store as any).createLocalNeighborhoodLog(hive.id, {
    kind: "info",
    title: "Kurze Info fürs Haus",
    content: "Aushang zur Schwarmzeit aufgehängt.",
  });

  const second = await (store as any).createLocalNeighborhoodLog(hive.id, {
    kind: "concern",
    title: "Rückfrage vom Nachbarn",
    content: "Bitte Flugbahn am Fenster im Blick behalten.",
  });

  const logs = await (store as any).listLocalNeighborhoodLogs(hive.id);

  assert.equal(logs.length >= 2, true);
  assert.equal(logs[0].id, second.id);
  assert.equal(logs[1].id, first.id);
  assert.equal(logs[0].kind, "concern");
});

test("updateLocalHive can refine the site profile after the hive was created", async () => {
  const store = await import("./local-store");

  await registerLocalUser({
    name: "Standort Pflege",
    email: `profil-${Date.now()}@example.com`,
    password: "geheim123",
  });

  const hive = await createLocalHive({
    name: "Innenhof Süd",
    location: "Friedrichshain",
  });

  assert.equal(typeof (store as any).updateLocalHive, "function");

  const updated = await (store as any).updateLocalHive(hive.id, {
    siteType: "Innenhof",
    windProtection: "Hohe Mauer und Kletterpflanzen",
    siteAccess: "Mittel",
    inspectionSpace: "Genug Platz",
    flightPath: "Frei",
    heatRisk: "Mittel",
    publicCardEnabled: true,
  });

  assert.equal(updated.siteType, "Innenhof");
  assert.equal(updated.windProtection, "Hohe Mauer und Kletterpflanzen");
  assert.equal((updated as any).siteAccess, "Mittel");
  assert.equal((updated as any).inspectionSpace, "Genug Platz");
  assert.equal((updated as any).flightPath, "Frei");
  assert.equal((updated as any).heatRisk, "Mittel");
  assert.equal(updated.publicCardEnabled, true);
});

test("registerLocalUser does not keep the plaintext password in localStorage", async () => {
  const storage = new Map<string, string>();
  (globalThis as any).window = {
    localStorage: {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => {
        storage.set(key, value);
      },
      removeItem: (key: string) => {
        storage.delete(key);
      },
    },
  };

  await registerLocalUser({
    name: "Sicher Lokal",
    email: `secure-${Date.now()}@example.com`,
    password: "geheim123",
  });

  const rawState = storage.get("apiary-os.local-state.v2");
  assert.equal(typeof rawState, "string");
  assert.equal(rawState?.includes('"password":"geheim123"'), false);
});

test("createLocalNote marks the hive as inspected when a quick check is saved", async () => {
  await registerLocalUser({
    name: "Check Nutzer",
    email: `check-${Date.now()}@example.com`,
    password: "geheim123",
  });

  const hive = await createLocalHive({
    name: "Volk Check",
    location: "Berlin Mitte",
  });

  assert.equal(hive.lastInspection ?? null, null);

  await createLocalNote(hive.id, {
    type: "Check",
    content: "Brut unauffällig. Königin gesehen.",
  });

  const updatedHive = await getLocalHive(hive.id);
  assert.equal(typeof updatedHive?.lastInspection, "string");
});

test("SummSumm can create a follow-up treatment after a quick check", async () => {
  const store = await import("./local-store");

  await registerLocalUser({
    name: "Pflege Nutzer",
    email: `treatment-${Date.now()}@example.com`,
    password: "geheim123",
  });

  const hive = await createLocalHive({
    name: "Volk Pflege",
    location: "Dachgarten",
  });

  assert.equal(typeof (store as any).createLocalTreatment, "function");

  const treatment = await (store as any).createLocalTreatment(hive.id, {
    type: "Nachkontrolle",
    status: "Geplant",
    plannedDate: new Date("2026-04-10T09:00:00.000Z"),
    notes: "Bitte Schwarmzellen und Futter erneut prüfen.",
  });

  const treatments = await listLocalTreatments();

  assert.equal(treatment.hiveId, hive.id);
  assert.equal(treatment.type, "Nachkontrolle");
  assert.equal(treatments.some((entry) => entry.id === treatment.id), true);
});
