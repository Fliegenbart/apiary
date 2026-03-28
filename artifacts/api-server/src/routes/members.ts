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
import { requireHiveAccess, requireRequestUser } from "../lib/permissions";
import { recordAuditEvent } from "../lib/audit";

const router: IRouter = Router();

router.get("/hives/:hiveId/members", requireAuth, async (req, res): Promise<void> => {
  const params = ListMembersParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const access = await requireHiveAccess(req, res, params.data.hiveId);
  if (!access) return;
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
  const access = await requireHiveAccess(req, res, params.data.hiveId, "admin");
  if (!access) return;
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

  await recordAuditEvent({
    action: "member.invite",
    entityType: "member",
    entityId: member.id,
    hiveId: params.data.hiveId,
    actorUserId: req.user?.id ?? null,
    metadata: { invitedEmail: parsed.data.email, role: parsed.data.role },
    req,
  });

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
  const access = await requireHiveAccess(req, res, params.data.hiveId, "admin");
  if (!access) return;
  await recordAuditEvent({
    action: "member.remove",
    entityType: "member",
    entityId: params.data.memberId,
    hiveId: params.data.hiveId,
    actorUserId: req.user?.id ?? null,
    metadata: {},
    req,
  });
  await db.delete(hiveMembersTable).where(eq(hiveMembersTable.id, params.data.memberId));
  res.sendStatus(204);
});

router.post("/hives/:hiveId/invite-link", requireAuth, async (req, res): Promise<void> => {
  const params = CreateInviteLinkParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const access = await requireHiveAccess(req, res, params.data.hiveId, "admin");
  if (!access) return;
  const parsed = CreateInviteLinkBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const user = await requireRequestUser(req, res);
  if (!user) return;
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

  await recordAuditEvent({
    action: "invite_link.create",
    entityType: "invite_link",
    entityId: link.id,
    hiveId: params.data.hiveId,
    actorUserId: user.id,
    metadata: { role: parsed.data.role, expiresAt },
    req,
  });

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

  const user = await requireRequestUser(req, res);
  if (!user) return;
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
    await recordAuditEvent({
      action: "member.accept_invite",
      entityType: "member",
      hiveId: link.hiveId,
      actorUserId: user.id,
      metadata: { token: params.data.token, role: link.role },
      req,
    });
  }

  res.json({ message: "Einladung angenommen" });
});

export default router;
