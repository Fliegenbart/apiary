import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, queenHistoryTable } from "@workspace/db";
import { GetQueenHistoryParams } from "@workspace/api-zod";
import { requireAuth } from "../lib/auth";
import { requireHiveAccess } from "../lib/permissions";

const router: IRouter = Router();

router.get("/hives/:hiveId/queen", requireAuth, async (req, res): Promise<void> => {
  const params = GetQueenHistoryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const access = await requireHiveAccess(req, res, params.data.hiveId);
  if (!access) return;
  const records = await db
    .select()
    .from(queenHistoryTable)
    .where(eq(queenHistoryTable.hiveId, params.data.hiveId))
    .orderBy(desc(queenHistoryTable.introduced));
  res.json(records);
});

export default router;
