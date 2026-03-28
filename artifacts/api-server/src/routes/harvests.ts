import { Router, type IRouter } from "express";
import { eq, desc, inArray } from "drizzle-orm";
import { db, harvestsTable, hivesTable, hiveMembersTable } from "@workspace/db";
import { CreateHarvestBody, CreateHarvestParams, ListHiveHarvestsParams } from "@workspace/api-zod";
import { requireAuth } from "../lib/auth";
import { requireHiveAccess, requireRequestUser } from "../lib/permissions";
import { recordAuditEvent } from "../lib/audit";

const router: IRouter = Router();

router.get("/hives/:hiveId/harvests", requireAuth, async (req, res): Promise<void> => {
  const params = ListHiveHarvestsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const access = await requireHiveAccess(req, res, params.data.hiveId);
  if (!access) return;
  const harvests = await db
    .select()
    .from(harvestsTable)
    .where(eq(harvestsTable.hiveId, params.data.hiveId))
    .orderBy(desc(harvestsTable.harvestDate));

  const [hive] = await db.select().from(hivesTable).where(eq(hivesTable.id, params.data.hiveId));
  res.json(harvests.map((h) => ({ ...h, hiveName: hive?.name || null })));
});

router.post("/hives/:hiveId/harvests", requireAuth, async (req, res): Promise<void> => {
  const params = CreateHarvestParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const access = await requireHiveAccess(req, res, params.data.hiveId, "editor");
  if (!access) return;
  const parsed = CreateHarvestBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const user = await requireRequestUser(req, res);
  if (!user) return;
  const [harvest] = await db
    .insert(harvestsTable)
    .values({
      hiveId: params.data.hiveId,
      userId: user.id,
      ...parsed.data,
    })
    .returning();

  const [hive] = await db.select().from(hivesTable).where(eq(hivesTable.id, harvest.hiveId));
  await recordAuditEvent({
    action: "harvest.create",
    entityType: "harvest",
    entityId: harvest.id,
    hiveId: harvest.hiveId,
    actorUserId: user.id,
    metadata: { amount: harvest.amount, quality: harvest.quality },
    req,
  });
  res.status(201).json({ ...harvest, hiveName: hive?.name || null });
});

router.get("/harvests", requireAuth, async (req, res): Promise<void> => {
  const user = await requireRequestUser(req, res);
  if (!user) return;
  const ownHives = await db.select({ id: hivesTable.id, name: hivesTable.name }).from(hivesTable).where(eq(hivesTable.userId, user.id));
  const memberEntries = await db.select().from(hiveMembersTable).where(eq(hiveMembersTable.userId, user.id));
  const allHiveIds = [...new Set([...ownHives.map((h) => h.id), ...memberEntries.map((m) => m.hiveId)])];

  if (allHiveIds.length === 0) {
    res.json([]);
    return;
  }

  const harvests = await db
    .select()
    .from(harvestsTable)
    .where(inArray(harvestsTable.hiveId, allHiveIds))
    .orderBy(desc(harvestsTable.harvestDate));

  const hiveMap = new Map<number, string>();
  for (const h of ownHives) hiveMap.set(h.id, h.name);
  const missingIds = allHiveIds.filter((id) => !hiveMap.has(id));
  if (missingIds.length > 0) {
    const more = await db.select({ id: hivesTable.id, name: hivesTable.name }).from(hivesTable).where(inArray(hivesTable.id, missingIds));
    for (const h of more) hiveMap.set(h.id, h.name);
  }

  res.json(harvests.map((h) => ({ ...h, hiveName: hiveMap.get(h.hiveId) || null })));
});

export default router;
