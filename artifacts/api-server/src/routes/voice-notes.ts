import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, voiceNotesTable } from "@workspace/db";
import { ListVoiceNotesParams, UploadVoiceNoteParams } from "@workspace/api-zod";
import { requireAuth } from "../lib/auth";
import { deleteUploadedFile, isAllowedAudioMimeType, uploadAudio, validateUploadedAudio } from "../lib/upload";
import { requireHiveAccess, requireRequestUser } from "../lib/permissions";
import { recordAuditEvent } from "../lib/audit";

const router: IRouter = Router();

router.get("/hives/:hiveId/voice-notes", requireAuth, async (req, res): Promise<void> => {
  const params = ListVoiceNotesParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const access = await requireHiveAccess(req, res, params.data.hiveId);
  if (!access) return;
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
  const access = await requireHiveAccess(req, res, params.data.hiveId, "editor");
  if (!access) return;

  const file = req.file;
  if (!file) {
    res.status(400).json({ error: "Keine Audiodatei hochgeladen" });
    return;
  }
  if (!isAllowedAudioMimeType(file.mimetype)) {
    await deleteUploadedFile(file.path);
    res.status(400).json({ error: "Ungültiger Audio-Dateityp" });
    return;
  }
  if (!(await validateUploadedAudio(file.path, file.mimetype))) {
    await deleteUploadedFile(file.path);
    res.status(400).json({ error: "Die Audiodatei passt nicht zum gemeldeten Dateityp." });
    return;
  }

  const user = await requireRequestUser(req, res);
  if (!user) return;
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
  await recordAuditEvent({
    action: "voice_note.upload",
    entityType: "voice_note",
    entityId: voiceNote.id,
    hiveId: params.data.hiveId,
    actorUserId: user.id,
    metadata: { filename: voiceNote.filename, duration },
    req,
  });

  res.status(201).json(voiceNote);
});

export default router;
