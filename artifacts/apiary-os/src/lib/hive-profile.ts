export const SITE_TYPE_OPTIONS = [
  "Dach",
  "Innenhof",
  "Garten",
  "Gemeinschaftsfläche",
  "Sonstiges",
] as const;

export const HIVE_STRENGTH_OPTIONS = ["Stark", "Mittel", "Schwach"] as const;

export const HIVE_STATUS_OPTIONS = ["Aktiv", "Ruhig", "Beobachten"] as const;

export const SITE_ACCESS_OPTIONS = ["Leicht", "Mittel", "Schwierig"] as const;

export const INSPECTION_SPACE_OPTIONS = ["Genug Platz", "Knapp", "Kritisch"] as const;

export const FLIGHT_PATH_OPTIONS = [
  "Frei",
  "Richtung Laufweg",
  "Richtung Fenster",
  "Unklar",
] as const;

export const HEAT_RISK_OPTIONS = ["Niedrig", "Mittel", "Hoch"] as const;

export const NEIGHBORHOOD_KIND_OPTIONS = [
  { value: "info", label: "Info" },
  { value: "concern", label: "Rückfrage" },
  { value: "incident", label: "Vorfall" },
] as const;

export function getNeighborhoodKindLabel(kind: string) {
  return (
    NEIGHBORHOOD_KIND_OPTIONS.find((entry) => entry.value === kind)?.label ?? "Eintrag"
  );
}

export function getNeighborhoodKindVariant(kind: string) {
  if (kind === "incident") return "danger" as const;
  if (kind === "concern") return "warning" as const;
  return "sage" as const;
}
