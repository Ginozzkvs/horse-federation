const API_BASE = import.meta.env.VITE_API_BASE || "/api/v1";

export const getHorseStats = async (token: string) => {
  const response = await fetch(`${API_BASE}/horses/stats`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error?.error || "Unable to load stats.");
  }
  return response.json();
};

export const getHorses = async (token: string, query = "", limit = 20, offset = 0) => {
  const url = new URL(`${API_BASE}/horses`);
  if (query.trim()) {
    url.searchParams.set("q", query.trim());
  }
  url.searchParams.set("limit", limit.toString());
  url.searchParams.set("offset", offset.toString());

  const response = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error?.error || "Unable to load horses.");
  }

  return response.json();
};

export const createHorse = async (token: string, payload: Record<string, any>) => {
  const response = await fetch(`${API_BASE}/horses`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error?.error || "Unable to create horse registration.");
  }

  return response.json();
};

export const reviewHorse = async (token: string, horseId: number, decision: "APPROVED" | "REJECTED" | "UNDER_REVIEW", reviewNotes?: string) => {
  const response = await fetch(`${API_BASE}/horses/${horseId}/review`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status: decision, reviewNotes }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error?.error || "Unable to review horse submission.");
  }

  return response.json();
};

export const updateHorse = async (token: string, horseId: number, payload: Record<string, any>) => {
  const response = await fetch(`${API_BASE}/horses/${horseId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error?.error || "Unable to update horse registration.");
  }

  return response.json();
};

export const getHorse = async (token: string, horseId: number) => {
  const response = await fetch(`${API_BASE}/horses/${horseId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error?.error || "Unable to load horse details.");
  }

  return response.json();
};

export const submitHorse = async (token: string, horseId: number) => {
  const response = await fetch(`${API_BASE}/horses/${horseId}/submit`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error?.error || "Unable to submit horse for review.");
  }

  return response.json();
};

export const getHealthRecords = async (token: string, horseId: number) => {
  const response = await fetch(`${API_BASE}/horses/${horseId}/health-records`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error?.error || "Unable to load health records.");
  }

  return response.json();
};

export const createHealthRecord = async (
  token: string,
  horseId: number,
  payload: Record<string, any>,
  attachment?: File,
) => {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
  };

  let body: FormData | string;
  if (attachment) {
    const fd = new FormData();
    Object.entries(payload).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        fd.append(key, String(value));
      }
    });
    fd.append("attachment", attachment);
    body = fd;
  } else {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(payload);
  }

  const response = await fetch(`${API_BASE}/horses/${horseId}/health-records`, {
    method: "POST",
    headers,
    body,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error?.error || "Unable to create health record.");
  }

  return response.json();
};

export const getDocuments = async (token: string, horseId: number) => {
  const response = await fetch(`${API_BASE}/horses/${horseId}/documents`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error?.error || "Unable to load documents.");
  }

  return response.json();
};

export const uploadDocument = async (token: string, horseId: number, file: File, type?: string) => {
  const fd = new FormData();
  fd.append("file", file);
  if (type) fd.append("type", type);

  const response = await fetch(`${API_BASE}/horses/${horseId}/documents`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: fd,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error?.error || "Unable to upload document.");
  }

  return response.json();
};
