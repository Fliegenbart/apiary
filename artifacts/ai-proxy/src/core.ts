declare const process: {
  env: Record<string, string | undefined>;
};

declare function fetch(
  input: string,
  init?: {
    method?: string;
    headers?: Record<string, string>;
    body?: string;
  },
): Promise<{
  ok: boolean;
  json(): Promise<unknown>;
}>;

export type AnalyzePhotoBody = {
  imageDataUrl?: unknown;
  hiveName?: unknown;
  hiveLocation?: unknown;
};

export const DEFAULT_ALLOWED_ORIGINS = [
  "capacitor://localhost",
  "ionic://localhost",
  "http://127.0.0.1:4173",
  "http://localhost:4173",
];

export function parseAllowedOrigins(value: string | undefined) {
  const configured = value
    ?.split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);

  return new Set([...(configured ?? []), ...DEFAULT_ALLOWED_ORIGINS]);
}

function getOutputText(payload: unknown): string {
  if (!payload || typeof payload !== "object") {
    return "";
  }

  const record = payload as {
    output_text?: unknown;
    output?: Array<{
      content?: Array<{ text?: unknown }>;
    }>;
  };

  if (typeof record.output_text === "string") {
    return record.output_text;
  }

  if (!Array.isArray(record.output)) {
    return "";
  }

  for (const item of record.output) {
    if (!Array.isArray(item.content)) continue;

    for (const content of item.content) {
      if (typeof content.text === "string") {
        return content.text;
      }
    }
  }

  return "";
}

function parseJsonObject(rawText: string): Record<string, unknown> | null {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return null;
  }

  const candidates = [trimmed];
  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");

  if (firstBrace >= 0 && lastBrace > firstBrace) {
    candidates.push(trimmed.slice(firstBrace, lastBrace + 1));
  }

  for (const candidate of candidates) {
    try {
      const parsed = JSON.parse(candidate);
      if (parsed && typeof parsed === "object") {
        return parsed as Record<string, unknown>;
      }
    } catch {
      // We try the next candidate below.
    }
  }

  return null;
}

function readString(value: unknown, fallback: string) {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function readConfidence(value: unknown) {
  if (typeof value !== "number" || Number.isNaN(value)) {
    return 0.6;
  }

  return Math.max(0, Math.min(1, value));
}

export function getVisionModel() {
  return process.env.OPENAI_VISION_MODEL?.trim() || "gpt-4.1-mini";
}

export function getHealthPayload() {
  return {
    status: "ok",
    model: getVisionModel(),
    configured: Boolean(process.env.OPENAI_API_KEY?.trim()),
    protected: true,
  };
}

export async function analyzePhoto(
  apiKey: string,
  model: string,
  body: AnalyzePhotoBody,
) {
  const imageDataUrl = typeof body.imageDataUrl === "string" ? body.imageDataUrl : "";
  const hiveName = typeof body.hiveName === "string" ? body.hiveName : "";
  const hiveLocation = typeof body.hiveLocation === "string" ? body.hiveLocation : "";

  if (!imageDataUrl.startsWith("data:image/")) {
    throw new Error("Es wurde kein gueltiges Bild uebertragen.");
  }

  const prompt = [
    "Du analysierst ein Bienenstock- oder Wabenfoto fuer Imker.",
    "Gib nur vorsichtige Hinweise und keine endgueltige Diagnose.",
    "Suche nach Anzeichen fuer Brutbild, Volksstaerke, Varroa und offensichtliche Auffaelligkeiten.",
    "Wenn etwas nicht sicher erkennbar ist, sage das offen.",
    "Antworte ausschliesslich als JSON mit diesen Feldern:",
    '{ "health": string, "brood": string, "varroa": string, "issues": string, "confidence": number }',
    "Nutze kurze deutsche Formulierungen.",
    hiveName ? `Volk: ${hiveName}` : "",
    hiveLocation ? `Standort: ${hiveLocation}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const openAiResponse = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      input: [
        {
          role: "user",
          content: [
            { type: "input_text", text: prompt },
            { type: "input_image", image_url: imageDataUrl },
          ],
        },
      ],
      max_output_tokens: 320,
    }),
  });

  const payload = await openAiResponse.json().catch(() => null);

  if (!openAiResponse.ok) {
    const message =
      payload && typeof payload === "object" && "error" in payload
        ? JSON.stringify((payload as Record<string, unknown>).error)
        : "Die OpenAI-Anfrage ist fehlgeschlagen.";
    throw new Error(message);
  }

  const rawText = getOutputText(payload);
  const parsed = parseJsonObject(rawText);

  if (!parsed) {
    throw new Error("Die KI-Antwort konnte nicht als JSON gelesen werden.");
  }

  return {
    health: readString(parsed.health, "Nicht sicher einschaetzbar"),
    brood: readString(parsed.brood, "Keine klare Aussage"),
    varroa: readString(parsed.varroa, "Nicht sicher erkennbar"),
    issues: readString(parsed.issues, "Keine klaren Auffaelligkeiten"),
    confidence: readConfidence(parsed.confidence),
  };
}
