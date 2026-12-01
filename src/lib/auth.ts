import type { AuthData, Role, User } from "./types";
import { api } from "./api";

const KEY = "citycare_session";
export interface Session extends AuthData {}
export function getSession(): Session | null {
  if (typeof window === "undefined") return null;
  try { const raw = localStorage.getItem(KEY); return raw ? JSON.parse(raw) as Session : null; } catch { return null; }
}
export function saveSession(session: Session) { localStorage.setItem(KEY, JSON.stringify(session)); window.dispatchEvent(new Event("citycare-auth")); }
export function clearSession() { localStorage.removeItem(KEY); window.dispatchEvent(new Event("citycare-auth")); }
export async function login(email: string, password: string) {
  const result = await api<AuthData>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
  saveSession(result);
  return result;
}
export async function register(input: { name: string; email: string; password: string; phone?: string }) {
  return api<unknown>("/auth/register", { method: "POST", body: JSON.stringify(input) });
}
export function homeForRole(role: Role) {
  return role === "ADMIN" ? "/admin/dashboard" : role === "STAFF" ? "/staff/dashboard" : "/citizen/dashboard";
}
export function roleLabel(role: Role) { return role === "ADMIN" ? "Administrator" : role === "STAFF" ? "Field staff" : "Citizen"; }
export type { User };
