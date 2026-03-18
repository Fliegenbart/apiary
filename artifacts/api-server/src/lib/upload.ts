import multer from "multer";
import path from "path";
import crypto from "crypto";
import fs from "fs";

const uploadsDir = path.resolve(process.cwd(), "uploads");
const ALLOWED_PHOTO_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
]);
const ALLOWED_AUDIO_MIME_TYPES = new Set([
  "audio/webm",
  "audio/ogg",
  "audio/mp4",
  "audio/mpeg",
  "audio/wav",
  "audio/x-wav",
  "audio/x-m4a",
]);

function ensureDir(dir: string) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

export function isAllowedPhotoMimeType(mimetype: string): boolean {
  return ALLOWED_PHOTO_MIME_TYPES.has(mimetype);
}

export function isAllowedAudioMimeType(mimetype: string): boolean {
  return ALLOWED_AUDIO_MIME_TYPES.has(mimetype);
}

export async function deleteUploadedFile(filePath: string): Promise<void> {
  try {
    await fs.promises.unlink(filePath);
  } catch {
    // If cleanup fails, we still want the request to fail cleanly.
  }
}

const photoStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    const dir = path.join(uploadsDir, "photos");
    ensureDir(dir);
    cb(null, dir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname) || ".jpg";
    cb(null, `${crypto.randomBytes(16).toString("hex")}${ext}`);
  },
});

const audioStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    const dir = path.join(uploadsDir, "audio");
    ensureDir(dir);
    cb(null, dir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname) || ".webm";
    cb(null, `${crypto.randomBytes(16).toString("hex")}${ext}`);
  },
});

export const uploadPhoto = multer({
  storage: photoStorage,
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
});
export const uploadAudio = multer({
  storage: audioStorage,
  limits: { fileSize: 20 * 1024 * 1024, files: 1 },
});
