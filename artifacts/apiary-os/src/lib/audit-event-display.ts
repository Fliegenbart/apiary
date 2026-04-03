type AuditMetadata = Record<string, unknown>;

const roleLabels: Record<string, string> = {
  viewer: "Leser",
  editor: "Bearbeiter",
  admin: "Admin",
  owner: "Besitzer",
};

const analysisStatusLabels: Record<string, string> = {
  success: "fertig",
  disabled: "nicht eingerichtet",
  "network-error": "Verbindungsproblem",
  "service-error": "Serverproblem",
};

const entityLabels: Record<string, string> = {
  hive: "Volk",
  note: "Notiz",
  treatment: "Pflege",
  queen: "Königin",
  photo: "Foto",
  member: "Mitglied",
  invite_link: "Einladungslink",
  user: "Profil",
  session: "Anmeldung",
};

function formatDateLabel(value: unknown) {
  if (typeof value !== "string" || !value) {
    return null;
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("de-DE", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function toText(value: unknown) {
  if (typeof value === "string") {
    return value;
  }

  if (typeof value === "number") {
    return String(value);
  }

  if (typeof value === "boolean") {
    return value ? "Ja" : "Nein";
  }

  return null;
}

export function getAuditEntityLabel(entityType: string) {
  return entityLabels[entityType] ?? entityType.replaceAll("_", " ");
}

export function getAuditMetadataLines(metadata: AuditMetadata) {
  const lines: string[] = [];

  if (typeof metadata.name === "string" && metadata.name) {
    lines.push(`Name: ${metadata.name}`);
  }

  if (typeof metadata.location === "string" && metadata.location) {
    lines.push(`Standort: ${metadata.location}`);
  }

  if (typeof metadata.email === "string" && metadata.email) {
    lines.push(`E-Mail: ${metadata.email}`);
  }

  if (typeof metadata.role === "string" && metadata.role) {
    lines.push(`Rolle: ${roleLabels[metadata.role] ?? metadata.role}`);
  }

  if (typeof metadata.type === "string" && metadata.type) {
    lines.push(`Art: ${metadata.type}`);
  }

  if (typeof metadata.status === "string" && metadata.status) {
    lines.push(`Status: ${metadata.status}`);
  }

  if (typeof metadata.queenName === "string" && metadata.queenName) {
    lines.push(`Königin: ${metadata.queenName}`);
  }

  if (typeof metadata.filename === "string" && metadata.filename) {
    lines.push(`Datei: ${metadata.filename}`);
  }

  if (typeof metadata.aiAnalyzed === "boolean") {
    lines.push(`Einordnung: ${metadata.aiAnalyzed ? "verfügbar" : "nicht vorhanden"}`);
  }

  if (typeof metadata.analysisStatus === "string" && metadata.analysisStatus) {
    lines.push(
      `Analyse-Status: ${analysisStatusLabels[metadata.analysisStatus] ?? metadata.analysisStatus}`,
    );
  }

  const plannedDate = formatDateLabel(metadata.plannedDate);
  if (plannedDate) {
    lines.push(`Geplant für: ${plannedDate}`);
  }

  const completedDate = formatDateLabel(metadata.completedDate);
  if (completedDate) {
    lines.push(`Abgeschlossen: ${completedDate}`);
  }

  for (const [key, value] of Object.entries(metadata)) {
    if (
      key === "name" ||
      key === "location" ||
      key === "email" ||
      key === "role" ||
      key === "type" ||
      key === "status" ||
      key === "queenName" ||
      key === "filename" ||
      key === "aiAnalyzed" ||
      key === "analysisStatus" ||
      key === "plannedDate" ||
      key === "completedDate" ||
      key === "token"
    ) {
      continue;
    }

    const text = toText(value);
    if (text) {
      lines.push(`${key}: ${text}`);
    }
  }

  return lines;
}
