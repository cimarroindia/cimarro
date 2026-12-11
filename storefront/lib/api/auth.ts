import type { User as SupabaseUser } from "@supabase/supabase-js";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { User } from "@/types";

const USER_STORAGE_KEY = "cimarro-user";

export function mapSupabaseUser(sbUser: SupabaseUser): User {
  const meta = sbUser.user_metadata as Record<string, unknown> | undefined;
  const fullName =
    (typeof meta?.full_name === "string" && meta.full_name) ||
    (typeof meta?.name === "string" && meta.name) ||
    sbUser.email?.split("@")[0] ||
    "Cimarro Member";

  return {
    id: sbUser.id,
    name: fullName,
    email: sbUser.email ?? "",
    phone: sbUser.phone ?? "",
    addresses: [],
    createdAt: sbUser.created_at ?? new Date().toISOString(),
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

export function writeStoredUser(user: User | null): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    if (user) {
      window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    } else {
      window.localStorage.removeItem(USER_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export function setAuthCookie(
  name: string,
  value: string,
  maxAgeSeconds: number
): void {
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
 * Starts Google OAuth sign-in via Supabase Auth.
 */
export async function loginWithGoogle(nextPath = "/account"): Promise<void> {
  const supabase = createSupabaseBrowserClient();
  const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`;
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo },
  });
  if (error) {
    throw new Error(error.message);
  }
}

/**
 * Signs in an existing user with email and password via Supabase Auth.
 */
export async function loginWithEmail(
  email: string,
  password: string
): Promise<User> {
  const supabase = createSupabaseBrowserClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error || !data.user) {
    throw new Error(error?.message ?? "Invalid email or password.");
  }

  const user = mapSupabaseUser(data.user);
  writeStoredUser(user);
  setAuthCookie("cimarro-auth", "1", 60 * 60 * 24 * 7);
  return user;
}

/**
 * Registers a new user with email and password via Supabase Auth.
 */
export async function signUpWithEmail(
  name: string,
  email: string,
  password: string
): Promise<{ user: User | null; needsEmailConfirmation: boolean }> {
  const supabase = createSupabaseBrowserClient();
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: {
      data: { full_name: name.trim() },
      emailRedirectTo: `${window.location.origin}/auth/callback`,
    },
  });

  if (error) {
    throw new Error(error.message);
  }

  if (data.session && data.user) {
    const user = mapSupabaseUser(data.user);
    writeStoredUser(user);
    setAuthCookie("cimarro-auth", "1", 60 * 60 * 24 * 7);
    return { user, needsEmailConfirmation: false };
  }

  return { user: null, needsEmailConfirmation: true };
}

/**
 * Signs out the current user and clears auth cookies.
 */
export async function logoutUser(): Promise<void> {
  try {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
  } catch {
    // ignore signOut errors
  }
  writeStoredUser(null);
  setAuthCookie("cimarro-auth", "", 0);
  setAuthCookie("cimarro-guest", "", 0);
}

/**
 * Updates profile fields for the current user.
 */
export async function updateUserProfile(
  patch: Partial<Pick<User, "name" | "email" | "phone" | "gender" | "dob">>
): Promise<User> {
  const current = readStoredUser() ?? {
    id: `usr-${Date.now()}`,
    name: "Cimarro Member",
    email: "",
    phone: "",
    addresses: [],
    createdAt: new Date().toISOString(),
  };
  const updated: User = { ...current, ...patch };
  writeStoredUser(updated);
  return updated;
}
