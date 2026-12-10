
const API_URL = "https://event-management-registration-platform-oyhs.onrender.com";

export const getToken = () => localStorage.getItem("token");

export async function api(path, { method = "GET", body, raw } = {}) {
  const token = getToken();

  const res = await fetch(`${API_URL}/api${path}`, {
    method,
    headers: {
      ...(body !== undefined && { "Content-Type": "application/json" }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (raw) return res;
  if (res.status === 204) return null;

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || "Request failed");
  }

  return data;
}
