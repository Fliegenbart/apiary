export type QuickCheckDraft = {
  brood: string;
  queenSeen: string;
  food: string;
  swarmCells: string;
  mood: string;
  note?: string;
};

export type CheckOutcome = {
  tone: "calm" | "watch" | "alert";
  followUpDays: number;
  nextStep: string;
};

export function deriveCheckOutcome(draft: Omit<QuickCheckDraft, "note">): CheckOutcome {
  const needsUrgentFollowUp =
    draft.swarmCells === "mehrere" ||
    draft.food === "knapp" ||
    draft.queenSeen === "unsicher" ||
    draft.brood === "auffällig";

  if (needsUrgentFollowUp) {
    return {
      tone: "alert",
      followUpDays: 2,
      nextStep: "Bitte bald wieder prüfen und in etwa 2 Tagen noch einmal nachsehen.",
    };
  }

  const needsObservation =
    draft.food === "beobachten" ||
    draft.swarmCells === "einzelne" ||
    draft.mood === "nervös" ||
    draft.queenSeen === "nein" ||
    draft.brood === "wenig";

  if (needsObservation) {
    return {
      tone: "watch",
      followUpDays: 4,
      nextStep: "Im Blick behalten und in etwa 4 Tagen eine kurze Nachkontrolle einplanen.",
    };
  }

  return {
    tone: "calm",
    followUpDays: 7,
    nextStep: "Wirkt ruhig. In etwa 7 Tagen reicht meist eine nächste kurze Durchsicht.",
  };
}

export function buildCheckSummary(draft: QuickCheckDraft): string {
  const outcome = deriveCheckOutcome(draft);
  const lines = [
    "Schnellcheck",
    `Brut: ${draft.brood}`,
    `Königin: ${draft.queenSeen}`,
    `Futter: ${draft.food}`,
    `Schwarmzellen: ${draft.swarmCells}`,
    `Stimmung: ${draft.mood}`,
  ];

  const trimmedNote = draft.note?.trim();
  if (trimmedNote) {
    lines.push(`Eigene Notiz: ${trimmedNote}`);
  }

  lines.push(`Nächster Schritt: ${outcome.nextStep}`);
  return lines.join("\n");
}
