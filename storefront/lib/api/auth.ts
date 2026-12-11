import type { User } from "@/types";

const USER_STORAGE_KEY = "cimarro-user";

function createDefaultUser(phone = ""): User {
  return {
    id: `usr-${Date.now()}`,
    name: "Cimarro Member",
    email: "",
    phone,
    addresses: [],
    createdAt: new Date().toISOString(),
  };
}

function readStoredUser(): User | null {
  if (typeof window === "undefined") {
    return null;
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
 * Fetches the currently authenticated user.
 */
export async function getCurrentUser(): Promise<User | null> {
  return readStoredUser();
}

/**
 * Signs in with mobile number and sets auth cookie for middleware guards.
 */
export async function loginWithPhone(phone: string): Promise<User> {
  const existing = readStoredUser();
  const nextUser: User = existing
    ? { ...existing, phone }
    : createDefaultUser(phone);

  if (typeof window !== "undefined") {
    window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser));
  }
  setAuthCookie("cimarro-auth", "1", 60 * 60 * 24 * 7);
  return nextUser;
}

/**
 * Signs out the current user and clears auth cookies.
 */
export async function logoutUser(): Promise<void> {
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
  const current = readStoredUser() ?? createDefaultUser();
  const updated: User = { ...current, ...patch };
  if (typeof window !== "undefined") {
    window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updated));
  }
  return updated;
}
