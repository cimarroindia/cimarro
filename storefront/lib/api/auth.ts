import userData from "@/data/user.json";
import type { User } from "@/types";
import { simulateLatency } from "./delay";

const USER_STORAGE_KEY = "cimarro-user";
const defaultUser = userData as User;

function readStoredUser(): User | null {
  if (typeof window === "undefined") {
    return defaultUser;
  }
  try {
    const raw = window.localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

function setAuthCookie(name: string, value: string, maxAgeSeconds: number): void {
  if (typeof document === "undefined") {
    return;
  }
  document.cookie = `${name}=${value}; path=/; max-age=${maxAgeSeconds}; SameSite=Lax`;
}

/**
 * Fetches the currently authenticated mock user.
 */
export async function getCurrentUser(): Promise<User | null> {
  await simulateLatency(150, 250);
  return readStoredUser();
}

/**
 * Simulates mobile OTP sign-in and sets auth cookie for middleware guards.
 */
export async function loginWithPhone(phone: string): Promise<User> {
  await simulateLatency();
  const existing = readStoredUser();
  const nextUser: User = existing
    ? { ...existing, phone }
    : { ...defaultUser, phone };

  if (typeof window !== "undefined") {
    window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser));
  }
  setAuthCookie("cimarro-auth", "1", 60 * 60 * 24 * 7);
  return nextUser;
}

/**
 * Signs out the current mock user and clears auth cookies.
 */
export async function logoutUser(): Promise<void> {
  await simulateLatency(150, 250);
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(USER_STORAGE_KEY);
  }
  setAuthCookie("cimarro-auth", "", 0);
  setAuthCookie("cimarro-guest", "", 0);
}

/**
 * Updates profile fields for the current user.
 */
export async function updateUserProfile(
  patch: Partial<Pick<User, "name" | "email" | "phone" | "gender" | "dob">>
): Promise<User> {
  await simulateLatency();
  const current = readStoredUser() ?? defaultUser;
  const updated: User = { ...current, ...patch };
  if (typeof window !== "undefined") {
    window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updated));
  }
  return updated;
}
