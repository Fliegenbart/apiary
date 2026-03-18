import { Router, type IRouter } from "express";
import { desc, eq, inArray } from "drizzle-orm";
import { db, auditEventsTable, usersTable } from "@workspace/db";
import { GetHiveParams } from "@workspace/api-zod";
import { requireAuth } from "../lib/auth";
import { requireHiveAccess } from "../lib/permissions";

const router: IRouter = Router();

type AuditEventResponse = {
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

router.get("/hives/:hiveId/audit-events", requireAuth, async (req, res): Promise<void> => {
  const params = GetHiveParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const access = await requireHiveAccess(req, res, params.data.hiveId, "admin");
  if (!access) return;

  try {
    const events = await db
      .select()
      .from(auditEventsTable)
      .where(eq(auditEventsTable.hiveId, params.data.hiveId))
      .orderBy(desc(auditEventsTable.createdAt))
      .limit(50);

    const actorMap = new Map<number, { name: string; email: string }>();
    const actorIds = [...new Set(events.map((event) => event.actorUserId).filter((id): id is number => id != null))];
    if (actorIds.length > 0) {
      const loadedActors = await db.select().from(usersTable).where(inArray(usersTable.id, actorIds));
      for (const actor of loadedActors) {
        actorMap.set(actor.id, { name: actor.name, email: actor.email });
      }
    }

    const response: AuditEventResponse[] = events.map((event) => ({
      ...event,
      metadata: (event.metadata ?? {}) as Record<string, unknown>,
      actorName: event.actorUserId ? actorMap.get(event.actorUserId)?.name ?? null : null,
      actorEmail: event.actorUserId ? actorMap.get(event.actorUserId)?.email ?? null : null,
      createdAt: event.createdAt.toISOString(),
    }));

    res.json(response);
  } catch {
    res.json([]);
  }
});

export default router;
