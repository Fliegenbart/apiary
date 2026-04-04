type SecureRequestLike = {
  secure?: boolean;
  get(name: string): string | undefined;
  hostname?: string;
  originalUrl?: string;
};

function readForwardedProto(value: string | undefined) {
  return value
    ?.split(",")
    .map((entry) => entry.trim().toLowerCase())
    .find(Boolean);
}

export function isSecureRequest(req: SecureRequestLike) {
  if (req.secure) {
    return true;
  }

  return readForwardedProto(req.get("x-forwarded-proto")) === "https";
}

export function buildHttpsRedirectUrl(req: SecureRequestLike) {
  const host = req.get("x-forwarded-host") || req.get("host") || req.hostname || "localhost";
  return `https://${host}${req.originalUrl || "/"}`;
}

export function getPublicErrorMessage(_error: unknown) {
  return "Unerwarteter Serverfehler";
}
