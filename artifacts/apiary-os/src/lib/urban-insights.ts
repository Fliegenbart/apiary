export type UrbanHiveSnapshot = {
  name?: string | null;
  strength?: string | null;
  lastInspection?: string | null;
  siteType?: string | null;
  sunExposure?: string | null;
  windProtection?: string | null;
  waterSource?: string | null;
  sensitiveArea?: string | null;
  siteAccess?: string | null;
  inspectionSpace?: string | null;
  flightPath?: string | null;
  heatRisk?: string | null;
  siteSketch?: string | null;
};

export type UrbanWeatherSnapshot = {
  temperature?: number | null;
  windSpeed?: number | null;
};

export type UrbanSiteProfile = {
  level: "low" | "medium" | "high";
  title: string;
  summary: string;
  flags: string[];
};

export type MicroclimateStatus = {
  level: "low" | "medium" | "high";
  summary: string;
};

export type SwarmAlert = {
  level: "green" | "yellow" | "red";
  followUpDays: number;
  title: string;
  message: string;
};

function containsAny(value: string | null | undefined, needles: string[]) {
  const text = value?.toLowerCase() ?? "";
  return needles.some((needle) => text.includes(needle));
}

export function deriveUrbanSiteProfile(hive: UrbanHiveSnapshot): UrbanSiteProfile {
  const flags: string[] = [];
  let score = 0;

  if (hive.siteType === "Dach") {
    score += 1;
    flags.push("Dachstandort");
  }

  if (hive.sensitiveArea) {
    score += 2;
    flags.push("Sensible Umgebung");
  }

  if (containsAny(hive.flightPath, ["laufweg", "fenster"])) {
    score += 2;
    flags.push("Flugweg sensibel");
  }

  if (hive.siteAccess === "Schwierig") {
    score += 1;
    flags.push("Zugang eng");
  }

  if (hive.inspectionSpace === "Kritisch") {
    score += 1;
    flags.push("Prüffläche knapp");
  }

  if (hive.heatRisk === "Hoch") {
    score += 1;
    flags.push("Hitzestress");
  }

  if (!hive.waterSource) {
    score += 1;
    flags.push("Wasser prüfen");
  }

  if (score >= 5) {
    return {
      level: "high",
      title: "Urban sensibel",
      summary:
        flags.length > 0
          ? `Dieser Standort braucht besondere Aufmerksamkeit: ${flags.slice(0, 3).join(", ")}.`
          : "Dieser Standort braucht besondere Aufmerksamkeit.",
      flags,
    };
  }

  if (score >= 2) {
    return {
      level: "medium",
      title: "Urban aufmerksam",
      summary:
        flags.length > 0
          ? `Hier lohnt sich ein genauer Blick auf ${flags.slice(0, 2).join(" und ")}.`
          : "Hier lohnt sich ein genauer Blick auf den Standort.",
      flags,
    };
  }

  return {
    level: "low",
    title: "Urban ruhig",
    summary: "Der Standort wirkt aktuell gut beherrschbar und alltagstauglich.",
    flags,
  };
}

export function deriveMicroclimateStatus(
  hive: UrbanHiveSnapshot,
  weather: UrbanWeatherSnapshot,
): MicroclimateStatus {
  let heatScore = 0;
  const notes: string[] = [];

  if (hive.siteType === "Dach") heatScore += 1;
  if (hive.heatRisk === "Hoch") heatScore += 2;
  if (hive.heatRisk === "Mittel") heatScore += 1;
  if (containsAny(hive.sunExposure, ["ganztägig", "mittag"])) heatScore += 1;
  if ((weather.temperature ?? 0) >= 29) heatScore += 2;
  else if ((weather.temperature ?? 0) >= 24) heatScore += 1;

  if ((weather.windSpeed ?? 0) >= 20 && !containsAny(hive.windProtection, ["gut", "brüstung", "mauer", "hecke"])) {
    notes.push("Wind heute im Blick behalten");
  }

  if (!hive.waterSource && heatScore >= 3) {
    notes.push("Wasser am Standort prüfen");
  }

  if (heatScore >= 4) {
    return {
      level: "high",
      summary:
        notes.length > 0
          ? `Heute erhöhte Hitzebelastung. ${notes.join(". ")}.`
          : "Heute erhöhte Hitzebelastung am Standort.",
    };
  }

  if (heatScore >= 2 || notes.length > 0) {
    return {
      level: "medium",
      summary:
        notes.length > 0
          ? `Heute etwas auf das Mikroklima achten. ${notes.join(". ")}.`
          : "Heute etwas auf Hitze und Wind am Standort achten.",
    };
  }

  return {
    level: "low",
    summary: "Mikroklima heute eher ruhig. Kurze Arbeiten am Standort wirken unkritisch.",
  };
}

export function deriveUrbanSwarmAlert(input: {
  hive: UrbanHiveSnapshot;
  check: {
    swarmCells?: string | null;
    mood?: string | null;
  };
}): SwarmAlert {
  let score = 0;
  const sensitiveSite =
    Boolean(input.hive.sensitiveArea) || containsAny(input.hive.flightPath, ["laufweg", "fenster"]);

  if (input.check.swarmCells === "mehrere") score += 3;
  else if (input.check.swarmCells === "einzelne") score += 1;

  if (input.check.mood === "sehr aktiv") score += 2;
  else if (input.check.mood === "nervös") score += 1;

  if (input.hive.strength === "Stark") score += 1;

  if (input.hive.lastInspection) {
    const ageDays =
      (Date.now() - new Date(input.hive.lastInspection).getTime()) / (24 * 60 * 60 * 1000);
    if (ageDays >= 7) score += 1;
  }

  if (sensitiveSite) score += 2;

  if (score >= 5) {
    return {
      level: "red",
      followUpDays: 1,
      title: "Urban kritisch",
      message:
        "Schwarmzeichen treffen auf einen sensiblen Stadtstandort. Bitte möglichst innerhalb der nächsten 48 Stunden prüfen.",
    };
  }

  if (score >= 3) {
    return {
      level: "yellow",
      followUpDays: 2,
      title: "Bald wieder prüfen",
      message:
        "Es gibt erste Schwarmanzeichen. Plane eine kurze Nachkontrolle in den nächsten 2 Tagen ein.",
    };
  }

  return {
    level: "green",
    followUpDays: 4,
    title: "Aktuell ruhig",
    message: "Im Moment wirkt die Schwarmlage ruhig. Eine normale kurze Nachkontrolle reicht.",
  };
}
