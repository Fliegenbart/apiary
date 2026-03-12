import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, hiveMembersTable, usersTable, inviteLinksTable, hivesTable } from "@workspace/db";
import {
  ListMembersParams,
  InviteMemberParams,
  InviteMemberBody,
  RemoveMemberParams,
  CreateInviteLinkParams,
  CreateInviteLinkBody,
  GetInviteParams,
  AcceptInviteParams,
} from "@workspace/api-zod";
import { requireAuth, generateToken } from "../lib/auth";

const router: IRouter = Router();

router.get("/hives/:hiveId/members", requireAuth, async (req, res): Promise<void> => {
  const params = ListMembersParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const members = await db
    .select()
    .from(hiveMembersTable)
    .where(eq(hiveMembersTable.hiveId, params.data.hiveId));

  const enriched = await Promise.all(
    members.map(async (m) => {
      const [user] = await db.select().from(usersTable).where(eq(usersTable.id, m.userId));
      return {
        ...m,
        userName: user?.name || null,
        userEmail: user?.email || null,
      };
    })
  );
  res.json(enriched);
});

router.post("/hives/:hiveId/members/invite", requireAuth, async (req, res): Promise<void> => {
  const params = InviteMemberParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = InviteMemberBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, parsed.data.email));
  if (!user) {
    res.status(404).json({ error: "Benutzer nicht gefunden" });
    return;
  }

  const [existing] = await db
    .select()
    .from(hiveMembersTable)
    .where(and(eq(hiveMembersTable.hiveId, params.data.hiveId), eq(hiveMembersTable.userId, user.id)));
  if (existing) {
    res.status(400).json({ error: "Bereits Mitglied" });
    return;
  }

  const [member] = await db
    .insert(hiveMembersTable)
    .values({
      hiveId: params.data.hiveId,
      userId: user.id,
      role: parsed.data.role,
    })
    .returning();

  res.status(201).json({
    ...member,
    userName: user.name,
    userEmail: user.email,
  });
});

router.delete("/hives/:hiveId/members/:memberId", requireAuth, async (req, res): Promise<void> => {
  const params = RemoveMemberParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  await db.delete(hiveMembersTable).where(eq(hiveMembersTable.id, params.data.memberId));
  res.sendStatus(204);
});

router.post("/hives/:hiveId/invite-link", requireAuth, async (req, res): Promise<void> => {
  const params = CreateInviteLinkParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = CreateInviteLinkBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const user = (req as any).user;
  const token = generateToken();
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  const [link] = await db
    .insert(inviteLinksTable)
    .values({
      hiveId: params.data.hiveId,
      createdBy: user.id,
      token,
      role: parsed.data.role,
      expiresAt,
    })
    .returning();

  res.status(201).json(link);
});

router.get("/invite/:token", async (req, res): Promise<void> => {
  const params = GetInviteParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [link] = await db
    .select()
    .from(inviteLinksTable)
    .where(eq(inviteLinksTable.token, params.data.token));

  if (!link || new Date() > link.expiresAt) {
    res.status(404).json({ error: "Einladung ungültig oder abgelaufen" });
    return;
  }

  const [hive] = await db.select().from(hivesTable).where(eq(hivesTable.id, link.hiveId));
  const [inviter] = await db.select().from(usersTable).where(eq(usersTable.id, link.createdBy));

  res.json({
    hiveName: hive?.name || "Unbekannt",
    role: link.role,
    invitedBy: inviter?.name || null,
  });
});

router.post("/invite/:token/accept", requireAuth, async (req, res): Promise<void> => {
  const params = AcceptInviteParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [link] = await db
    .select()
    .from(inviteLinksTable)
    .where(eq(inviteLinksTable.token, params.data.token));

  if (!link || new Date() > link.expiresAt) {
    res.status(404).json({ error: "Einladung ungültig oder abgelaufen" });
    return;
  }

  const user = (req as any).user;
  const [existing] = await db
    .select()
    .from(hiveMembersTable)
    .where(and(eq(hiveMembersTable.hiveId, link.hiveId), eq(hiveMembersTable.userId, user.id)));

  if (!existing) {
    await db.insert(hiveMembersTable).values({
      hiveId: link.hiveId,
      userId: user.id,
      role: link.role,
    });
  }

  res.json({ message: "Einladung angenommen" });
});

export default router;
