import { Router, type IRouter } from "express";
import { desc, eq } from "drizzle-orm";
import { db, neighborhoodLogsTable } from "@workspace/db";
import {
  CreateNeighborhoodLogBody,
  CreateNeighborhoodLogParams,
  ListNeighborhoodLogsParams,
} from "@workspace/api-zod";
import { requireAuth } from "../lib/auth";
import { requireHiveAccess, requireRequestUser } from "../lib/permissions";
import { recordAuditEvent } from "../lib/audit";

const router: IRouter = Router();

router.get("/hives/:hiveId/neighborhood-logs", requireAuth, async (req, res): Promise<void> => {
  const params = ListNeighborhoodLogsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const access = await requireHiveAccess(req, res, params.data.hiveId);
  if (!access) return;

  const logs = await db
    .select()
    .from(neighborhoodLogsTable)
    .where(eq(neighborhoodLogsTable.hiveId, params.data.hiveId))
    .orderBy(desc(neighborhoodLogsTable.createdAt));

  res.json(logs);
});

router.post("/hives/:hiveId/neighborhood-logs", requireAuth, async (req, res): Promise<void> => {
  const params = CreateNeighborhoodLogParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const access = await requireHiveAccess(req, res, params.data.hiveId, "editor");
  if (!access) return;

  const parsed = CreateNeighborhoodLogBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const user = await requireRequestUser(req, res);
  if (!user) return;

  const [log] = await db
    .insert(neighborhoodLogsTable)
    .values({
      hiveId: params.data.hiveId,
      userId: user.id,
      kind: parsed.data.kind,
      title: parsed.data.title,
      content: parsed.data.content,
    })
    .returning();

  await recordAuditEvent({
    action: "neighborhood_log.create",
    entityType: "neighborhood_log",
    entityId: log.id,
    hiveId: params.data.hiveId,
    actorUserId: user.id,
    metadata: { kind: log.kind, title: log.title },
    req,
  });

  res.status(201).json(log);
});

export default router;
