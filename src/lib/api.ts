import type { ApiResponse } from "./types";

export const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || "https://citycare-api-ti1n.onrender.com/api/v1").replace(/\/$/, "");

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) { super(message); this.status = status; }
}

export async function api<T>(path: string, options: RequestInit = {}, token?: string | null): Promise<T> {
  const headers = new Headers(options.headers);
  if (!(options.body instanceof FormData)) headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const response = await fetch(`${API_BASE}${path.startsWith("/") ? path : `/${path}`}`, {
    ...options, headers, cache: "no-store"
  });
  const payload = await response.json().catch(() => ({})) as ApiResponse<T> & { message?: string };
  if (!response.ok || payload.success === false) {
    throw new ApiError(payload.message || `Request failed (${response.status})`, response.status);
  }
  return ("data" in payload ? payload.data : payload) as T;
}
export function qs(params: Record<string, string | number | undefined>) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => { if (v !== undefined && v !== "") query.set(k, String(v)); });
  return query.toString();
}
