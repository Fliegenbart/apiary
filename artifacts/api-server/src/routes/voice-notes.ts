import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, voiceNotesTable } from "@workspace/db";
import { ListVoiceNotesParams, UploadVoiceNoteParams } from "@workspace/api-zod";
import { requireAuth } from "../lib/auth";
import { uploadAudio } from "../lib/upload";

const router: IRouter = Router();

router.get("/hives/:hiveId/voice-notes", requireAuth, async (req, res): Promise<void> => {
  const params = ListVoiceNotesParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const notes = await db
    .select()
    .from(voiceNotesTable)
    .where(eq(voiceNotesTable.hiveId, params.data.hiveId))
    .orderBy(desc(voiceNotesTable.createdAt));
  res.json(notes);
});

router.post("/hives/:hiveId/voice-notes", requireAuth, uploadAudio.single("audio"), async (req, res): Promise<void> => {
  const params = UploadVoiceNoteParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const file = req.file;
  if (!file) {
    res.status(400).json({ error: "Keine Audiodatei hochgeladen" });
    return;
  }

  const user = (req as any).user;
  const duration = parseFloat(req.body?.duration) || null;

  const [voiceNote] = await db
    .insert(voiceNotesTable)
    .values({
      hiveId: params.data.hiveId,
      userId: user.id,
      filename: file.filename,
      url: `/api/uploads/audio/${file.filename}`,
      duration,
    })
    .returning();

  res.status(201).json(voiceNote);
});

export default router;
