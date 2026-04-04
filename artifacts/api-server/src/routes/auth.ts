import { Router, type CookieOptions, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, usersTable, sessionsTable } from "@workspace/db";
import { RegisterBody, LoginBody } from "@workspace/api-zod";
import { hashPassword, verifyPassword, createSession, hashToken, requireAuth } from "../lib/auth";
import type { User } from "@workspace/db";
import { recordAuditEvent } from "../lib/audit";
import { createFixedWindowLimiter, createRateLimitMiddleware } from "../lib/rate-limit";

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
const authRateLimit = createRateLimitMiddleware({
  keyPrefix: "auth",
  maxRequests: 10,
  windowMs: 15 * 60 * 1000,
  message: "Zu viele Anfragen. Bitte versuche es in ein paar Minuten noch einmal.",
});
const loginFailureLimiter = createFixedWindowLimiter({
  keyPrefix: "auth-login-fail",
  maxRequests: 5,
  windowMs: 30 * 60 * 1000,
});

function normalizeEmailKey(email: string) {
  return email.trim().toLowerCase();
}

router.post("/auth/register", authRateLimit, async (req, res): Promise<void> => {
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

router.post("/auth/login", authRateLimit, async (req, res): Promise<void> => {
  const parsed = LoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { email, password } = parsed.data;
  const emailKey = normalizeEmailKey(email);
  const lockout = loginFailureLimiter.check(emailKey, { consume: false });
  if (!lockout.allowed) {
    res.setHeader("Retry-After", Math.max(1, Math.ceil(lockout.retryAfterMs / 1000)).toString());
    res.status(429).json({ error: "Zu viele fehlgeschlagene Anmeldungen. Bitte warte kurz und versuche es dann erneut." });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, emailKey));
  if (!user || !verifyPassword(password, user.passwordHash)) {
    const failure = loginFailureLimiter.check(emailKey);
    if (failure.remaining === 0) {
      res.setHeader("Retry-After", Math.max(1, Math.ceil(failure.retryAfterMs / 1000)).toString());
      res.status(429).json({ error: "Zu viele fehlgeschlagene Anmeldungen. Bitte warte kurz und versuche es dann erneut." });
      return;
    }

    res.status(401).json({ error: "Ungültige Anmeldedaten" });
    return;
  }

  loginFailureLimiter.reset(emailKey);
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
    await db.delete(sessionsTable).where(eq(sessionsTable.token, hashToken(token)));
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
  if (req.cookies?.session) {
    await db.delete(sessionsTable).where(eq(sessionsTable.token, hashToken(req.cookies.session)));
  }
  res.clearCookie("session", clearSessionCookieOptions);
  res.json({ message: "Konto gelöscht" });
});

export default router;
