import { Camera, CameraResultType, CameraSource } from "@capacitor/camera";
import { CapacitorVoiceRecorder } from "@lgicc/capacitor-voice-recorder";

function makeObjectUrlFromBase64(base64, mimeType) {
  const binary = atob(base64);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return URL.createObjectURL(new Blob([bytes], { type: mimeType }));
}

export async function captureInspectionPhoto() {
  const photo = await Camera.getPhoto({
    quality: 85,
    resultType: CameraResultType.DataUrl,
    source: CameraSource.Camera,
    webUseInput: true,
  });

  return {
    previewUrl: photo.dataUrl ?? photo.webPath ?? photo.path ?? "",
    dataUrl: photo.dataUrl ?? "",
    format: photo.format ?? "jpeg",
  };
}

export async function startNativeVoiceRecording() {
  await CapacitorVoiceRecorder.requestPermission();
  await CapacitorVoiceRecorder.startRecording();
}

export async function discardNativeVoiceRecording() {
  try {
    const { status } = await CapacitorVoiceRecorder.getCurrentStatus();
    if (status !== "NOT_RECORDING") {
      await CapacitorVoiceRecorder.stopRecording();
    }
  } catch {
    // Ignore recorder cleanup failures when dismissing the modal.
  }
}

export async function stopNativeVoiceRecording() {
  const result = await CapacitorVoiceRecorder.stopRecording();
  const seconds = Math.max(1, Math.round(result.msDuration / 1000));

  return {
    durationSeconds: seconds,
    size: result.size,
    audioDataUrl: `data:audio/wav;base64,${result.base64}`,
    audioUrl: makeObjectUrlFromBase64(result.base64, "audio/wav"),
  };
}
