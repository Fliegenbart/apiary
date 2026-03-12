import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, photosTable } from "@workspace/db";
import { ListPhotosParams, UploadPhotoParams } from "@workspace/api-zod";
import { requireAuth } from "../lib/auth";
import { uploadPhoto } from "../lib/upload";

const router: IRouter = Router();

function mockAnalysis() {
  const healthOptions = ["Gesund", "Leicht geschwächt", "Auffällig", "Gut"];
  const broodOptions = ["Geschlossene Brut gleichmäßig", "Lückenhaftes Brutbild", "Stifte sichtbar", "Verdeckelte Brut kompakt"];
  const varroaOptions = ["Kein Befall sichtbar", "Leichter Befall (1-2%)", "Mittlerer Befall (3-5%)", "Kritisch (>5%)"];
  const issuesOptions = ["Keine Auffälligkeiten", "Weiselzellen entdeckt", "Kalkbrut vereinzelt", "Drohnenbrütig möglich"];

  return {
    health: healthOptions[Math.floor(Math.random() * healthOptions.length)],
    brood: broodOptions[Math.floor(Math.random() * broodOptions.length)],
    varroa: varroaOptions[Math.floor(Math.random() * varroaOptions.length)],
    issues: issuesOptions[Math.floor(Math.random() * issuesOptions.length)],
    confidence: Math.round((0.7 + Math.random() * 0.25) * 100) / 100,
  };
}

router.get("/hives/:hiveId/photos", requireAuth, async (req, res): Promise<void> => {
  const params = ListPhotosParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const photos = await db
    .select()
    .from(photosTable)
    .where(eq(photosTable.hiveId, params.data.hiveId))
    .orderBy(desc(photosTable.createdAt));
  res.json(photos);
});

router.post("/hives/:hiveId/photos", requireAuth, uploadPhoto.single("photo"), async (req, res): Promise<void> => {
  const params = UploadPhotoParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const file = req.file;
  if (!file) {
    res.status(400).json({ error: "Kein Foto hochgeladen" });
    return;
  }

  const user = (req as any).user;
  const analysis = mockAnalysis();

  const [photo] = await db
    .insert(photosTable)
    .values({
      hiveId: params.data.hiveId,
      userId: user.id,
      filename: file.filename,
      url: `/api/uploads/photos/${file.filename}`,
      analysisHealth: analysis.health,
      analysisBrood: analysis.brood,
      analysisVarroa: analysis.varroa,
      analysisIssues: analysis.issues,
      analysisConfidence: analysis.confidence,
    })
    .returning();

  res.status(201).json(photo);
});

export default router;
