import express from "express";
import { DatabaseSync } from "node:sqlite";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { HIVE_COLORS, HIVES_INIT, URBAN_CHECKLIST } from "../src/data/demoData.js";

const app = express();
const port = Number.parseInt(process.env.PORT ?? "8787", 10);
const __dirname = dirname(fileURLToPath(import.meta.url));
const dataDir = resolve(__dirname, "data");
const legacyStateFile = resolve(dataDir, "state.json");
const databaseFile = resolve(process.cwd(), process.env.SQLITE_PATH ?? resolve(dataDir, "apiary.sqlite"));
const uploadsDir = resolve(dataDir, "uploads");
const clientDistDir = resolve(__dirname, "../dist");
const appOrigin = process.env.APP_ORIGIN ?? "http://127.0.0.1:5173";

mkdirSync(dirname(databaseFile), { recursive: true });
mkdirSync(uploadsDir, { recursive: true });

const db = new DatabaseSync(databaseFile);
db.exec("PRAGMA foreign_keys = ON");

app.set("trust proxy", 1);
app.use(express.json({ limit: "25mb" }));

app.use((request, response, next) => {
  response.setHeader("Cache-Control", "no-store");
  next();
});

function todayLocal() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function nowIso() {
  return new Date().toISOString();
}

function ensureColumn(tableName, columnDefinition) {
  try {
    db.exec(`ALTER TABLE ${tableName} ADD COLUMN ${columnDefinition}`);
  } catch (error) {
    if (!String(error.message).includes("duplicate column name")) {
      throw error;
    }
  }
}

function makeId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
}

function mediaExtension(mimeType, fallback = "bin") {
  const normalized = mimeType.toLowerCase();
  if (normalized.includes("jpeg") || normalized.includes("jpg")) {
    return "jpg";
  }
  if (normalized.includes("png")) {
    return "png";
  }
  if (normalized.includes("webp")) {
    return "webp";
  }
  if (normalized.includes("wav")) {
    return "wav";
  }
  if (normalized.includes("m4a")) {
    return "m4a";
  }
  return fallback;
}

function parseDataUrl(dataUrl, fallbackMimeType) {
  if (!dataUrl?.startsWith("data:")) {
    return null;
  }

  const match = dataUrl.match(/^data:(.+?);base64,(.+)$/);
  if (!match) {
    return null;
  }

  return {
    mimeType: match[1] || fallbackMimeType || "application/octet-stream",
    buffer: Buffer.from(match[2], "base64"),
  };
}

function saveUploadedMedia(dataUrl, folderName, filePrefix, fallbackMimeType) {
  const parsed = parseDataUrl(dataUrl, fallbackMimeType);
  if (!parsed) {
    return null;
  }

  const folderPath = resolve(uploadsDir, folderName);
  mkdirSync(folderPath, { recursive: true });

  const extension = mediaExtension(parsed.mimeType);
  const fileName = `${filePrefix}-${Date.now()}.${extension}`;
  const absolutePath = resolve(folderPath, fileName);
  writeFileSync(absolutePath, parsed.buffer);

  return `/uploads/${folderName}/${fileName}`;
}

function createAnalysis(hiveName) {
  return {
    health: "Gut",
    brood: "Geschlossene Brut, kompaktes Muster",
    varroa: "Niedrig unter 2 Prozent",
    issues: `Keine akuten Probleme in ${hiveName} erkannt`,
    confidence: 94,
  };
}

function createInitialState() {
  return {
    hives: HIVES_INIT,
    urbanChecks: URBAN_CHECKLIST,
    cameraInsights: {},
  };
}

function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password, value) {
  const [salt, storedHash] = value.split(":");
  const derived = scryptSync(password, salt, 64);
  return timingSafeEqual(Buffer.from(storedHash, "hex"), derived);
}

function createSession(userId) {
  const token = randomBytes(24).toString("hex");
  const createdAt = nowIso();
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString();
  db.prepare(
    "INSERT INTO sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)",
  ).run(token, userId, createdAt, expiresAt);
  return {
    token,
    createdAt,
    expiresAt,
  };
}

function publicUser(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
  };
}

function getUserWithPassword(userId) {
  return db.prepare(`
    SELECT id, name, email, password_hash
    FROM users
    WHERE id = ?
  `).get(userId);
}

function readLegacyState() {
  if (!existsSync(legacyStateFile)) {
    return createInitialState();
  }

  try {
    return JSON.parse(readFileSync(legacyStateFile, "utf8"));
  } catch {
    return createInitialState();
  }
}

function createTables() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS urban_checks (
      user_id TEXT NOT NULL,
      check_id TEXT NOT NULL,
      text TEXT NOT NULL,
      info TEXT NOT NULL,
      done INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL,
      PRIMARY KEY (user_id, check_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS hives (
      id TEXT PRIMARY KEY,
      owner_id TEXT NOT NULL,
      number INTEGER NOT NULL,
      name TEXT NOT NULL,
      location TEXT NOT NULL,
      color TEXT NOT NULL,
      queen_year INTEGER NOT NULL,
      queen_color TEXT NOT NULL,
      queen_name TEXT NOT NULL,
      frames INTEGER NOT NULL,
      supers INTEGER NOT NULL,
      strength TEXT NOT NULL,
      last_inspection TEXT NOT NULL,
      qr_code TEXT NOT NULL,
      sensor_weight_json TEXT NOT NULL,
      sensor_temperature_json TEXT NOT NULL,
      sensor_humidity_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS hive_members (
      hive_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      role TEXT NOT NULL,
      created_at TEXT NOT NULL,
      PRIMARY KEY (hive_id, user_id),
      FOREIGN KEY (hive_id) REFERENCES hives(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS queen_history (
      id TEXT PRIMARY KEY,
      hive_id TEXT NOT NULL,
      year INTEGER NOT NULL,
      name TEXT NOT NULL,
      color TEXT NOT NULL,
      origin TEXT NOT NULL,
      notes TEXT NOT NULL,
      sort_order INTEGER NOT NULL,
      FOREIGN KEY (hive_id) REFERENCES hives(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS notes (
      id TEXT PRIMARY KEY,
      hive_id TEXT NOT NULL,
      date TEXT NOT NULL,
      text TEXT NOT NULL,
      type TEXT NOT NULL,
      FOREIGN KEY (hive_id) REFERENCES hives(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS treatments (
      id TEXT PRIMARY KEY,
      hive_id TEXT NOT NULL,
      date TEXT NOT NULL,
      type TEXT NOT NULL,
      method TEXT NOT NULL,
      dose TEXT NOT NULL,
      notes TEXT NOT NULL,
      status TEXT NOT NULL,
      FOREIGN KEY (hive_id) REFERENCES hives(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS voice_notes (
      id TEXT PRIMARY KEY,
      hive_id TEXT NOT NULL,
      date TEXT NOT NULL,
      duration TEXT NOT NULL,
      label TEXT NOT NULL,
      text TEXT NOT NULL,
      audio_path TEXT,
      FOREIGN KEY (hive_id) REFERENCES hives(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS honey_harvests (
      id TEXT PRIMARY KEY,
      hive_id TEXT NOT NULL,
      year INTEGER NOT NULL,
      spring REAL NOT NULL,
      summer REAL NOT NULL,
      total REAL NOT NULL,
      FOREIGN KEY (hive_id) REFERENCES hives(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS photos (
      id TEXT PRIMARY KEY,
      hive_id TEXT NOT NULL,
      date TEXT NOT NULL,
      label TEXT NOT NULL,
      health TEXT NOT NULL,
      brood TEXT NOT NULL,
      issues TEXT,
      confidence INTEGER NOT NULL,
      file_path TEXT,
      FOREIGN KEY (hive_id) REFERENCES hives(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS camera_insights (
      hive_id TEXT PRIMARY KEY,
      health TEXT NOT NULL,
      brood TEXT NOT NULL,
      varroa TEXT NOT NULL,
      issues TEXT NOT NULL,
      confidence INTEGER NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (hive_id) REFERENCES hives(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS hive_invites (
      id TEXT PRIMARY KEY,
      token TEXT NOT NULL UNIQUE,
      hive_id TEXT NOT NULL,
      invited_email TEXT,
      role TEXT NOT NULL,
      created_by_user_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      accepted_at TEXT,
      accepted_by_user_id TEXT,
      revoked_at TEXT,
      FOREIGN KEY (hive_id) REFERENCES hives(id) ON DELETE CASCADE,
      FOREIGN KEY (created_by_user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (accepted_by_user_id) REFERENCES users(id) ON DELETE SET NULL
    );
  `);
}

function seedUrbanChecks(userId, checks = URBAN_CHECKLIST) {
  const insert = db.prepare(`
    INSERT OR REPLACE INTO urban_checks
      (user_id, check_id, text, info, done, sort_order)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  checks.forEach((item, index) => {
    insert.run(userId, item.id, item.text, item.info, item.done ? 1 : 0, index);
  });
}

function insertHive(userId, hive) {
  db.prepare(`
    INSERT INTO hives (
      id, owner_id, number, name, location, color, queen_year, queen_color, queen_name,
      frames, supers, strength, last_inspection, qr_code, sensor_weight_json,
      sensor_temperature_json, sensor_humidity_json, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    hive.id,
    userId,
    hive.number,
    hive.name,
    hive.location,
    hive.color,
    hive.queenYear,
    hive.queenColor,
    hive.queenName,
    hive.frames,
    hive.supers,
    hive.strength,
    hive.lastInspection,
    hive.qrCode,
    JSON.stringify(hive.sensors.weight),
    JSON.stringify(hive.sensors.temperature),
    JSON.stringify(hive.sensors.humidity),
    nowIso(),
  );

  db.prepare(`
    INSERT INTO hive_members (hive_id, user_id, role, created_at)
    VALUES (?, ?, ?, ?)
  `).run(hive.id, userId, "owner", nowIso());

  const insertQueenHistory = db.prepare(`
    INSERT INTO queen_history (id, hive_id, year, name, color, origin, notes, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  hive.queenHistory.forEach((entry, index) => {
    insertQueenHistory.run(
      makeId("qh"),
      hive.id,
      entry.year,
      entry.name,
      entry.color,
      entry.origin || "",
      entry.notes || "",
      index,
    );
  });

  const insertNote = db.prepare(`
    INSERT INTO notes (id, hive_id, date, text, type)
    VALUES (?, ?, ?, ?, ?)
  `);
  hive.notes.forEach((entry) => {
    insertNote.run(entry.id || makeId("n"), hive.id, entry.date, entry.text, entry.type);
  });

  const insertTreatment = db.prepare(`
    INSERT INTO treatments (id, hive_id, date, type, method, dose, notes, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  hive.treatments.forEach((entry) => {
    insertTreatment.run(
      entry.id || makeId("t"),
      hive.id,
      entry.date,
      entry.type,
      entry.method || "",
      entry.dose || "",
      entry.notes || "",
      entry.status || "planned",
    );
  });

  const insertVoice = db.prepare(`
    INSERT INTO voice_notes (id, hive_id, date, duration, label, text, audio_path)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  hive.voiceNotes.forEach((entry) => {
    insertVoice.run(
      entry.id || makeId("v"),
      hive.id,
      entry.date,
      entry.duration,
      entry.label,
      entry.text || "",
      entry.audioUrl ?? entry.audioPath ?? null,
    );
  });

  const insertHarvest = db.prepare(`
    INSERT INTO honey_harvests (id, hive_id, year, spring, summer, total)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  hive.honeyHarvests.forEach((entry) => {
    insertHarvest.run(
      makeId("hy"),
      hive.id,
      entry.year,
      entry.spring,
      entry.summer,
      entry.total,
    );
  });

  const insertPhoto = db.prepare(`
    INSERT INTO photos (id, hive_id, date, label, health, brood, issues, confidence, file_path)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  hive.photos.forEach((entry) => {
    insertPhoto.run(
      entry.id || makeId("p"),
      hive.id,
      entry.date,
      entry.label,
      entry.analysis.health,
      entry.analysis.brood,
      entry.analysis.issues ?? null,
      entry.analysis.confidence,
      entry.imageUrl ?? entry.filePath ?? null,
    );
  });
}

function seedInitialDataForUser(userId) {
  const legacy = readLegacyState();
  const source = legacy?.hives?.length ? legacy : createInitialState();

  db.exec("BEGIN");
  try {
    seedUrbanChecks(userId, source.urbanChecks ?? URBAN_CHECKLIST);

    source.hives.forEach((hive, index) => {
      insertHive(userId, {
        ...hive,
        number: hive.number ?? hive.num ?? index + 1,
        location: hive.location ?? hive.loc ?? "",
        queenYear: hive.queenYear ?? hive.qYear ?? new Date().getFullYear(),
        queenColor: hive.queenColor ?? hive.qColor ?? "gruen",
        queenName: hive.queenName ?? hive.qName ?? "Neue Koenigin",
        lastInspection: hive.lastInspection ?? hive.lastInsp ?? todayLocal(),
        qrCode: hive.qrCode ?? hive.qr ?? `APIARY-H${index + 1}-${new Date().getFullYear()}`,
        queenHistory: hive.queenHistory ?? hive.queenHist ?? [],
        voiceNotes: hive.voiceNotes ?? hive.voice ?? [],
        honeyHarvests: hive.honeyHarvests ?? hive.honey ?? [],
        sensors: hive.sensors ?? hive.sensor,
      });
    });

    const insertInsight = db.prepare(`
      INSERT OR REPLACE INTO camera_insights
        (hive_id, health, brood, varroa, issues, confidence, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    Object.entries(source.cameraInsights ?? {}).forEach(([hiveId, entry]) => {
      insertInsight.run(
        hiveId,
        entry.health,
        entry.brood,
        entry.varroa,
        entry.issues,
        entry.confidence,
        nowIso(),
      );
    });

    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

function getUserCount() {
  return db.prepare("SELECT COUNT(*) AS count FROM users").get().count;
}

function getSessionFromToken(token) {
  const session = db.prepare(`
    SELECT sessions.token, sessions.expires_at, users.id, users.name, users.email
    FROM sessions
    JOIN users ON users.id = sessions.user_id
    WHERE sessions.token = ?
  `).get(token);

  if (!session) {
    return null;
  }

  if (new Date(session.expires_at).getTime() < Date.now()) {
    db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
    return null;
  }

  return {
    token: session.token,
    user: publicUser(session),
  };
}

function getMembership(hiveId, userId) {
  return db.prepare(`
    SELECT role
    FROM hive_members
    WHERE hive_id = ? AND user_id = ?
  `).get(hiveId, userId);
}

function canWrite(role) {
  return role === "owner" || role === "admin" || role === "editor";
}

function canManage(role) {
  return role === "owner" || role === "admin";
}

function inviteRoleLabel(role) {
  return role === "admin" || role === "editor" || role === "viewer" ? role : "viewer";
}

function getHiveMembers(hiveId) {
  return db.prepare(`
    SELECT users.id, users.name, users.email, hive_members.role
    FROM hive_members
    JOIN users ON users.id = hive_members.user_id
    WHERE hive_members.hive_id = ?
    ORDER BY CASE hive_members.role
      WHEN 'owner' THEN 0
      WHEN 'admin' THEN 1
      WHEN 'editor' THEN 2
      ELSE 3
    END, users.name
  `).all(hiveId).map((row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
  }));
}

function serializeHive(hiveId, userId) {
  const hive = db.prepare(`
    SELECT
      hives.*,
      hive_members.role AS current_user_role
    FROM hives
    JOIN hive_members ON hive_members.hive_id = hives.id
    WHERE hives.id = ? AND hive_members.user_id = ?
  `).get(hiveId, userId);

  if (!hive) {
    return null;
  }

  const notes = db.prepare(`
    SELECT id, date, text, type
    FROM notes
    WHERE hive_id = ?
    ORDER BY date DESC, id DESC
  `).all(hiveId);

  const treatments = db.prepare(`
    SELECT id, date, type, method, dose, notes, status
    FROM treatments
    WHERE hive_id = ?
    ORDER BY date ASC, id ASC
  `).all(hiveId);

  const queenHistory = db.prepare(`
    SELECT year, name, color, origin, notes
    FROM queen_history
    WHERE hive_id = ?
    ORDER BY sort_order ASC
  `).all(hiveId);

  const voiceNotes = db.prepare(`
    SELECT id, date, duration, label, text, audio_path
    FROM voice_notes
    WHERE hive_id = ?
    ORDER BY date DESC, id DESC
  `).all(hiveId).map((entry) => ({
    id: entry.id,
    date: entry.date,
    duration: entry.duration,
    label: entry.label,
    text: entry.text,
    audioUrl: entry.audio_path,
  }));

  const honeyHarvests = db.prepare(`
    SELECT year, spring, summer, total
    FROM honey_harvests
    WHERE hive_id = ?
    ORDER BY year DESC
  `).all(hiveId);

  const photos = db.prepare(`
    SELECT id, date, label, health, brood, issues, confidence, file_path
    FROM photos
    WHERE hive_id = ?
    ORDER BY date DESC, id DESC
  `).all(hiveId).map((entry) => ({
    id: entry.id,
    date: entry.date,
    label: entry.label,
    imageUrl: entry.file_path,
    analysis: {
      health: entry.health,
      brood: entry.brood,
      issues: entry.issues,
      confidence: entry.confidence,
    },
  }));

  return {
    id: hive.id,
    name: hive.name,
    number: hive.number,
    location: hive.location,
    color: hive.color,
    queenYear: hive.queen_year,
    queenColor: hive.queen_color,
    queenName: hive.queen_name,
    frames: hive.frames,
    supers: hive.supers,
    strength: hive.strength,
    lastInspection: hive.last_inspection,
    qrCode: hive.qr_code,
    notes,
    treatments,
    queenHistory,
    voiceNotes,
    honeyHarvests,
    photos,
    sensors: {
      weight: JSON.parse(hive.sensor_weight_json),
      temperature: JSON.parse(hive.sensor_temperature_json),
      humidity: JSON.parse(hive.sensor_humidity_json),
    },
    members: getHiveMembers(hiveId),
    currentUserRole: hive.current_user_role,
  };
}

function inviteSummary(row) {
  return {
    token: row.token,
    role: row.role,
    invitedEmail: row.invited_email,
    createdAt: row.created_at,
    acceptedAt: row.accepted_at,
    revokedAt: row.revoked_at,
    inviteUrl: `${appOrigin}/invite/${row.token}`,
    hive: {
      id: row.hive_id,
      name: row.hive_name,
    },
    createdBy: row.created_by_name
      ? {
          id: row.created_by_user_id,
          name: row.created_by_name,
          email: row.created_by_email,
        }
      : null,
  };
}

function getInviteByToken(token) {
  const row = db.prepare(`
    SELECT
      hive_invites.*,
      hives.name AS hive_name,
      users.name AS created_by_name,
      users.email AS created_by_email
    FROM hive_invites
    JOIN hives ON hives.id = hive_invites.hive_id
    JOIN users ON users.id = hive_invites.created_by_user_id
    WHERE hive_invites.token = ?
  `).get(token);

  return row ? inviteSummary(row) : null;
}

function bootstrapForUser(userId) {
  const currentUser = publicUser(
    db.prepare("SELECT id, name, email FROM users WHERE id = ?").get(userId),
  );
  const hiveIds = db.prepare(`
    SELECT hives.id
    FROM hives
    JOIN hive_members ON hive_members.hive_id = hives.id
    WHERE hive_members.user_id = ?
    ORDER BY hives.number ASC
  `).all(userId).map((row) => row.id);

  const hives = hiveIds.map((hiveId) => serializeHive(hiveId, userId)).filter(Boolean);
  const urbanChecks = db.prepare(`
    SELECT check_id AS id, text, info, done
    FROM urban_checks
    WHERE user_id = ?
    ORDER BY sort_order ASC
  `).all(userId).map((row) => ({
    ...row,
    done: Boolean(row.done),
  }));

  const cameraInsightsRows = db.prepare(`
    SELECT hive_id, health, brood, varroa, issues, confidence
    FROM camera_insights
    WHERE hive_id IN (
      SELECT hive_id FROM hive_members WHERE user_id = ?
    )
  `).all(userId);

  const cameraInsights = Object.fromEntries(
    cameraInsightsRows.map((row) => [
      row.hive_id,
      {
        health: row.health,
        brood: row.brood,
        varroa: row.varroa,
        issues: row.issues,
        confidence: row.confidence,
      },
    ]),
  );

  return {
    currentUser,
    hives,
    urbanChecks,
    cameraInsights,
  };
}

function bearerToken(request) {
  const header = request.headers.authorization || "";
  if (!header.startsWith("Bearer ")) {
    return null;
  }

  return header.slice("Bearer ".length);
}

function requireAuth(request, response, next) {
  const token = bearerToken(request);
  const session = token ? getSessionFromToken(token) : null;

  if (!session) {
    response.status(401).json({ error: "Session ungueltig oder abgelaufen." });
    return;
  }

  request.auth = session;
  next();
}

function withWritableHive(request, response, next) {
  const membership = getMembership(request.params.hiveId, request.auth.user.id);

  if (!membership) {
    response.status(404).json({ error: "Volk nicht gefunden." });
    return;
  }

  if (!canWrite(membership.role)) {
    response.status(403).json({ error: "Keine Schreibrechte fuer dieses Volk." });
    return;
  }

  request.membership = membership;
  next();
}

createTables();
ensureColumn("voice_notes", "audio_path TEXT");
ensureColumn("photos", "file_path TEXT");

app.use("/uploads", express.static(uploadsDir));

app.get("/api/health", (_request, response) => {
  response.json({ ok: true });
});

app.post("/api/auth/register", (request, response) => {
  const payload = request.body ?? {};
  const name = payload.name?.trim();
  const email = payload.email?.trim().toLowerCase();
  const password = payload.password ?? "";

  if (!name || !email || password.length < 8) {
    response.status(400).json({ error: "Name, E-Mail und Passwort mit mindestens 8 Zeichen sind Pflicht." });
    return;
  }

  const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
  if (existing) {
    response.status(409).json({ error: "Diese E-Mail ist bereits registriert." });
    return;
  }

  const userId = makeId("u");
  const isFirstUser = getUserCount() === 0;

  db.prepare(`
    INSERT INTO users (id, name, email, password_hash, created_at)
    VALUES (?, ?, ?, ?, ?)
  `).run(userId, name, email, hashPassword(password), nowIso());

  if (isFirstUser) {
    seedInitialDataForUser(userId);
  } else {
    seedUrbanChecks(userId);
  }

  const session = createSession(userId);
  response.status(201).json({
    user: { id: userId, name, email },
    session,
  });
});

app.post("/api/auth/login", (request, response) => {
  const email = request.body?.email?.trim().toLowerCase();
  const password = request.body?.password ?? "";

  const user = db.prepare(`
    SELECT id, name, email, password_hash
    FROM users
    WHERE email = ?
  `).get(email);

  if (!user || !verifyPassword(password, user.password_hash)) {
    response.status(401).json({ error: "E-Mail oder Passwort stimmen nicht." });
    return;
  }

  const session = createSession(user.id);
  response.json({
    user: publicUser(user),
    session,
  });
});

app.get("/api/bootstrap", requireAuth, (request, response) => {
  response.json(bootstrapForUser(request.auth.user.id));
});

app.delete("/api/account", requireAuth, (request, response) => {
  const password = request.body?.password ?? "";
  const confirmation = request.body?.confirmation?.trim().toUpperCase();
  const user = getUserWithPassword(request.auth.user.id);

  if (!user || !verifyPassword(password, user.password_hash)) {
    response.status(401).json({ error: "Passwort stimmt nicht." });
    return;
  }

  if (confirmation !== "LOESCHEN") {
    response.status(400).json({ error: "Bitte bestaetige die Loeschung mit LOESCHEN." });
    return;
  }

  const ownedHiveCount = db.prepare(`
    SELECT COUNT(*) AS count
    FROM hives
    WHERE owner_id = ?
  `).get(user.id).count;
  const memberHiveCount = db.prepare(`
    SELECT COUNT(*) AS count
    FROM hive_members
    WHERE user_id = ?
  `).get(user.id).count;

  db.exec("BEGIN");
  try {
    db.prepare("DELETE FROM users WHERE id = ?").run(user.id);
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }

  response.json({
    deleted: true,
    summary: {
      ownedHiveCount,
      memberHiveCount,
    },
  });
});

app.get("/api/invites/:token", (request, response) => {
  const invite = getInviteByToken(request.params.token);
  if (!invite) {
    response.status(404).json({ error: "Einladung nicht gefunden." });
    return;
  }

  response.json({
    invite,
  });
});

app.post("/api/hives", requireAuth, (request, response) => {
  const payload = request.body ?? {};
  const userId = request.auth.user.id;
  const nextNumber =
    db.prepare(`
      SELECT COALESCE(MAX(number), 0) AS max_number
      FROM hives
      WHERE owner_id = ?
    `).get(userId).max_number + 1;
  const currentYear = new Date().getFullYear();
  const hiveId = makeId("h");

  db.prepare(`
    INSERT INTO hives (
      id, owner_id, number, name, location, color, queen_year, queen_color, queen_name,
      frames, supers, strength, last_inspection, qr_code, sensor_weight_json,
      sensor_temperature_json, sensor_humidity_json, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    hiveId,
    userId,
    nextNumber,
    payload.name || `Volk ${nextNumber}`,
    payload.location || "Neuer Standort",
    HIVE_COLORS[nextNumber % HIVE_COLORS.length],
    Number.parseInt(payload.queenYear, 10) || currentYear,
    payload.queenColor || "gruen",
    payload.queenName || "Neue Koenigin",
    Number.parseInt(payload.frames, 10) || 10,
    0,
    payload.strength || "mittel",
    todayLocal(),
    `APIARY-H${nextNumber}-${currentYear}`,
    JSON.stringify([30.1, 30.4, 30.7, 30.5, 31.0, 31.4, 31.8]),
    JSON.stringify([17, 18, 19, 19, 20, 21, 21]),
    JSON.stringify([63, 61, 59, 57, 56, 55, 54]),
    nowIso(),
  );

  db.prepare(`
    INSERT INTO hive_members (hive_id, user_id, role, created_at)
    VALUES (?, ?, ?, ?)
  `).run(hiveId, userId, "owner", nowIso());

  db.prepare(`
    INSERT INTO queen_history (id, hive_id, year, name, color, origin, notes, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    makeId("qh"),
    hiveId,
    Number.parseInt(payload.queenYear, 10) || currentYear,
    payload.queenName || "Neue Koenigin",
    payload.queenColor || "gruen",
    payload.queenOrigin || "Unbekannt",
    "",
    0,
  );

  response.status(201).json({
    hive: serializeHive(hiveId, userId),
  });
});

app.post("/api/hives/:hiveId/notes", requireAuth, withWritableHive, (request, response) => {
  const payload = request.body ?? {};
  if (!payload.text?.trim()) {
    response.status(400).json({ error: "Notiztext fehlt." });
    return;
  }

  db.prepare(`
    INSERT INTO notes (id, hive_id, date, text, type)
    VALUES (?, ?, ?, ?, ?)
  `).run(makeId("n"), request.params.hiveId, todayLocal(), payload.text.trim(), payload.type || "inspection");

  db.prepare(`
    UPDATE hives
    SET last_inspection = ?
    WHERE id = ?
  `).run(todayLocal(), request.params.hiveId);

  response.status(201).json({
    hive: serializeHive(request.params.hiveId, request.auth.user.id),
  });
});

app.post("/api/hives/:hiveId/treatments", requireAuth, withWritableHive, (request, response) => {
  const payload = request.body ?? {};
  db.prepare(`
    INSERT INTO treatments (id, hive_id, date, type, method, dose, notes, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    makeId("t"),
    request.params.hiveId,
    payload.date || todayLocal(),
    payload.type || "Ameisensaeure",
    payload.method || "Offen",
    payload.dose || "-",
    payload.notes || "",
    "planned",
  );

  response.status(201).json({
    hive: serializeHive(request.params.hiveId, request.auth.user.id),
  });
});

app.post("/api/hives/:hiveId/voice-notes", requireAuth, withWritableHive, (request, response) => {
  const payload = request.body ?? {};
  const seconds = Number.parseInt(payload.seconds ?? "0", 10);
  const audioPath = saveUploadedMedia(
    payload.audioDataUrl,
    "voice-notes",
    request.params.hiveId,
    "audio/wav",
  );
  db.prepare(`
    INSERT INTO voice_notes (id, hive_id, date, duration, label, text, audio_path)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    makeId("v"),
    request.params.hiveId,
    todayLocal(),
    `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`,
    payload.label || "Neue Sprachnotiz",
    audioPath ? "Audio gespeichert." : "Transkription wird vorbereitet.",
    audioPath,
  );

  response.status(201).json({
    hive: serializeHive(request.params.hiveId, request.auth.user.id),
  });
});

app.post("/api/hives/:hiveId/camera-analysis", requireAuth, withWritableHive, (request, response) => {
  const hive = serializeHive(request.params.hiveId, request.auth.user.id);
  if (!hive) {
    response.status(404).json({ error: "Volk nicht gefunden." });
    return;
  }

  const analysis = createAnalysis(hive.name);
  const photoPath = saveUploadedMedia(
    request.body?.photoDataUrl,
    "photos",
    request.params.hiveId,
    `image/${request.body?.format || "jpeg"}`,
  );
  db.prepare(`
    INSERT OR REPLACE INTO camera_insights
      (hive_id, health, brood, varroa, issues, confidence, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    request.params.hiveId,
    analysis.health,
    analysis.brood,
    analysis.varroa,
    analysis.issues,
    analysis.confidence,
    nowIso(),
  );

  db.prepare(`
    INSERT INTO photos (id, hive_id, date, label, health, brood, issues, confidence, file_path)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    makeId("p"),
    request.params.hiveId,
    todayLocal(),
    "Neue KI-Analyse",
    analysis.health.toLowerCase(),
    analysis.brood,
    analysis.issues.includes("Keine") ? null : analysis.issues,
    analysis.confidence,
    photoPath,
  );

  response.status(201).json({
    hive: serializeHive(request.params.hiveId, request.auth.user.id),
    analysis,
  });
});

app.post("/api/hives/:hiveId/members", requireAuth, (request, response) => {
  const membership = getMembership(request.params.hiveId, request.auth.user.id);
  if (!membership) {
    response.status(404).json({ error: "Volk nicht gefunden." });
    return;
  }

  if (!canManage(membership.role)) {
    response.status(403).json({ error: "Nur Owner oder Admin duerfen Mitglieder verwalten." });
    return;
  }

  const email = request.body?.email?.trim().toLowerCase();
  const role = inviteRoleLabel(request.body?.role);
  if (!email) {
    response.status(400).json({ error: "E-Mail fuer Einladung fehlt." });
    return;
  }

  const member = db.prepare("SELECT id, name, email FROM users WHERE email = ?").get(email);
  if (!member) {
    response.status(404).json({ error: "Diese Person hat noch keinen Account. Erst registrieren, dann einladen." });
    return;
  }

  db.prepare(`
    INSERT INTO hive_members (hive_id, user_id, role, created_at)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(hive_id, user_id) DO UPDATE SET role = excluded.role
  `).run(request.params.hiveId, member.id, role, nowIso());

  response.status(201).json({
    hive: serializeHive(request.params.hiveId, request.auth.user.id),
  });
});

app.post("/api/hives/:hiveId/invite-links", requireAuth, (request, response) => {
  const membership = getMembership(request.params.hiveId, request.auth.user.id);
  if (!membership) {
    response.status(404).json({ error: "Volk nicht gefunden." });
    return;
  }

  if (!canManage(membership.role)) {
    response.status(403).json({ error: "Nur Owner oder Admin duerfen Invite-Links erzeugen." });
    return;
  }

  const token = randomBytes(24).toString("hex");
  const inviteId = makeId("inv");
  const role = inviteRoleLabel(request.body?.role);
  const invitedEmail = request.body?.email?.trim().toLowerCase() || null;

  db.prepare(`
    INSERT INTO hive_invites (
      id, token, hive_id, invited_email, role, created_by_user_id, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    inviteId,
    token,
    request.params.hiveId,
    invitedEmail,
    role,
    request.auth.user.id,
    nowIso(),
  );

  response.status(201).json({
    invite: getInviteByToken(token),
  });
});

app.post("/api/invites/:token/accept", requireAuth, (request, response) => {
  const invite = getInviteByToken(request.params.token);
  if (!invite) {
    response.status(404).json({ error: "Einladung nicht gefunden." });
    return;
  }

  if (invite.revokedAt) {
    response.status(410).json({ error: "Diese Einladung wurde widerrufen." });
    return;
  }

  if (invite.acceptedAt) {
    response.status(409).json({ error: "Diese Einladung wurde bereits angenommen." });
    return;
  }

  if (invite.invitedEmail && invite.invitedEmail !== request.auth.user.email) {
    response.status(403).json({ error: "Diese Einladung ist fuer eine andere E-Mail-Adresse bestimmt." });
    return;
  }

  const existing = getMembership(invite.hive.id, request.auth.user.id);
  if (!existing) {
    db.prepare(`
      INSERT INTO hive_members (hive_id, user_id, role, created_at)
      VALUES (?, ?, ?, ?)
    `).run(invite.hive.id, request.auth.user.id, invite.role, nowIso());
  } else if (existing.role === "viewer" && invite.role !== "viewer") {
    db.prepare(`
      UPDATE hive_members
      SET role = ?
      WHERE hive_id = ? AND user_id = ?
    `).run(invite.role, invite.hive.id, request.auth.user.id);
  }

  db.prepare(`
    UPDATE hive_invites
    SET accepted_at = ?, accepted_by_user_id = ?
    WHERE token = ?
  `).run(nowIso(), request.auth.user.id, request.params.token);

  response.json({
    hive: serializeHive(invite.hive.id, request.auth.user.id),
  });
});

app.patch("/api/urban-checks/:checkId/toggle", requireAuth, (request, response) => {
  db.prepare(`
    UPDATE urban_checks
    SET done = CASE done WHEN 1 THEN 0 ELSE 1 END
    WHERE user_id = ? AND check_id = ?
  `).run(request.auth.user.id, request.params.checkId);

  const urbanChecks = db.prepare(`
    SELECT check_id AS id, text, info, done
    FROM urban_checks
    WHERE user_id = ?
    ORDER BY sort_order ASC
  `).all(request.auth.user.id).map((row) => ({
    ...row,
    done: Boolean(row.done),
  }));

  response.json({ urbanChecks });
});

app.post("/api/auth/logout", requireAuth, (request, response) => {
  db.prepare("DELETE FROM sessions WHERE token = ?").run(request.auth.token);
  response.status(204).end();
});

if (existsSync(clientDistDir)) {
  app.use(express.static(clientDistDir, { index: false }));

  app.get(/^(?!\/api(?:\/|$)).*/, (_request, response) => {
    response.sendFile(resolve(clientDistDir, "index.html"));
  });
}

app.listen(port, () => {
  console.log(`Apiary API listening on http://127.0.0.1:${port}`);
  console.log(`Using SQLite database at ${databaseFile}`);
  console.log(`Invite links point to ${appOrigin}`);
});
