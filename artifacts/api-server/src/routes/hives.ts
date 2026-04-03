import { Router, type IRouter } from "express";
import { eq, or } from "drizzle-orm";
import { db, hivesTable, hiveMembersTable } from "@workspace/db";
import { CreateHiveBody, UpdateHiveBody, GetHiveParams, UpdateHiveParams, DeleteHiveParams } from "@workspace/api-zod";
import { requireAuth } from "../lib/auth";
import { requireHiveAccess, requireRequestUser } from "../lib/permissions";
import { recordAuditEvent } from "../lib/audit";

const router: IRouter = Router();

router.get("/hives", requireAuth, async (req, res): Promise<void> => {
  const user = await requireRequestUser(req, res);
  if (!user) return;

  const ownHives = await db.select().from(hivesTable).where(eq(hivesTable.userId, user.id));

  const memberEntries = await db.select().from(hiveMembersTable).where(eq(hiveMembersTable.userId, user.id));
  const memberHiveIds = memberEntries.map((m) => m.hiveId).filter((id) => !ownHives.some((h) => h.id === id));

  let sharedHives: typeof ownHives = [];
  if (memberHiveIds.length > 0) {
    sharedHives = await db
      .select()
      .from(hivesTable)
      .where(or(...memberHiveIds.map((id) => eq(hivesTable.id, id))));
  }

  res.json([...ownHives, ...sharedHives]);
});

router.post("/hives", requireAuth, async (req, res): Promise<void> => {
  const user = await requireRequestUser(req, res);
  if (!user) return;
  const parsed = CreateHiveBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [hive] = await db
    .insert(hivesTable)
    .values({
      ...parsed.data,
      strength: parsed.data.strength || "mittel",
      status: parsed.data.status || "aktiv",
      publicCardEnabled: parsed.data.publicCardEnabled ?? false,
      userId: user.id,
    })
    .returning();

  await db.insert(hiveMembersTable).values({ hiveId: hive.id, userId: user.id, role: "owner" });
  await recordAuditEvent({
    action: "hive.create",
    entityType: "hive",
    entityId: hive.id,
    hiveId: hive.id,
    actorUserId: user.id,
    metadata: { name: hive.name, location: hive.location, siteType: hive.siteType ?? null },
    req,
  });

  res.status(201).json(hive);
});

router.get("/hives/:hiveId", requireAuth, async (req, res): Promise<void> => {
  const params = GetHiveParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const access = await requireHiveAccess(req, res, params.data.hiveId);
  if (!access) return;
  const hive = access.hive;
  res.json(hive);
});

router.patch("/hives/:hiveId", requireAuth, async (req, res): Promise<void> => {
  const params = UpdateHiveParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const access = await requireHiveAccess(req, res, params.data.hiveId, "editor");
  if (!access) return;
  const parsed = UpdateHiveBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updateData: any = {};
  if (parsed.data.name !== undefined) updateData.name = parsed.data.name;
  if (parsed.data.location !== undefined) updateData.location = parsed.data.location;
  if (parsed.data.strength !== undefined) updateData.strength = parsed.data.strength;
  if (parsed.data.status !== undefined) updateData.status = parsed.data.status;
  if (parsed.data.notes !== undefined) updateData.notes = parsed.data.notes;
  if (parsed.data.lastInspection !== undefined) updateData.lastInspection = parsed.data.lastInspection;
  if (parsed.data.weight !== undefined) updateData.weight = parsed.data.weight;
  if (parsed.data.temperature !== undefined) updateData.temperature = parsed.data.temperature;
  if (parsed.data.humidity !== undefined) updateData.humidity = parsed.data.humidity;
  if (parsed.data.siteType !== undefined) updateData.siteType = parsed.data.siteType;
  if (parsed.data.sunExposure !== undefined) updateData.sunExposure = parsed.data.sunExposure;
  if (parsed.data.windProtection !== undefined) updateData.windProtection = parsed.data.windProtection;
  if (parsed.data.waterSource !== undefined) updateData.waterSource = parsed.data.waterSource;
  if (parsed.data.sensitiveArea !== undefined) updateData.sensitiveArea = parsed.data.sensitiveArea;
  if (parsed.data.neighborNotes !== undefined) updateData.neighborNotes = parsed.data.neighborNotes;
  if (parsed.data.siteDescription !== undefined) updateData.siteDescription = parsed.data.siteDescription;
  if (parsed.data.publicCardEnabled !== undefined) updateData.publicCardEnabled = parsed.data.publicCardEnabled;
  if (parsed.data.publicCardTitle !== undefined) updateData.publicCardTitle = parsed.data.publicCardTitle;
  if (parsed.data.publicCardBody !== undefined) updateData.publicCardBody = parsed.data.publicCardBody;

  const [hive] = await db.update(hivesTable).set(updateData).where(eq(hivesTable.id, params.data.hiveId)).returning();
  if (!hive) {
    res.status(404).json({ error: "Volk nicht gefunden" });
    return;
  }
  await recordAuditEvent({
    action: "hive.update",
    entityType: "hive",
    entityId: hive.id,
    hiveId: hive.id,
    actorUserId: req.user?.id ?? null,
    metadata: { changedFields: Object.keys(updateData) },
    req,
  });
  res.json(hive);
});

router.delete("/hives/:hiveId", requireAuth, async (req, res): Promise<void> => {
  const params = DeleteHiveParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const access = await requireHiveAccess(req, res, params.data.hiveId, "owner");
  if (!access) return;
  await recordAuditEvent({
    action: "hive.delete",
    entityType: "hive",
    entityId: params.data.hiveId,
    hiveId: params.data.hiveId,
    actorUserId: req.user?.id ?? null,
    metadata: { name: access.hive.name },
    req,
  });
  await db.delete(hivesTable).where(eq(hivesTable.id, params.data.hiveId));
  res.sendStatus(204);
});

export default router;
