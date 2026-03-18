import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, treatmentsTable, hivesTable, hiveMembersTable } from "@workspace/db";
import {
  CreateTreatmentBody,
  CreateTreatmentParams,
  ListHiveTreatmentsParams,
  UpdateTreatmentParams,
  UpdateTreatmentBody,
} from "@workspace/api-zod";
import { requireAuth } from "../lib/auth";
import { inArray } from "drizzle-orm";
import { requireHiveAccess, requireRequestUser } from "../lib/permissions";
import { recordAuditEvent } from "../lib/audit";

const router: IRouter = Router();

router.get("/hives/:hiveId/treatments", requireAuth, async (req, res): Promise<void> => {
  const params = ListHiveTreatmentsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const access = await requireHiveAccess(req, res, params.data.hiveId);
  if (!access) return;
  const treatments = await db
    .select()
    .from(treatmentsTable)
    .where(eq(treatmentsTable.hiveId, params.data.hiveId))
    .orderBy(desc(treatmentsTable.plannedDate));

  const enriched = await Promise.all(
    treatments.map(async (t) => {
      const [hive] = await db.select().from(hivesTable).where(eq(hivesTable.id, t.hiveId));
      return { ...t, hiveName: hive?.name || null };
    })
  );
  res.json(enriched);
});

router.post("/hives/:hiveId/treatments", requireAuth, async (req, res): Promise<void> => {
  const params = CreateTreatmentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const access = await requireHiveAccess(req, res, params.data.hiveId, "editor");
  if (!access) return;
  const parsed = CreateTreatmentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const user = await requireRequestUser(req, res);
  if (!user) return;
  const [treatment] = await db
    .insert(treatmentsTable)
    .values({
      hiveId: params.data.hiveId,
      userId: user.id,
      ...parsed.data,
    })
    .returning();

  const [hive] = await db.select().from(hivesTable).where(eq(hivesTable.id, treatment.hiveId));
  await recordAuditEvent({
    action: "treatment.create",
    entityType: "treatment",
    entityId: treatment.id,
    hiveId: treatment.hiveId,
    actorUserId: user.id,
    metadata: { type: treatment.type, status: treatment.status },
    req,
  });
  res.status(201).json({ ...treatment, hiveName: hive?.name || null });
});

router.get("/treatments", requireAuth, async (req, res): Promise<void> => {
  const user = await requireRequestUser(req, res);
  if (!user) return;

  const ownHives = await db.select({ id: hivesTable.id, name: hivesTable.name }).from(hivesTable).where(eq(hivesTable.userId, user.id));
  const memberEntries = await db.select().from(hiveMembersTable).where(eq(hiveMembersTable.userId, user.id));
  const allHiveIds = [...new Set([...ownHives.map((h) => h.id), ...memberEntries.map((m) => m.hiveId)])];

  if (allHiveIds.length === 0) {
    res.json([]);
    return;
  }

  const treatments = await db
    .select()
    .from(treatmentsTable)
    .where(inArray(treatmentsTable.hiveId, allHiveIds))
    .orderBy(desc(treatmentsTable.plannedDate));

  const hiveMap = new Map<number, string>();
  for (const h of ownHives) hiveMap.set(h.id, h.name);
  const missingIds = allHiveIds.filter((id) => !hiveMap.has(id));
  if (missingIds.length > 0) {
    const more = await db.select({ id: hivesTable.id, name: hivesTable.name }).from(hivesTable).where(inArray(hivesTable.id, missingIds));
    for (const h of more) hiveMap.set(h.id, h.name);
  }

  res.json(treatments.map((t) => ({ ...t, hiveName: hiveMap.get(t.hiveId) || null })));
});

router.patch("/treatments/:treatmentId", requireAuth, async (req, res): Promise<void> => {
  const params = UpdateTreatmentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [existing] = await db.select().from(treatmentsTable).where(eq(treatmentsTable.id, params.data.treatmentId));
  if (!existing) {
    res.status(404).json({ error: "Behandlung nicht gefunden" });
    return;
  }
  const access = await requireHiveAccess(req, res, existing.hiveId, "editor");
  if (!access) return;
  const parsed = UpdateTreatmentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updateData: any = {};
  if (parsed.data.status !== undefined) updateData.status = parsed.data.status;
  if (parsed.data.completedDate !== undefined) updateData.completedDate = parsed.data.completedDate;
  if (parsed.data.notes !== undefined) updateData.notes = parsed.data.notes;

  const [treatment] = await db.update(treatmentsTable).set(updateData).where(eq(treatmentsTable.id, params.data.treatmentId)).returning();

  if (!treatment) {
    res.status(404).json({ error: "Behandlung nicht gefunden" });
    return;
  }

  const [hive] = await db.select().from(hivesTable).where(eq(hivesTable.id, treatment.hiveId));
  await recordAuditEvent({
    action: "treatment.update",
    entityType: "treatment",
    entityId: treatment.id,
    hiveId: treatment.hiveId,
    actorUserId: req.user?.id ?? null,
    metadata: { changedFields: Object.keys(updateData) },
    req,
  });
  res.json({ ...treatment, hiveName: hive?.name || null });
});

export default router;
