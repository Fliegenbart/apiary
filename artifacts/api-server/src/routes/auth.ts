import { Router, type CookieOptions, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, usersTable, sessionsTable } from "@workspace/db";
import { RegisterBody, LoginBody } from "@workspace/api-zod";
import { hashPassword, verifyPassword, createSession, requireAuth } from "../lib/auth";
import type { User } from "@workspace/db";
import { recordAuditEvent } from "../lib/audit";

const router: IRouter = Router();
const isProduction = process.env.NODE_ENV === "production";
const sessionSameSite: CookieOptions["sameSite"] = isProduction ? "none" : "lax";
const sessionCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: sessionSameSite,
  maxAge: 30 * 24 * 60 * 60 * 1000,
  path: "/",
};
const clearSessionCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: sessionSameSite,
  path: "/",
};

router.post("/auth/register", async (req, res): Promise<void> => {
  const parsed = RegisterBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { name, email, password } = parsed.data;

  const [existing] = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (existing) {
    res.status(400).json({ error: "E-Mail bereits registriert" });
    return;
  }

  const passwordHash = hashPassword(password);
  const [user] = await db.insert(usersTable).values({ name, email, passwordHash }).returning();
  const token = await createSession(user.id);

  res.cookie("session", token, sessionCookieOptions);
  await recordAuditEvent({
    action: "auth.register",
    entityType: "user",
    entityId: user.id,
    actorUserId: user.id,
    metadata: { email: user.email },
    req,
  });

  res.status(201).json({ id: user.id, name: user.name, email: user.email });
});

router.post("/auth/login", async (req, res): Promise<void> => {
  const parsed = LoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { email, password } = parsed.data;

  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email));
  if (!user || !verifyPassword(password, user.passwordHash)) {
    res.status(401).json({ error: "Ungültige Anmeldedaten" });
    return;
  }

  const token = await createSession(user.id);

  res.cookie("session", token, sessionCookieOptions);
  await recordAuditEvent({
    action: "auth.login",
    entityType: "user",
    entityId: user.id,
    actorUserId: user.id,
    metadata: { email: user.email },
    req,
  });

  res.json({ id: user.id, name: user.name, email: user.email });
});

router.post("/auth/logout", requireAuth, async (req, res): Promise<void> => {
  const token = req.cookies?.session;
  if (token) {
    await db.delete(sessionsTable).where(eq(sessionsTable.token, token));
  }
  await recordAuditEvent({
    action: "auth.logout",
    entityType: "session",
    actorUserId: req.user?.id ?? null,
    metadata: {},
    req,
  });
  res.clearCookie("session", clearSessionCookieOptions);
  res.json({ message: "Abgemeldet" });
});

router.get("/auth/me", requireAuth, async (req, res): Promise<void> => {
  const user = req.user as User;
  res.json({ id: user.id, name: user.name, email: user.email });
});

router.delete("/auth/account", requireAuth, async (req, res): Promise<void> => {
  const user = req.user as User;
  await recordAuditEvent({
    action: "auth.account.delete",
    entityType: "user",
    entityId: user.id,
    actorUserId: user.id,
    metadata: { email: user.email },
    req,
  });
  await db.delete(usersTable).where(eq(usersTable.id, user.id));
  res.clearCookie("session", clearSessionCookieOptions);
  res.json({ message: "Konto gelöscht" });
});

export default router;
