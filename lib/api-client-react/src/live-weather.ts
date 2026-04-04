import type { Conditions } from "./generated/api.schemas";

type FetchLike = typeof fetch;

type WeatherCodePresentation = {
  description: string;
  icon: string;
};

type GeocodingResult = {
  latitude: number;
  longitude: number;
  name?: string;
};

type FetchLiveConditionsInput = {
  locationQuery: string;
  fetchImpl?: FetchLike;
  now?: Date;
};

function getWeatherCodePresentation(code: number): WeatherCodePresentation {
  if (code === 0) return { description: "Klar", icon: "sun" };
  if (code === 1) return { description: "Leicht bewölkt", icon: "sun" };
  if (code === 2) return { description: "Teilweise bewölkt", icon: "cloud-sun" };
  if (code === 3) return { description: "Bewölkt", icon: "cloud" };
  if (code === 45 || code === 48) return { description: "Neblig", icon: "cloud" };
  if ([51, 53, 55, 56, 57].includes(code)) return { description: "Nieselregen", icon: "cloud-rain" };
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
    return { description: "Regnerisch", icon: "cloud-rain" };
  }
  if ([71, 73, 75, 77, 85, 86].includes(code)) return { description: "Schneefall", icon: "cloud" };
  if ([95, 96, 99].includes(code)) return { description: "Gewitter", icon: "cloud-rain" };
  return { description: "Wechselhaft", icon: "cloud-sun" };
}

function buildNectarFlow(now: Date, temperature: number, weatherCode: number) {
  const month = now.getMonth();
  const rainy = [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(weatherCode);
  const spring = month >= 2 && month <= 4;
  const summer = month >= 5 && month <= 7;
  const autumn = month >= 8 && month <= 10;

  if (spring) return temperature >= 15 && !rainy ? "Anlaufend" : "Vorsichtig anlaufend";
  if (summer) return temperature >= 18 && !rainy ? "Stark" : "Mittel";
  if (autumn) return rainy ? "Schwach" : "Abnehmend";
  return "Kaum";
}

function buildRecommendation(temperature: number, windSpeed: number, weatherCode: number) {
  if (windSpeed >= 20) {
    return "Heute besser nur kurz öffnen. Der Wind ist für längere Durchsichten eher unruhig.";
  }

  if ([61, 63, 65, 80, 81, 82, 95, 96, 99].includes(weatherCode)) {
    return "Heute lieber nur beobachten. Regen oder Gewitter machen Durchsichten unnötig stressig.";
  }

  if (temperature >= 18) {
    return "Gute Bedingungen für Flug und kurze Durchsichten. Arbeite trotzdem ruhig und knapp am Volk.";
  }

  if (temperature >= 12) {
    return "Für einen kurzen Blick reicht es oft. Öffne das Volk nur kurz und halte Wärmeverluste klein.";
  }

  return "Heute eher nur von außen beobachten. Für längere Arbeiten ist es noch zu kühl.";
}

async function fetchJson<T>(url: URL, fetchImpl: FetchLike): Promise<T> {
  const response = await fetchImpl(url);

  if (!response.ok) {
    throw new Error(`Live-Wetter konnte nicht geladen werden (${response.status}).`);
  }

  return response.json() as Promise<T>;
}

async function geocodeLocation(locationQuery: string, fetchImpl: FetchLike): Promise<GeocodingResult | null> {
  const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
  url.searchParams.set("name", locationQuery);
  url.searchParams.set("count", "1");
  url.searchParams.set("language", "de");
  url.searchParams.set("format", "json");

  const data = await fetchJson<{ results?: GeocodingResult[] }>(url, fetchImpl);
  return data.results?.[0] ?? null;
}

export function buildSeasonalFallbackConditions(now = new Date()): Conditions {
  const month = now.getMonth();
  const spring = month >= 2 && month <= 4;
  const summer = month >= 5 && month <= 7;
  const autumn = month >= 8 && month <= 10;

  const description = spring
    ? "Mild und freundlich"
    : summer
      ? "Warm und aktiv"
      : autumn
        ? "Kühl und ruhig"
        : "Frisch und klar";

  const temperature = spring ? 16 : summer ? 24 : autumn ? 13 : 7;
  const humidity = spring ? 61 : summer ? 54 : autumn ? 70 : 79;
  const windSpeed = spring ? 11 : summer ? 8 : autumn ? 14 : 10;
  const nectarFlow = spring ? "Anlaufend" : summer ? "Stark" : autumn ? "Abnehmend" : "Kaum";
  const recommendation = spring
    ? "Live-Wetter war gerade nicht erreichbar. Nutze als Richtwert das ruhige Frühlingswetter für eine kurze Durchsicht."
    : summer
      ? "Live-Wetter war gerade nicht erreichbar. Plane im Sommer lieber nur kurze Arbeiten direkt am Volk."
      : autumn
        ? "Live-Wetter war gerade nicht erreichbar. Prüfe Vorräte und dokumentiere den Zustand des Volkes."
        : "Live-Wetter war gerade nicht erreichbar. Beobachte heute lieber nur kurz von außen.";

  const forecast = Array.from({ length: 4 }, (_, index) => {
    const day = new Date(now);
    day.setDate(now.getDate() + index + 1);
    const tempShift = index % 2 === 0 ? 1 : -1;

    return {
      day: new Intl.DateTimeFormat("de-DE", { weekday: "short" }).format(day),
      tempHigh: temperature + tempShift + (index === 2 ? 2 : 0),
      tempLow: Math.max(2, temperature - 6 + tempShift),
      description,
      icon: index % 3 === 0 ? "sun" : index % 3 === 1 ? "cloud" : "rain",
    };
  });

  return {
    temperature,
    humidity,
    windSpeed,
    description,
    forecast,
    nectarFlow,
    recommendation,
  };
}

export async function fetchLiveConditions({
  locationQuery,
  fetchImpl = fetch,
  now = new Date(),
}: FetchLiveConditionsInput): Promise<Conditions | null> {
  const trimmedQuery = locationQuery.trim();
  if (!trimmedQuery) return null;

  const location = await geocodeLocation(trimmedQuery, fetchImpl);
  if (!location) return null;

  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", String(location.latitude));
  url.searchParams.set("longitude", String(location.longitude));
  url.searchParams.set(
    "current",
    "temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code",
  );
  url.searchParams.set("daily", "weather_code,temperature_2m_max,temperature_2m_min");
  url.searchParams.set("forecast_days", "5");
  url.searchParams.set("timezone", "auto");

  const data = await fetchJson<{
    current?: {
      temperature_2m?: number;
      relative_humidity_2m?: number;
      wind_speed_10m?: number;
      weather_code?: number;
    };
    daily?: {
      time?: string[];
      temperature_2m_max?: number[];
      temperature_2m_min?: number[];
      weather_code?: number[];
    };
  }>(url, fetchImpl);

  if (!data.current || !data.daily) {
    return null;
  }

  const weatherCode = data.current.weather_code ?? 0;
  const currentPresentation = getWeatherCodePresentation(weatherCode);
  const forecast = (data.daily.time ?? [])
    .slice(1, 5)
    .map((date, index) => {
      const code = data.daily?.weather_code?.[index + 1] ?? weatherCode;
      const presentation = getWeatherCodePresentation(code);
      return {
        day: new Intl.DateTimeFormat("de-DE", { weekday: "short" }).format(new Date(date)),
        tempHigh: Math.round(data.daily?.temperature_2m_max?.[index + 1] ?? data.current?.temperature_2m ?? 0),
        tempLow: Math.round(data.daily?.temperature_2m_min?.[index + 1] ?? data.current?.temperature_2m ?? 0),
        description: presentation.description,
        icon: presentation.icon,
      };
    });

  return {
    temperature: Math.round(data.current.temperature_2m ?? 0),
    humidity: Math.round(data.current.relative_humidity_2m ?? 0),
    windSpeed: Math.round(data.current.wind_speed_10m ?? 0),
    description: currentPresentation.description,
    forecast,
    nectarFlow: buildNectarFlow(now, data.current.temperature_2m ?? 0, weatherCode),
    recommendation: buildRecommendation(
      data.current.temperature_2m ?? 0,
      data.current.wind_speed_10m ?? 0,
      weatherCode,
    ),
  };
}

