import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, notesTable } from "@workspace/db";
import { CreateNoteBody, CreateNoteParams, ListNotesParams } from "@workspace/api-zod";
import { requireAuth } from "../lib/auth";

const router: IRouter = Router();

router.get("/hives/:hiveId/notes", requireAuth, async (req, res): Promise<void> => {
  const params = ListNotesParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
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
  const parsed = CreateNoteBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const user = (req as any).user;
  const [note] = await db
    .insert(notesTable)
    .values({
      hiveId: params.data.hiveId,
      userId: user.id,
      content: parsed.data.content,
      type: parsed.data.type || "notiz",
    })
    .returning();
  res.status(201).json(note);
});

export default router;
