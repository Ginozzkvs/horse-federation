const API_BASE = import.meta.env.VITE_API_BASE || "/api/v1";

export const getClubs = async () => {
  const response = await fetch(`${API_BASE}/clubs`);
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error?.error || "Unable to load clubs.");
  }
  return response.json();
};

export const createClub = async (token: string, payload: Record<string, any>) => {
  const response = await fetch(`${API_BASE}/clubs`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error?.error || "Unable to create club.");
  }

  return response.json();
};
