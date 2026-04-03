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
        "Das Bild ist gespeichert und die erste Einschätzung dazu liegt bereit.",
    };
  }

  if (photo.analysisStatus === "network-error") {
    return {
      title: "Foto gespeichert",
      description:
        "Das Bild ist gespeichert. Die Einordnung konnte wegen der Verbindung gerade nicht nachkommen.",
    };
  }

  if (photo.analysisStatus === "service-error") {
    return {
      title: "Foto gespeichert",
      description:
        "Das Bild ist gespeichert. Die Einordnung war gerade nicht möglich.",
    };
  }

  return {
    title: "Foto gespeichert",
    description:
      "Das Bild ist gespeichert. Eine Einordnung ist auf diesem Gerät noch nicht eingerichtet.",
  };
}
