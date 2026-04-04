import type {
  AuthUser,
  BusinessOverview,
  Conditions,
  CreateHiveBody,
  CreateInviteLinkBody,
  CreateNeighborhoodLogBody,
  CreateNoteBody,
  CreateTreatmentBody,
  Hive,
  HiveMember,
  InviteLink,
  InviteMemberBody,
  LearnItem,
  LoginBody,
  MessageResponse,
  NeighborhoodLog,
  Note,
  Photo,
  ProductStat,
  QueenRecord,
  RegisterBody,
  SaleRecord,
  Treatment,
  UpdateHiveBody,
  UpdateTreatmentBody,
  UploadVoiceNoteBody,
  UploadPhotoBody,
  VoiceNote,
} from "./generated/api.schemas";
import {
  createPhotoAssetKey,
  hydratePhotoUrls,
  persistPhotoAsset,
  preferredPhotoAssetStore,
} from "./photo-asset-store";

export type HiveAuditEvent = {
  id: number;
  hiveId: number | null;
  actorUserId: number | null;
  actorName: string | null;
  actorEmail: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  metadata: Record<string, unknown>;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
};

type LocalUser = AuthUser & {
  passwordHash: string;
  createdAt: string;
};

type PersistedLocalUser = Partial<LocalUser> & {
  password?: string;
};

type IdBucket =
  | "user"
  | "hive"
  | "member"
  | "note"
  | "treatment"
  | "queen"
  | "photo"
  | "voiceNote"
  | "inviteLink"
  | "audit"
  | "sale"
  | "neighborhoodLog";

type LocalState = {
  users: LocalUser[];
  sessionUserId: number | null;
  hives: Array<Hive & { createdAt: string; lastInspection?: string | null }>;
  members: Array<HiveMember & { createdAt: string }>;
  notes: Array<Note & { createdAt: string }>;
  treatments: Array<Treatment & { createdAt: string; plannedDate: string; completedDate?: string | null }>;
  queenHistory: Array<QueenRecord & { createdAt: string; introduced: string }>;
  photos: LocalPhoto[];
  voiceNotes: LocalVoiceNote[];
  inviteLinks: Array<InviteLink & { createdAt: string; expiresAt: string }>;
  sales: Array<SaleRecord & { date: string }>;
  neighborhoodLogs: Array<NeighborhoodLog & { createdAt: string }>;
  auditEvents: HiveAuditEvent[];
  nextIds: Record<IdBucket, number>;
};

type AuditInput = {
  action: string;
  entityType: string;
  entityId?: string | number | null;
  actorUserId?: number | null;
  hiveId?: number | null;
  metadata?: Record<string, unknown>;
};

type PhotoAnalysis = {
  health?: string | null;
  brood?: string | null;
  varroa?: string | null;
  issues?: string | null;
  confidence?: number | null;
};

export type LocalPhotoAnalysisStatus =
  | "success"
  | "disabled"
  | "network-error"
  | "service-error";

export type LocalPhoto = Photo & {
  createdAt: string;
  storageKey?: string | null;
  analysisStatus?: LocalPhotoAnalysisStatus | null;
  analysisError?: string | null;
};

export type LocalVoiceNote = VoiceNote & {
  createdAt: string;
  storageKey?: string | null;
};

const STORAGE_KEY = "apiary-os.local-state.v2";

const DEFAULT_LEARN_CONTENT: LearnItem[] = [
  {
    id: 1,
    title: "Frühjahrsdurchsicht ohne Hektik",
    category: "Durchsicht",
    season: "Frühling",
    icon: "sprout",
    content:
      "Öffne das Volk nur kurz, prüfe Futter, Brutbild und Weiselrichtigkeit. Halte dir vorher bereit, was du brauchst, damit die Bienen nicht lange offen stehen.",
  },
  {
    id: 2,
    title: "Varroa früh erkennen",
    category: "Gesundheit",
    season: "Sommer",
    icon: "sun",
    content:
      "Nutze regelmäßige Kontrollen mit Windel oder Auswaschprobe. So erkennst du früh, ob ein Volk Unterstützung braucht, statt erst bei sichtbaren Schäden zu reagieren.",
  },
  {
    id: 3,
    title: "Waben sauber dokumentieren",
    category: "Dokumentation",
    season: "Ganzjährig",
    icon: "book",
    content:
      "Notiere kurz, was du gesehen hast: Brut, Futter, Stimmung, Königin, Auffälligkeiten. Schon zwei klare Sätze helfen dir beim nächsten Besuch deutlich mehr als lange Erinnerungsversuche.",
  },
  {
    id: 4,
    title: "Vor dem Winter Reserve prüfen",
    category: "Winter",
    season: "Herbst",
    icon: "snow",
    content:
      "Kontrolliere Futtervorräte rechtzeitig und dokumentiere, ob schwächere Völker Unterstützung brauchen. Lieber früh ruhig handeln als später im Kälteeinbruch reagieren müssen.",
  },
];

function createEmptyState(): LocalState {
  return {
    users: [],
    sessionUserId: null,
    hives: [],
    members: [],
    notes: [],
    treatments: [],
    queenHistory: [],
    photos: [],
    voiceNotes: [],
    inviteLinks: [],
    sales: [],
    neighborhoodLogs: [],
    auditEvents: [],
    nextIds: {
      user: 1,
      hive: 1,
      member: 1,
      note: 1,
      treatment: 1,
      queen: 1,
      photo: 1,
      voiceNote: 1,
      inviteLink: 1,
      audit: 1,
      sale: 1,
      neighborhoodLog: 1,
    },
  };
}

let memoryState = createEmptyState();

function cloneValue<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function getWebCrypto(): Crypto {
  const cryptoApi = globalThis.crypto;
  if (!cryptoApi?.subtle) {
    throw new Error("Sichere lokale Speicherung ist auf diesem Gerät nicht verfügbar.");
  }

  return cryptoApi;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function hexToBytes(hex: string): Uint8Array {
  const normalized = hex.trim();
  const bytes = new Uint8Array(normalized.length / 2);
  for (let index = 0; index < bytes.length; index += 1) {
    bytes[index] = Number.parseInt(normalized.slice(index * 2, index * 2 + 2), 16);
  }

  return bytes;
}

function createSaltHex(): string {
  const bytes = new Uint8Array(16);
  getWebCrypto().getRandomValues(bytes);
  return bytesToHex(bytes);
}

async function derivePasswordHash(password: string, saltHex: string): Promise<string> {
  const encoder = new TextEncoder();
  const saltBytes = Uint8Array.from(hexToBytes(saltHex)) as unknown as BufferSource;
  const key = await getWebCrypto().subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await getWebCrypto().subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: saltBytes,
      iterations: 120000,
      hash: "SHA-256",
    },
    key,
    256,
  );

  return bytesToHex(new Uint8Array(bits));
}

async function hashLocalPassword(password: string): Promise<string> {
  const salt = createSaltHex();
  const hash = await derivePasswordHash(password, salt);
  return `pbkdf2:${salt}:${hash}`;
}

async function verifyLocalPassword(password: string, stored: string): Promise<boolean> {
  if (!stored.startsWith("pbkdf2:")) {
    return stored === password;
  }

  const [, salt, expectedHash] = stored.split(":");
  if (!salt || !expectedHash) {
    return false;
  }

  const actualHash = await derivePasswordHash(password, salt);
  return actualHash === expectedHash;
}

function getStorage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function normalizeState(input: unknown): LocalState {
  const base = createEmptyState();
  if (!input || typeof input !== "object") {
    return base;
  }

  const raw = input as Partial<LocalState>;

  return {
    users: Array.isArray(raw.users)
      ? raw.users
          .map((user) => {
            const persisted = user as PersistedLocalUser;
            if (typeof persisted.id !== "number" || typeof persisted.name !== "string" || typeof persisted.email !== "string") {
              return null;
            }

            const passwordHash =
              typeof persisted.passwordHash === "string"
                ? persisted.passwordHash
                : typeof persisted.password === "string"
                  ? persisted.password
                  : "";

            return {
              id: persisted.id,
              name: persisted.name,
              email: persisted.email,
              passwordHash,
              createdAt: typeof persisted.createdAt === "string" ? persisted.createdAt : new Date().toISOString(),
            } satisfies LocalUser;
          })
          .filter((user): user is LocalUser => Boolean(user))
      : base.users,
    sessionUserId: typeof raw.sessionUserId === "number" ? raw.sessionUserId : null,
    hives: Array.isArray(raw.hives)
      ? raw.hives.map((hive) => ({
          ...hive,
          siteType: typeof hive?.siteType === "string" ? hive.siteType : null,
          sunExposure: typeof hive?.sunExposure === "string" ? hive.sunExposure : null,
          windProtection: typeof hive?.windProtection === "string" ? hive.windProtection : null,
          waterSource: typeof hive?.waterSource === "string" ? hive.waterSource : null,
          sensitiveArea: typeof hive?.sensitiveArea === "string" ? hive.sensitiveArea : null,
          neighborNotes: typeof hive?.neighborNotes === "string" ? hive.neighborNotes : null,
          siteDescription: typeof hive?.siteDescription === "string" ? hive.siteDescription : null,
          siteAccess: typeof hive?.siteAccess === "string" ? hive.siteAccess : null,
          inspectionSpace: typeof hive?.inspectionSpace === "string" ? hive.inspectionSpace : null,
          flightPath: typeof hive?.flightPath === "string" ? hive.flightPath : null,
          heatRisk: typeof hive?.heatRisk === "string" ? hive.heatRisk : null,
          siteSketch: typeof hive?.siteSketch === "string" ? hive.siteSketch : null,
          publicCardEnabled: typeof hive?.publicCardEnabled === "boolean" ? hive.publicCardEnabled : false,
          publicCardTitle: typeof hive?.publicCardTitle === "string" ? hive.publicCardTitle : null,
          publicCardBody: typeof hive?.publicCardBody === "string" ? hive.publicCardBody : null,
        }))
      : base.hives,
    members: Array.isArray(raw.members) ? raw.members : base.members,
    notes: Array.isArray(raw.notes) ? raw.notes : base.notes,
    treatments: Array.isArray(raw.treatments) ? raw.treatments : base.treatments,
    queenHistory: Array.isArray(raw.queenHistory) ? raw.queenHistory : base.queenHistory,
    photos: Array.isArray(raw.photos) ? raw.photos : base.photos,
    voiceNotes: Array.isArray(raw.voiceNotes) ? raw.voiceNotes : base.voiceNotes,
    inviteLinks: Array.isArray(raw.inviteLinks) ? raw.inviteLinks : base.inviteLinks,
    sales: Array.isArray(raw.sales) ? raw.sales : base.sales,
    neighborhoodLogs: Array.isArray(raw.neighborhoodLogs) ? raw.neighborhoodLogs : base.neighborhoodLogs,
    auditEvents: Array.isArray(raw.auditEvents) ? raw.auditEvents : base.auditEvents,
    nextIds: {
      ...base.nextIds,
      ...(raw.nextIds ?? {}),
    },
  };
}

async function readState(): Promise<LocalState> {
  const storage = getStorage();
  if (!storage) {
    return cloneValue(memoryState);
  }

  const raw = storage.getItem(STORAGE_KEY);
  if (!raw) {
    const empty = createEmptyState();
    storage.setItem(STORAGE_KEY, JSON.stringify(empty));
    return empty;
  }

  try {
    return normalizeState(JSON.parse(raw));
  } catch {
    const empty = createEmptyState();
    storage.setItem(STORAGE_KEY, JSON.stringify(empty));
    return empty;
  }
}

async function writeState(state: LocalState): Promise<void> {
  memoryState = cloneValue(state);
  const storage = getStorage();
  if (!storage) return;

  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    throw new Error("Der lokale Speicher auf diesem Gerät ist voll.");
  }
}

async function updateState<T>(updater: (draft: LocalState) => T | Promise<T>): Promise<T> {
  const current = await readState();
  const draft = cloneValue(current);
  const result = await updater(draft);
  await writeState(draft);
  return result;
}

function nextId(state: LocalState, bucket: IdBucket): number {
  const current = state.nextIds[bucket];
  state.nextIds[bucket] += 1;
  return current;
}

function nowIso() {
  return new Date().toISOString();
}

function trimOptionalText(value: string | null | undefined) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function publicUser(user: LocalUser): AuthUser {
  return { id: user.id, name: user.name, email: user.email };
}

function getCurrentUserFromState(state: LocalState): LocalUser {
  if (!state.sessionUserId) {
    throw new Error("Kein lokales Profil aktiv");
  }

  const user = state.users.find((entry) => entry.id === state.sessionUserId);
  if (!user) {
    throw new Error("Lokales Profil nicht gefunden");
  }

  return user;
}

function titleCaseFromEmail(email: string) {
  return email
    .split("@")[0]
    .replace(/[._-]+/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function createAuditEvent(state: LocalState, input: AuditInput) {
  const actor = input.actorUserId
    ? state.users.find((user) => user.id === input.actorUserId) ?? null
    : null;

  const event: HiveAuditEvent = {
    id: nextId(state, "audit"),
    hiveId: input.hiveId ?? null,
    actorUserId: input.actorUserId ?? null,
    actorName: actor?.name ?? null,
    actorEmail: actor?.email ?? null,
    action: input.action,
    entityType: input.entityType,
    entityId:
      input.entityId === undefined || input.entityId === null
        ? null
        : String(input.entityId),
    metadata: input.metadata ?? {},
    ipAddress: null,
    userAgent: null,
    createdAt: nowIso(),
  };

  state.auditEvents.unshift(event);
}

function sortByDateDesc<T extends { createdAt?: string | null }>(items: T[]) {
  return [...items].sort((left, right) => {
    const a = left.createdAt ? new Date(left.createdAt).getTime() : 0;
    const b = right.createdAt ? new Date(right.createdAt).getTime() : 0;
    return b - a;
  });
}

function seedQueenRecord(state: LocalState, hive: Hive, userId: number) {
  const queen: QueenRecord & { createdAt: string; introduced: string } = {
    id: nextId(state, "queen"),
    hiveId: hive.id,
    queenName: `${hive.name} Königin`,
    breed: "Carnica",
    color: "#d29b2a",
    introduced: nowIso(),
    status: "Aktiv",
    notes: "Automatisch beim Anlegen des Volkes erstellt.",
    createdAt: nowIso(),
  };

  state.queenHistory.unshift(queen);
  createAuditEvent(state, {
    action: "queen.create",
    entityType: "queen",
    entityId: queen.id,
    actorUserId: userId,
    hiveId: hive.id,
    metadata: { queenName: queen.queenName },
  });
}

function seedTreatment(state: LocalState, hive: Hive, userId: number) {
  const plannedDate = new Date();
  plannedDate.setDate(plannedDate.getDate() + 7);

  const treatment: Treatment & {
    createdAt: string;
    plannedDate: string;
    completedDate?: string | null;
  } = {
    id: nextId(state, "treatment"),
    hiveId: hive.id,
    hiveName: hive.name,
    userId,
    type: "Varroa-Kontrolle",
    product: "Kontrollblatt",
    dosage: "Kurz prüfen und dokumentieren",
    status: "Geplant",
    plannedDate: plannedDate.toISOString(),
    completedDate: null,
    notes: "Automatisch als erste Erinnerung angelegt.",
    createdAt: nowIso(),
  };

  state.treatments.unshift(treatment);
  createAuditEvent(state, {
    action: "treatment.create",
    entityType: "treatment",
    entityId: treatment.id,
    actorUserId: userId,
    hiveId: hive.id,
    metadata: { type: treatment.type, plannedDate: treatment.plannedDate },
  });
}

function seedWelcomeNote(state: LocalState, hive: Hive, userId: number) {
  const note: Note & { createdAt: string } = {
    id: nextId(state, "note"),
    hiveId: hive.id,
    userId,
    type: "Allgemein",
    content: "Volk angelegt. Plane jetzt die erste kurze Durchsicht und ergänze deine Beobachtungen im Logbuch.",
    createdAt: nowIso(),
  };

  state.notes.unshift(note);
  createAuditEvent(state, {
    action: "note.create",
    entityType: "note",
    entityId: note.id,
    actorUserId: userId,
    hiveId: hive.id,
    metadata: { type: note.type },
  });
}

function buildConditions(): Conditions {
  const today = new Date();
  const month = today.getMonth();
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
    ? "Nutze das ruhige Wetter für eine kurze Durchsicht und prüfe Futter, Brut und Weiselrichtigkeit."
    : summer
      ? "Gute Bedingungen für kurze Arbeiten am Volk. Halte Eingriffe trotzdem knapp, damit die Bienen ruhig bleiben."
      : autumn
        ? "Prüfe Vorräte und dokumentiere den Zustand des Volkes, bevor die Tage deutlich kälter werden."
        : "Heute eher nur kurz kontrollieren. Beobachte Flugaktivität und halte den Wärmeverlust gering.";

  const forecast = Array.from({ length: 4 }, (_, index) => {
    const day = new Date(today);
    day.setDate(today.getDate() + index + 1);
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

function deriveBusinessOverview(state: LocalState): BusinessOverview {
  const totalHarvest = state.sales.reduce((sum, sale) => sum + sale.amount, 0);
  const totalRevenue = state.sales.reduce((sum, sale) => sum + sale.price, 0);
  const customers = new Set(state.sales.map((sale) => sale.customer.trim().toLowerCase()).filter(Boolean));
  const productMap = new Map<string, ProductStat>();

  for (const sale of state.sales) {
    const existing = productMap.get(sale.product) ?? {
      name: sale.product,
      totalKg: 0,
      revenue: 0,
    };

    existing.totalKg += sale.amount;
    existing.revenue += sale.price;
    productMap.set(sale.product, existing);
  }

  return {
    totalHarvest,
    totalRevenue,
    totalCustomers: customers.size,
    recentSales: [...state.sales]
      .sort((left, right) => new Date(right.date).getTime() - new Date(left.date).getTime())
      .slice(0, 6),
    topProducts: [...productMap.values()].sort((left, right) => right.revenue - left.revenue).slice(0, 5),
  };
}

function resolveAiEndpoint() {
  const configured = import.meta.env.VITE_AI_ANALYSIS_URL?.trim();
  if (configured) {
    return configured;
  }

  const apiBase = import.meta.env.VITE_API_BASE_URL?.trim().replace(/\/$/, "");
  if (!apiBase) {
    return "";
  }

  return `${apiBase}/ai/analyze-photo`;
}

function resolveAiHeaders() {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  const sharedSecret = import.meta.env.VITE_AI_ANALYSIS_KEY?.trim();
  if (sharedSecret) {
    headers["x-ai-proxy-key"] = sharedSecret;
  }

  return headers;
}

async function fileToDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error("Die Bilddatei konnte nicht gelesen werden."));
    reader.readAsDataURL(file);
  });
}

async function optimizeImage(file: Blob): Promise<Blob> {
  const initial = await fileToDataUrl(file);
  if (typeof window === "undefined" || typeof document === "undefined") {
    return file;
  }

  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const element = new Image();
    element.onload = () => resolve(element);
    element.onerror = () => reject(new Error("Das Bild konnte nicht verarbeitet werden."));
    element.src = initial;
  });

  const maxSide = 1400;
  const longest = Math.max(image.width, image.height);
  const scale = longest > maxSide ? maxSide / longest : 1;

  if (scale >= 1) {
    return file;
  }

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  const context = canvas.getContext("2d");

  if (!context) {
    return file;
  }

  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return new Promise<Blob>((resolve) => {
    canvas.toBlob(
      (blob) => resolve(blob ?? file),
      "image/jpeg",
      0.82,
    );
  });
}

function readTextField<TFallback extends string | null>(value: unknown, fallback: TFallback): string | TFallback {
  return typeof value === "string" ? value : fallback;
}

function readNumberField(value: unknown, fallback: number | null = null) {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

async function analyzePhotoIfConfigured(
  imageDataUrl: string,
  hive: Hive | undefined,
): Promise<{
  status: LocalPhotoAnalysisStatus;
  analysis: PhotoAnalysis | null;
  errorMessage?: string | null;
}> {
  const endpoint = resolveAiEndpoint();
  if (!endpoint) {
    return {
      status: "disabled",
      analysis: null,
    };
  }

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: resolveAiHeaders(),
      body: JSON.stringify({
        imageDataUrl,
        hiveName: hive?.name ?? null,
        hiveLocation: hive?.location ?? null,
      }),
    });

    if (!response.ok) {
      const payload = (await response.json().catch(() => null)) as Record<string, unknown> | null;
      return {
        status: "service-error",
        analysis: null,
        errorMessage: readTextField(
          payload?.error,
          "Der KI-Dienst konnte das Bild gerade nicht auswerten.",
        ),
      };
    }

    const data = (await response.json().catch(() => null)) as Record<string, unknown> | null;
    if (!data) {
      return {
        status: "service-error",
        analysis: null,
        errorMessage: "Die Antwort des KI-Dienstes war unvollständig.",
      };
    }

    return {
      status: "success",
      analysis: {
        health: readTextField(data.health, null) as string | null,
        brood: readTextField(data.brood, null) as string | null,
        varroa: readTextField(data.varroa, null) as string | null,
        issues: readTextField(data.issues, null) as string | null,
        confidence: readNumberField(data.confidence),
      },
    };
  } catch (error) {
    console.warn("KI-Analyse konnte nicht geladen werden.", error);
    return {
      status: "network-error",
      analysis: null,
      errorMessage:
        error instanceof Error && error.message.trim()
          ? error.message
          : "Die Verbindung zur KI war gerade nicht verfügbar.",
    };
  }
}

export async function getLocalMe(): Promise<AuthUser> {
  const state = await readState();
  return publicUser(getCurrentUserFromState(state));
}

export async function registerLocalUser(registerBody: RegisterBody): Promise<AuthUser> {
  const name = registerBody.name.trim();
  const email = registerBody.email.trim().toLowerCase();
  const password = registerBody.password.trim();

  if (!name || !email || !password) {
    throw new Error("Bitte fülle Name, E-Mail und Passwort aus.");
  }

  const passwordHash = await hashLocalPassword(password);

  return updateState((state) => {
    const existing = state.users.find((user) => user.email.toLowerCase() === email);
    if (existing) {
      throw new Error("Diese E-Mail-Adresse ist bereits auf diesem Gerät angelegt.");
    }

    const user: LocalUser = {
      id: nextId(state, "user"),
      name,
      email,
      passwordHash,
      createdAt: nowIso(),
    };

    state.users.push(user);
    state.sessionUserId = user.id;

    createAuditEvent(state, {
      action: "auth.register",
      entityType: "user",
      entityId: user.id,
      actorUserId: user.id,
      metadata: { email: user.email },
    });

    return publicUser(user);
  });
}

export async function loginLocalUser(loginBody: LoginBody): Promise<AuthUser> {
  const email = loginBody.email.trim().toLowerCase();
  const password = loginBody.password.trim();

  return updateState(async (state) => {
    const user = state.users.find((entry) => entry.email.toLowerCase() === email);
    const isValid = user ? await verifyLocalPassword(password, user.passwordHash) : false;
    if (!user || !isValid) {
      throw new Error("Die lokalen Anmeldedaten passen nicht.");
    }

    if (!user.passwordHash.startsWith("pbkdf2:")) {
      user.passwordHash = await hashLocalPassword(password);
    }

    state.sessionUserId = user.id;
    createAuditEvent(state, {
      action: "auth.login",
      entityType: "session",
      actorUserId: user.id,
      metadata: { email: user.email },
    });

    return publicUser(user);
  });
}

export async function logoutLocalUser(): Promise<MessageResponse> {
  return updateState((state) => {
    const user = state.sessionUserId
      ? state.users.find((entry) => entry.id === state.sessionUserId) ?? null
      : null;

    if (user) {
      createAuditEvent(state, {
        action: "auth.logout",
        entityType: "session",
        actorUserId: user.id,
        metadata: { email: user.email },
      });
    }

    state.sessionUserId = null;
    return { message: "Auf diesem Gerät abgemeldet" };
  });
}

export async function listLocalHives(): Promise<Hive[]> {
  const state = await readState();
  const user = getCurrentUserFromState(state);
  const allowedHiveIds = new Set(
    state.members
      .filter((member) => member.userId === user.id)
      .map((member) => member.hiveId),
  );

  return sortByDateDesc(
    state.hives.filter((hive) => hive.userId === user.id || allowedHiveIds.has(hive.id)),
  ) as Hive[];
}

export async function createLocalHive(data: CreateHiveBody): Promise<Hive> {
  const name = data.name.trim();
  const location = data.location.trim();

  if (!name || !location) {
    throw new Error("Bitte gib einen Namen und einen Standort für das Volk an.");
  }

  return updateState((state) => {
    const user = getCurrentUserFromState(state);
    const hive: Hive & { createdAt: string; lastInspection?: string | null } = {
      id: nextId(state, "hive"),
      name,
      location,
      strength: data.strength?.trim() || "Mittel",
      status: data.status?.trim() || "Aktiv",
      notes: data.notes?.trim() || null,
      lastInspection: null,
      weight: null,
      temperature: null,
      humidity: null,
      siteType: trimOptionalText(data.siteType),
      sunExposure: trimOptionalText(data.sunExposure),
      windProtection: trimOptionalText(data.windProtection),
      waterSource: trimOptionalText(data.waterSource),
      sensitiveArea: trimOptionalText(data.sensitiveArea),
      neighborNotes: trimOptionalText(data.neighborNotes),
      siteDescription: trimOptionalText(data.siteDescription),
      siteAccess: trimOptionalText(data.siteAccess),
      inspectionSpace: trimOptionalText(data.inspectionSpace),
      flightPath: trimOptionalText(data.flightPath),
      heatRisk: trimOptionalText(data.heatRisk),
      siteSketch: trimOptionalText(data.siteSketch),
      publicCardEnabled: data.publicCardEnabled ?? false,
      publicCardTitle: trimOptionalText(data.publicCardTitle),
      publicCardBody: trimOptionalText(data.publicCardBody),
      userId: user.id,
      createdAt: nowIso(),
    };

    const ownerMembership: HiveMember & { createdAt: string } = {
      id: nextId(state, "member"),
      hiveId: hive.id,
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      role: "owner",
      createdAt: nowIso(),
    };

    state.hives.unshift(hive);
    state.members.unshift(ownerMembership);
    seedWelcomeNote(state, hive, user.id);
    seedTreatment(state, hive, user.id);
    seedQueenRecord(state, hive, user.id);

    createAuditEvent(state, {
      action: "hive.create",
      entityType: "hive",
      entityId: hive.id,
      actorUserId: user.id,
      hiveId: hive.id,
      metadata: { name: hive.name, location: hive.location, siteType: hive.siteType },
    });

    return hive as Hive;
  });
}

export async function updateLocalHive(hiveId: number, body: UpdateHiveBody): Promise<Hive> {
  return updateState((state) => {
    const user = getCurrentUserFromState(state);
    const hive = state.hives.find((entry) => entry.id === hiveId);

    if (!hive) {
      throw new Error("Dieses Volk wurde auf dem Gerät nicht gefunden.");
    }

    const changedFields: string[] = [];
    const assign = <K extends keyof typeof hive>(key: K, value: (typeof hive)[K]) => {
      hive[key] = value;
      changedFields.push(String(key));
    };

    if (body.name !== undefined) assign("name", body.name.trim());
    if (body.location !== undefined) assign("location", body.location.trim());
    if (body.strength !== undefined) assign("strength", body.strength);
    if (body.status !== undefined) assign("status", body.status);
    if (body.notes !== undefined) assign("notes", trimOptionalText(body.notes));
    if (body.lastInspection !== undefined) {
      assign("lastInspection", body.lastInspection ? new Date(body.lastInspection).toISOString() : null);
    }
    if (body.weight !== undefined) assign("weight", body.weight ?? null);
    if (body.temperature !== undefined) assign("temperature", body.temperature ?? null);
    if (body.humidity !== undefined) assign("humidity", body.humidity ?? null);
    if (body.siteType !== undefined) assign("siteType", trimOptionalText(body.siteType));
    if (body.sunExposure !== undefined) assign("sunExposure", trimOptionalText(body.sunExposure));
    if (body.windProtection !== undefined) assign("windProtection", trimOptionalText(body.windProtection));
    if (body.waterSource !== undefined) assign("waterSource", trimOptionalText(body.waterSource));
    if (body.sensitiveArea !== undefined) assign("sensitiveArea", trimOptionalText(body.sensitiveArea));
    if (body.neighborNotes !== undefined) assign("neighborNotes", trimOptionalText(body.neighborNotes));
    if (body.siteDescription !== undefined) assign("siteDescription", trimOptionalText(body.siteDescription));
    if (body.siteAccess !== undefined) assign("siteAccess", trimOptionalText(body.siteAccess));
    if (body.inspectionSpace !== undefined) assign("inspectionSpace", trimOptionalText(body.inspectionSpace));
    if (body.flightPath !== undefined) assign("flightPath", trimOptionalText(body.flightPath));
    if (body.heatRisk !== undefined) assign("heatRisk", trimOptionalText(body.heatRisk));
    if (body.siteSketch !== undefined) assign("siteSketch", trimOptionalText(body.siteSketch));
    if (body.publicCardEnabled !== undefined) assign("publicCardEnabled", body.publicCardEnabled);
    if (body.publicCardTitle !== undefined) assign("publicCardTitle", trimOptionalText(body.publicCardTitle));
    if (body.publicCardBody !== undefined) assign("publicCardBody", trimOptionalText(body.publicCardBody));

    createAuditEvent(state, {
      action: "hive.update",
      entityType: "hive",
      entityId: hive.id,
      actorUserId: user.id,
      hiveId,
      metadata: { changedFields },
    });

    return hive as Hive;
  });
}

export async function getLocalHive(hiveId: number): Promise<Hive> {
  const hives = await listLocalHives();
  const hive = hives.find((entry) => entry.id === hiveId);
  if (!hive) {
    throw new Error("Dieses Volk wurde auf dem Gerät nicht gefunden.");
  }

  return hive;
}

export async function listLocalMembers(hiveId: number): Promise<HiveMember[]> {
  const state = await readState();
  getCurrentUserFromState(state);

  return sortByDateDesc(
    state.members.filter((member) => member.hiveId === hiveId),
  ) as HiveMember[];
}

export async function inviteLocalMember(
  hiveId: number,
  body: InviteMemberBody,
): Promise<HiveMember> {
  const email = body.email.trim().toLowerCase();
  if (!email) {
    throw new Error("Bitte gib eine E-Mail-Adresse an.");
  }

  return updateState((state) => {
    const user = getCurrentUserFromState(state);
    const existing = state.members.find(
      (member) => member.hiveId === hiveId && member.userEmail?.toLowerCase() === email,
    );

    if (existing) {
      throw new Error("Diese Person ist für dieses Volk schon hinterlegt.");
    }

    const member: HiveMember & { createdAt: string } = {
      id: nextId(state, "member"),
      hiveId,
      userId: nextId(state, "user") * -1,
      userName: titleCaseFromEmail(email),
      userEmail: email,
      role: body.role || "editor",
      createdAt: nowIso(),
    };

    state.members.unshift(member);
    createAuditEvent(state, {
      action: "member.invite",
      entityType: "member",
      entityId: member.id,
      actorUserId: user.id,
      hiveId,
      metadata: { email, role: member.role },
    });

    return member as HiveMember;
  });
}

export async function createLocalInviteLink(
  hiveId: number,
  body: CreateInviteLinkBody,
): Promise<InviteLink> {
  return updateState((state) => {
    const user = getCurrentUserFromState(state);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 14);

    const token = `apiary-${Math.random().toString(36).slice(2, 10)}`;
    const inviteLink: InviteLink & { createdAt: string; expiresAt: string } = {
      id: nextId(state, "inviteLink"),
      hiveId,
      token,
      role: body.role || "viewer",
      expiresAt: expiresAt.toISOString(),
      createdAt: nowIso(),
    };

    state.inviteLinks.unshift(inviteLink);
    createAuditEvent(state, {
      action: "invite_link.create",
      entityType: "invite_link",
      entityId: inviteLink.id,
      actorUserId: user.id,
      hiveId,
      metadata: { role: inviteLink.role, token: inviteLink.token },
    });

    return inviteLink as InviteLink;
  });
}

export async function removeLocalMember(hiveId: number, memberId: number): Promise<MessageResponse> {
  return updateState((state) => {
    const user = getCurrentUserFromState(state);
    const memberIndex = state.members.findIndex((member) => member.id === memberId && member.hiveId === hiveId);
    if (memberIndex === -1) {
      throw new Error("Diese Person wurde nicht gefunden.");
    }

    const [removed] = state.members.splice(memberIndex, 1);

    createAuditEvent(state, {
      action: "member.remove",
      entityType: "member",
      entityId: removed.id,
      actorUserId: user.id,
      hiveId,
      metadata: { email: removed.userEmail, role: removed.role },
    });

    return { message: "Mitglied entfernt" };
  });
}

export async function listLocalNotes(hiveId: number): Promise<Note[]> {
  const state = await readState();
  getCurrentUserFromState(state);
  return sortByDateDesc(state.notes.filter((note) => note.hiveId === hiveId)) as Note[];
}

export async function listLocalRecentNotes(limit = 4): Promise<Note[]> {
  const state = await readState();
  getCurrentUserFromState(state);
  return sortByDateDesc(state.notes).slice(0, limit) as Note[];
}

export async function createLocalNote(hiveId: number, body: CreateNoteBody): Promise<Note> {
  const content = body.content.trim();
  if (!content) {
    throw new Error("Bitte schreibe kurz auf, was passiert ist.");
  }

  return updateState((state) => {
    const user = getCurrentUserFromState(state);
    const note: Note & { createdAt: string } = {
      id: nextId(state, "note"),
      hiveId,
      userId: user.id,
      content,
      type: body.type?.trim() || "Allgemein",
      createdAt: nowIso(),
    };

    state.notes.unshift(note);
    if (note.type === "Check") {
      const hive = state.hives.find((entry) => entry.id === hiveId);
      if (hive) {
        hive.lastInspection = note.createdAt;
      }
    }
    createAuditEvent(state, {
      action: "note.create",
      entityType: "note",
      entityId: note.id,
      actorUserId: user.id,
      hiveId,
      metadata: { type: note.type },
    });

    return note as Note;
  });
}

export async function createLocalTreatment(
  hiveId: number,
  body: CreateTreatmentBody,
): Promise<Treatment> {
  const type = body.type.trim();
  if (!type) {
    throw new Error("Bitte gib kurz an, was als Nächstes ansteht.");
  }

  return updateState((state) => {
    const user = getCurrentUserFromState(state);
    const hive = state.hives.find((entry) => entry.id === hiveId);
    if (!hive) {
      throw new Error("Das Volk wurde nicht gefunden.");
    }

    const treatment: Treatment & {
      createdAt: string;
      plannedDate: string;
      completedDate?: string | null;
    } = {
      id: nextId(state, "treatment"),
      hiveId,
      hiveName: hive.name,
      userId: user.id,
      type,
      product: body.product?.trim() || null,
      dosage: body.dosage?.trim() || null,
      status: body.status,
      plannedDate: new Date(body.plannedDate).toISOString(),
      completedDate: null,
      notes: body.notes?.trim() || null,
      createdAt: nowIso(),
    };

    state.treatments.unshift(treatment);
    createAuditEvent(state, {
      action: "treatment.create",
      entityType: "treatment",
      entityId: treatment.id,
      actorUserId: user.id,
      hiveId,
      metadata: { type: treatment.type, plannedDate: treatment.plannedDate },
    });

    return treatment as Treatment;
  });
}

export async function listLocalNeighborhoodLogs(hiveId: number): Promise<NeighborhoodLog[]> {
  const state = await readState();
  getCurrentUserFromState(state);
  return sortByDateDesc(
    state.neighborhoodLogs.filter((entry) => entry.hiveId === hiveId),
  ) as NeighborhoodLog[];
}

export async function createLocalNeighborhoodLog(
  hiveId: number,
  body: CreateNeighborhoodLogBody,
): Promise<NeighborhoodLog> {
  const title = body.title.trim();
  const content = body.content.trim();
  const kind = body.kind.trim();

  if (!title || !content || !kind) {
    throw new Error("Bitte ergänze Art, Titel und Inhalt für den Nachbarschaftseintrag.");
  }

  return updateState((state) => {
    const user = getCurrentUserFromState(state);
    const log: NeighborhoodLog & { createdAt: string } = {
      id: nextId(state, "neighborhoodLog"),
      hiveId,
      userId: user.id,
      kind,
      title,
      content,
      createdAt: nowIso(),
    };

    state.neighborhoodLogs.unshift(log);
    createAuditEvent(state, {
      action: "neighborhood_log.create",
      entityType: "neighborhood_log",
      entityId: log.id,
      actorUserId: user.id,
      hiveId,
      metadata: { kind: log.kind, title: log.title },
    });

    return log as NeighborhoodLog;
  });
}

export async function listLocalTreatments(): Promise<Treatment[]> {
  const state = await readState();
  getCurrentUserFromState(state);
  return sortByDateDesc(state.treatments) as Treatment[];
}

export async function listLocalHiveTreatments(hiveId: number): Promise<Treatment[]> {
  const treatments = await listLocalTreatments();
  return treatments.filter((treatment) => treatment.hiveId === hiveId);
}

export async function updateLocalTreatment(
  treatmentId: number,
  body: UpdateTreatmentBody,
): Promise<Treatment> {
  return updateState((state) => {
    const user = getCurrentUserFromState(state);
    const treatment = state.treatments.find((entry) => entry.id === treatmentId);
    if (!treatment) {
      throw new Error("Die Behandlung wurde nicht gefunden.");
    }

    if (body.status !== undefined) {
      treatment.status = body.status;
    }
    if (body.completedDate !== undefined) {
      treatment.completedDate = body.completedDate ? new Date(body.completedDate).toISOString() : null;
    }
    if (body.notes !== undefined) {
      treatment.notes = body.notes;
    }

    createAuditEvent(state, {
      action: "treatment.update",
      entityType: "treatment",
      entityId: treatment.id,
      actorUserId: user.id,
      hiveId: treatment.hiveId,
      metadata: { status: treatment.status, completedDate: treatment.completedDate ?? null },
    });

    return treatment as Treatment;
  });
}

export async function listLocalQueenHistory(hiveId: number): Promise<QueenRecord[]> {
  const state = await readState();
  getCurrentUserFromState(state);
  return sortByDateDesc(
    state.queenHistory.filter((record) => record.hiveId === hiveId),
  ) as QueenRecord[];
}

export async function listLocalPhotos(hiveId: number): Promise<LocalPhoto[]> {
  const state = await readState();
  getCurrentUserFromState(state);
  const photos = sortByDateDesc(state.photos.filter((photo) => photo.hiveId === hiveId));
  return hydratePhotoUrls(preferredPhotoAssetStore, photos) as Promise<LocalPhoto[]>;
}

export async function listLocalVoiceNotes(hiveId: number): Promise<LocalVoiceNote[]> {
  const state = await readState();
  getCurrentUserFromState(state);
  const voiceNotes = sortByDateDesc(state.voiceNotes.filter((note) => note.hiveId === hiveId));
  return hydratePhotoUrls(preferredPhotoAssetStore, voiceNotes) as Promise<LocalVoiceNote[]>;
}

export async function uploadLocalPhoto(
  hiveId: number,
  body: UploadPhotoBody,
): Promise<LocalPhoto> {
  const file = body.photo;
  if (!file) {
    throw new Error("Bitte wähle zuerst ein Foto aus.");
  }

  const optimizedBlob = await optimizeImage(file);
  const optimizedImage = await fileToDataUrl(optimizedBlob);

  return updateState(async (state) => {
    const user = getCurrentUserFromState(state);
    const hive = state.hives.find((entry) => entry.id === hiveId);
    const analysisResult = await analyzePhotoIfConfigured(optimizedImage, hive);
    const photoId = nextId(state, "photo");
    const filename = file instanceof File && file.name ? file.name : `foto-${Date.now()}.jpg`;
    const persistedAsset = await persistPhotoAsset({
      assetStore: preferredPhotoAssetStore,
      key: createPhotoAssetKey(photoId, filename),
      blob: optimizedBlob,
      inlineUrl: optimizedImage,
    });

    const photo: LocalPhoto = {
      id: photoId,
      hiveId,
      userId: user.id,
      filename,
      url: persistedAsset.url,
      storageKey: persistedAsset.storageKey,
      analysisHealth: analysisResult.analysis?.health ?? null,
      analysisBrood: analysisResult.analysis?.brood ?? null,
      analysisVarroa: analysisResult.analysis?.varroa ?? null,
      analysisIssues: analysisResult.analysis?.issues ?? null,
      analysisConfidence: analysisResult.analysis?.confidence ?? null,
      analysisStatus: analysisResult.status,
      analysisError: analysisResult.errorMessage ?? null,
      createdAt: nowIso(),
    };

    state.photos.unshift(photo);
    createAuditEvent(state, {
      action: "photo.upload",
      entityType: "photo",
      entityId: photo.id,
      actorUserId: user.id,
      hiveId,
      metadata: {
        filename: photo.filename,
        aiAnalyzed: Boolean(analysisResult.analysis),
        analysisStatus: analysisResult.status,
      },
    });

    return photo;
  });
}

export async function uploadLocalVoiceNote(
  hiveId: number,
  body: UploadVoiceNoteBody,
): Promise<LocalVoiceNote> {
  const audio = body.audio;
  if (!audio) {
    throw new Error("Bitte wähle zuerst eine Audiodatei aus.");
  }

  const inlineUrl = await fileToDataUrl(audio);

  return updateState(async (state) => {
    const user = getCurrentUserFromState(state);
    const voiceNoteId = nextId(state, "voiceNote");
    const filename = audio instanceof File && audio.name ? audio.name : `voice-${Date.now()}.m4a`;
    const persistedAsset = await persistPhotoAsset({
      assetStore: preferredPhotoAssetStore,
      key: createPhotoAssetKey(voiceNoteId, filename),
      blob: audio,
      inlineUrl,
    });

    const voiceNote: LocalVoiceNote = {
      id: voiceNoteId,
      hiveId,
      userId: user.id,
      filename,
      url: persistedAsset.url,
      storageKey: persistedAsset.storageKey,
      duration: body.duration ?? null,
      createdAt: nowIso(),
    };

    state.voiceNotes.unshift(voiceNote);
    createAuditEvent(state, {
      action: "voice_note.upload",
      entityType: "voice_note",
      entityId: voiceNote.id,
      actorUserId: user.id,
      hiveId,
      metadata: { filename: voiceNote.filename, duration: voiceNote.duration ?? null },
    });

    return voiceNote;
  });
}

export async function listLocalHiveAuditEvents(hiveId: number): Promise<HiveAuditEvent[]> {
  const state = await readState();
  getCurrentUserFromState(state);
  return state.auditEvents.filter((event) => event.hiveId === hiveId);
}

export async function getLocalConditions(): Promise<Conditions> {
  return buildConditions();
}

export async function getLocalLearnContent(): Promise<LearnItem[]> {
  return DEFAULT_LEARN_CONTENT;
}

export async function getLocalBusinessOverview(): Promise<BusinessOverview> {
  const state = await readState();
  getCurrentUserFromState(state);
  return deriveBusinessOverview(state);
}
