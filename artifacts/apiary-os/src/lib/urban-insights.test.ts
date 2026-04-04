import assert from "node:assert/strict";
import test from "node:test";
import {
  deriveMicroclimateStatus,
  deriveUrbanSiteProfile,
  deriveUrbanSwarmAlert,
} from "./urban-insights";

test("deriveUrbanSiteProfile marks sensitive roof sites as high urban risk", () => {
  const profile = deriveUrbanSiteProfile({
    siteType: "Dach",
    sensitiveArea: "Innenhof mit Kita",
    flightPath: "Richtung Laufweg",
    siteAccess: "Schwierig",
    inspectionSpace: "Kritisch",
    heatRisk: "Hoch",
  });

  assert.equal(profile.level, "high");
  assert.match(profile.summary, /Laufweg|sensibel/i);
  assert.equal(profile.flags.length >= 3, true);
});

test("deriveMicroclimateStatus warns about hot roof locations on warm days", () => {
  const microclimate = deriveMicroclimateStatus(
    {
      siteType: "Dach",
      sunExposure: "ganztägig",
      heatRisk: "Hoch",
      waterSource: null,
    },
    {
      temperature: 31,
      windSpeed: 9,
    },
  );

  assert.equal(microclimate.level, "high");
  assert.match(microclimate.summary, /Hitze|Wasser/i);
});

test("deriveUrbanSwarmAlert escalates when swarm signs meet a sensitive city site", () => {
  const swarm = deriveUrbanSwarmAlert({
    hive: {
      strength: "Stark",
      sensitiveArea: "Bürohof",
      flightPath: "Richtung Fenster",
      lastInspection: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
    },
    check: {
      swarmCells: "mehrere",
      mood: "sehr aktiv",
    },
  });

  assert.equal(swarm.level, "red");
  assert.equal(swarm.followUpDays, 1);
  assert.match(swarm.message, /48 Stunden|sensibel|Schwarm/i);
});
