"use client";

import * as React from "react";
import {
  mapSupabaseUser,
  setAuthCookie,
  writeStoredUser,
} from "@/lib/api/auth";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { useAuthStore } from "@/store/auth";

/**
 * Syncs Supabase Auth session state (including Google OAuth redirects) into Zustand and cookies.
 */
export function AuthSync() {
  const setUser = useAuthStore((s) => s.setUser);
  const logout = useAuthStore((s) => s.logout);

  React.useEffect(() => {
    const supabase = createSupabaseBrowserClient();

    void supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        const mapped = mapSupabaseUser(data.user);
        writeStoredUser(mapped);
        setAuthCookie("cimarro-auth", "1", 60 * 60 * 24 * 7);
        setUser(mapped);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        const mapped = mapSupabaseUser(session.user);
        writeStoredUser(mapped);
        setAuthCookie("cimarro-auth", "1", 60 * 60 * 24 * 7);
        setUser(mapped);
      } else if (event === "SIGNED_OUT") {
        writeStoredUser(null);
        setAuthCookie("cimarro-auth", "", 0);
        logout();
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [setUser, logout]);

  return null;
}
