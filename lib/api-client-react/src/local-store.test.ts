import assert from "node:assert/strict";
import test from "node:test";
import { createLocalHive, registerLocalUser } from "./local-store";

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
    publicCardEnabled: true,
    publicCardTitle: "Bienen auf dem Dach",
    publicCardBody: "Sanftes Stadtvolk mit ruhigem Flugkorridor",
  } as any);

  assert.equal((hive as any).siteType, "Dach");
  assert.equal((hive as any).sunExposure, "Südost mit Morgenlicht");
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
    publicCardEnabled: true,
  });

  assert.equal(updated.siteType, "Innenhof");
  assert.equal(updated.windProtection, "Hohe Mauer und Kletterpflanzen");
  assert.equal(updated.publicCardEnabled, true);
});
