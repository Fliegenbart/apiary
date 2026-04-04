import assert from "node:assert/strict";
import test from "node:test";
import { fetchLiveConditions } from "./live-weather";

test("fetchLiveConditions maps Open-Meteo data into app conditions", async () => {
  const calls: string[] = [];
  const fetchStub = async (input: URL | RequestInfo) => {
    const url = String(input);
    calls.push(url);

    if (url.includes("geocoding-api.open-meteo.com")) {
      return {
        ok: true,
        json: async () => ({
          results: [
            {
              name: "Berlin",
              latitude: 52.52,
              longitude: 13.41,
            },
          ],
        }),
      } as Response;
    }

    return {
      ok: true,
      json: async () => ({
        current: {
          temperature_2m: 21.4,
          relative_humidity_2m: 63,
          wind_speed_10m: 11.8,
          weather_code: 1,
        },
        daily: {
          time: [
            "2026-04-04",
            "2026-04-05",
            "2026-04-06",
            "2026-04-07",
            "2026-04-08",
          ],
          temperature_2m_max: [22, 20, 18, 19, 21],
          temperature_2m_min: [10, 9, 8, 9, 10],
          weather_code: [1, 2, 61, 3, 0],
        },
      }),
    } as Response;
  };

  const conditions = await fetchLiveConditions({
    locationQuery: "Berlin",
    fetchImpl: fetchStub,
  });

  assert.ok(conditions);
  assert.equal(conditions.temperature, 21);
  assert.equal(conditions.humidity, 63);
  assert.equal(conditions.windSpeed, 12);
  assert.equal(conditions.description, "Leicht bewölkt");
  assert.equal(conditions.forecast.length, 4);
  assert.equal(conditions.forecast[0]?.day.length > 0, true);
  assert.equal(calls.length, 2);
});

test("fetchLiveConditions returns null when geocoding finds no location", async () => {
  const fetchStub = async () =>
    ({
      ok: true,
      json: async () => ({ results: [] }),
    }) as Response;

  const conditions = await fetchLiveConditions({
    locationQuery: "Unbekannter Ort",
    fetchImpl: fetchStub,
  });

  assert.equal(conditions, null);
});

