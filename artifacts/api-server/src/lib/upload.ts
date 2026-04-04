import multer from "multer";
import path from "path";
import crypto from "crypto";
import fs from "fs";
import type { Request } from "express";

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

export function getSafePhotoExtension(mimetype: string): string | null {
  switch (mimetype) {
    case "image/jpeg":
      return ".jpg";
    case "image/png":
      return ".png";
    case "image/webp":
      return ".webp";
    case "image/heic":
      return ".heic";
    case "image/heif":
      return ".heif";
    default:
      return null;
  }
}

export function getSafeAudioExtension(mimetype: string): string | null {
  switch (mimetype) {
    case "audio/webm":
      return ".webm";
    case "audio/ogg":
      return ".ogg";
    case "audio/mp4":
    case "audio/x-m4a":
      return ".m4a";
    case "audio/mpeg":
      return ".mp3";
    case "audio/wav":
    case "audio/x-wav":
      return ".wav";
    default:
      return null;
  }
}

function matchesBytes(buffer: Buffer, signature: number[], offset = 0) {
  if (buffer.length < offset + signature.length) {
    return false;
  }

  return signature.every((value, index) => buffer[offset + index] === value);
}

function matchesAscii(buffer: Buffer, text: string, offset = 0) {
  return buffer.subarray(offset, offset + text.length).toString("ascii") === text;
}

export function doesPhotoSignatureMatch(mimetype: string, buffer: Buffer) {
  switch (mimetype) {
    case "image/jpeg":
      return matchesBytes(buffer, [0xff, 0xd8, 0xff]);
    case "image/png":
      return matchesBytes(buffer, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    case "image/webp":
      return matchesAscii(buffer, "RIFF", 0) && matchesAscii(buffer, "WEBP", 8);
    case "image/heic":
    case "image/heif": {
      if (!matchesAscii(buffer, "ftyp", 4)) {
        return false;
      }

      const brand = buffer.subarray(8, 12).toString("ascii");
      return ["heic", "heix", "hevc", "hevx", "mif1", "msf1"].includes(brand);
    }
    default:
      return false;
  }
}

export function doesAudioSignatureMatch(mimetype: string, buffer: Buffer) {
  switch (mimetype) {
    case "audio/wav":
    case "audio/x-wav":
      return matchesAscii(buffer, "RIFF", 0) && matchesAscii(buffer, "WAVE", 8);
    case "audio/ogg":
      return matchesAscii(buffer, "OggS", 0);
    case "audio/webm":
      return matchesBytes(buffer, [0x1a, 0x45, 0xdf, 0xa3]);
    case "audio/mpeg":
      return matchesAscii(buffer, "ID3", 0) || (buffer.length >= 2 && buffer[0] === 0xff && (buffer[1] & 0xe0) === 0xe0);
    case "audio/mp4":
    case "audio/x-m4a":
      return matchesAscii(buffer, "ftyp", 4);
    default:
      return false;
  }
}

async function readFileSignature(filePath: string, maxBytes = 32) {
  const handle = await fs.promises.open(filePath, "r");

  try {
    const buffer = Buffer.alloc(maxBytes);
    const { bytesRead } = await handle.read(buffer, 0, maxBytes, 0);
    return buffer.subarray(0, bytesRead);
  } finally {
    await handle.close();
  }
}

export async function validateUploadedPhoto(filePath: string, mimetype: string) {
  const signature = await readFileSignature(filePath);
  return doesPhotoSignatureMatch(mimetype, signature);
}

export async function validateUploadedAudio(filePath: string, mimetype: string) {
  const signature = await readFileSignature(filePath);
  return doesAudioSignatureMatch(mimetype, signature);
}

function buildUploadName(extension: string): string {
  return `${crypto.randomBytes(16).toString("hex")}${extension}`;
}

function photoFileFilter(_req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) {
  if (!isAllowedPhotoMimeType(file.mimetype)) {
    cb(new multer.MulterError("LIMIT_UNEXPECTED_FILE", "photo"));
    return;
  }

  cb(null, true);
}

function audioFileFilter(_req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) {
  if (!isAllowedAudioMimeType(file.mimetype)) {
    cb(new multer.MulterError("LIMIT_UNEXPECTED_FILE", "audio"));
    return;
  }

  cb(null, true);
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
    const ext = getSafePhotoExtension(file.mimetype);
    cb(null, buildUploadName(ext || ".jpg"));
  },
});

const audioStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    const dir = path.join(uploadsDir, "audio");
    ensureDir(dir);
    cb(null, dir);
  },
  filename: (_req, file, cb) => {
    const ext = getSafeAudioExtension(file.mimetype);
    cb(null, buildUploadName(ext || ".webm"));
  },
});

export const uploadPhoto = multer({
  storage: photoStorage,
  fileFilter: photoFileFilter,
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
});
export const uploadAudio = multer({
  storage: audioStorage,
  fileFilter: audioFileFilter,
  limits: { fileSize: 20 * 1024 * 1024, files: 1 },
});
