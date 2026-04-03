type PhotoUploadFeedbackInput = {
  analysisStatus?: "success" | "disabled" | "network-error" | "service-error" | null;
  analysisHealth?: string | null;
  analysisBrood?: string | null;
  analysisVarroa?: string | null;
  analysisIssues?: string | null;
};

function hasAiFeedback(photo: PhotoUploadFeedbackInput) {
  return Boolean(
    photo.analysisHealth ||
      photo.analysisBrood ||
      photo.analysisVarroa ||
      photo.analysisIssues,
  );
}

export function getPhotoUploadFeedback(photo: PhotoUploadFeedbackInput) {
  if (hasAiFeedback(photo)) {
    return {
      title: "Foto gespeichert",
      description:
        "Das Bild wurde lokal gespeichert und eine KI-Einschaetzung ist jetzt verfuegbar.",
    };
  }

  if (photo.analysisStatus === "network-error") {
    return {
      title: "Foto gespeichert",
      description:
        "Das Bild wurde lokal gespeichert. Die KI-Einschaetzung konnte wegen einer Verbindungsstoerung gerade nicht geladen werden.",
    };
  }

  if (photo.analysisStatus === "service-error") {
    return {
      title: "Foto gespeichert",
      description:
        "Das Bild wurde lokal gespeichert. Der KI-Dienst oder Server konnte das Foto gerade nicht auswerten.",
    };
  }

  return {
    title: "Foto gespeichert",
    description:
      "Das Bild wurde lokal gespeichert. Die KI-Einschaetzung ist gerade nicht aktiv.",
  };
}
