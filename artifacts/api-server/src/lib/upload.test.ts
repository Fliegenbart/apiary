import assert from "node:assert/strict";
import test from "node:test";
import {
  doesAudioSignatureMatch,
  doesPhotoSignatureMatch,
  getSafeAudioExtension,
  getSafePhotoExtension,
  isAllowedAudioMimeType,
  isAllowedPhotoMimeType,
} from "./upload";

test("photo uploads map allowed mime types to safe extensions", () => {
  assert.equal(getSafePhotoExtension("image/jpeg"), ".jpg");
  assert.equal(getSafePhotoExtension("image/png"), ".png");
  assert.equal(getSafePhotoExtension("image/webp"), ".webp");
  assert.equal(getSafePhotoExtension("image/heic"), ".heic");
  assert.equal(getSafePhotoExtension("text/html"), null);
});

test("audio uploads map allowed mime types to safe extensions", () => {
  assert.equal(getSafeAudioExtension("audio/webm"), ".webm");
  assert.equal(getSafeAudioExtension("audio/mpeg"), ".mp3");
  assert.equal(getSafeAudioExtension("audio/x-m4a"), ".m4a");
  assert.equal(getSafeAudioExtension("text/plain"), null);
});

test("allowed upload mime type checks reject active content", () => {
  assert.equal(isAllowedPhotoMimeType("image/png"), true);
  assert.equal(isAllowedPhotoMimeType("text/html"), false);
  assert.equal(isAllowedAudioMimeType("audio/wav"), true);
  assert.equal(isAllowedAudioMimeType("application/javascript"), false);
});

test("photo signature check rejects files that only pretend to be images", () => {
  const fakeHtml = Buffer.from("<html><body>not a photo</body></html>", "utf8");
  const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

  assert.equal(doesPhotoSignatureMatch("image/png", pngSignature), true);
  assert.equal(doesPhotoSignatureMatch("image/png", fakeHtml), false);
});

test("audio signature check rejects files that only pretend to be audio", () => {
  const fakeHtml = Buffer.from("<html><body>not audio</body></html>", "utf8");
  const wavSignature = Buffer.from([
    0x52,
    0x49,
    0x46,
    0x46,
    0x24,
    0x00,
    0x00,
    0x00,
    0x57,
    0x41,
    0x56,
    0x45,
  ]);

  assert.equal(doesAudioSignatureMatch("audio/wav", wavSignature), true);
  assert.equal(doesAudioSignatureMatch("audio/wav", fakeHtml), false);
});
