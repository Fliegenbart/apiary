async function request(path, options = {}) {
  const response = await fetch(path, {
    headers: {
      "Content-Type": "application/json",
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      ...(options.headers ?? {}),
    },
    ...options,
  });

  if (!response.ok) {
    let message = `Request failed: ${response.status}`;
    try {
      const payload = await response.json();
      message = payload.error || payload.message || message;
    } catch {
      const text = await response.text();
      message = text || message;
    }

    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export function registerUser(payload) {
  return request("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function loginUser(payload) {
  return request("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function logoutUser(token) {
  return request("/api/auth/logout", {
    method: "POST",
    token,
  });
}

export function deleteAccount(payload, token) {
  return request("/api/account", {
    method: "DELETE",
    body: JSON.stringify(payload),
    token,
  });
}

export function fetchBootstrap(token) {
  return request("/api/bootstrap", { token });
}

export function createHive(payload, token) {
  return request("/api/hives", {
    method: "POST",
    body: JSON.stringify(payload),
    token,
  });
}

export function createHiveNote(hiveId, payload, token) {
  return request(`/api/hives/${encodeURIComponent(hiveId)}/notes`, {
    method: "POST",
    body: JSON.stringify(payload),
    token,
  });
}

export function createHiveTreatment(hiveId, payload, token) {
  return request(`/api/hives/${encodeURIComponent(hiveId)}/treatments`, {
    method: "POST",
    body: JSON.stringify(payload),
    token,
  });
}

export function createVoiceNote(hiveId, payload, token) {
  return request(`/api/hives/${encodeURIComponent(hiveId)}/voice-notes`, {
    method: "POST",
    body: JSON.stringify(payload),
    token,
  });
}

export function createCameraAnalysis(hiveId, payload, token) {
  return request(`/api/hives/${encodeURIComponent(hiveId)}/camera-analysis`, {
    method: "POST",
    body: JSON.stringify(payload ?? {}),
    token,
  });
}

export function toggleUrbanCheckRequest(checkId, token) {
  return request(`/api/urban-checks/${encodeURIComponent(checkId)}/toggle`, {
    method: "PATCH",
    token,
  });
}

export function inviteHiveMember(hiveId, payload, token) {
  return request(`/api/hives/${encodeURIComponent(hiveId)}/members`, {
    method: "POST",
    body: JSON.stringify(payload),
    token,
  });
}

export function createInviteLink(hiveId, payload, token) {
  return request(`/api/hives/${encodeURIComponent(hiveId)}/invite-links`, {
    method: "POST",
    body: JSON.stringify(payload),
    token,
  });
}

export function fetchInvite(token) {
  return request(`/api/invites/${encodeURIComponent(token)}`);
}

export function acceptInvite(token, sessionToken) {
  return request(`/api/invites/${encodeURIComponent(token)}/accept`, {
    method: "POST",
    token: sessionToken,
  });
}
