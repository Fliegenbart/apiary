import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, notesTable } from "@workspace/db";
import { CreateNoteBody, CreateNoteParams, ListNotesParams } from "@workspace/api-zod";
import { requireAuth } from "../lib/auth";
import { requireHiveAccess, requireRequestUser } from "../lib/permissions";
import { recordAuditEvent } from "../lib/audit";

const router: IRouter = Router();

router.get("/hives/:hiveId/notes", requireAuth, async (req, res): Promise<void> => {
  const params = ListNotesParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const access = await requireHiveAccess(req, res, params.data.hiveId);
  if (!access) return;
  const notes = await db
    .select()
    .from(notesTable)
    .where(eq(notesTable.hiveId, params.data.hiveId))
    .orderBy(desc(notesTable.createdAt));
  res.json(notes);
});

router.post("/hives/:hiveId/notes", requireAuth, async (req, res): Promise<void> => {
  const params = CreateNoteParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const access = await requireHiveAccess(req, res, params.data.hiveId, "editor");
  if (!access) return;
  const parsed = CreateNoteBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const user = await requireRequestUser(req, res);
  if (!user) return;
  const [note] = await db
    .insert(notesTable)
    .values({
      hiveId: params.data.hiveId,
      userId: user.id,
      content: parsed.data.content,
      type: parsed.data.type || "notiz",
    })
    .returning();
  await recordAuditEvent({
    action: "note.create",
    entityType: "note",
    entityId: note.id,
    hiveId: params.data.hiveId,
    actorUserId: user.id,
    metadata: { type: note.type },
    req,
  });
  res.status(201).json(note);
});

export default router;
