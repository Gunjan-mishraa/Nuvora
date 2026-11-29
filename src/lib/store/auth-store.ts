"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { supabase } from "@/lib/supabase";

export interface User {
  id: string;
  name: string;
  email: string;
}

interface AuthState {
  user: User | null;
  /**
   * Mock credential sign-in. Resolves after a short delay to mimic a network
   * round-trip. Replace the body with a real call (NextAuth, Firebase, custom
   * API) — the store shape and consumers stay the same.
   */
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  register: (
    name: string,
    email: string,
    password: string,
  ) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  /** Used by <AuthSync /> to mirror the real Supabase session into the store. */
  setUser: (user: User | null) => void;
}

/** Convert a Supabase auth user into our small User shape. */
export function toUser(u: {
  id: string;
  email?: string | null;
  user_metadata?: Record<string, unknown>;
}): User {
  const email = u.email ?? "";
  const metaName = u.user_metadata?.name;
  return {
    id: u.id,
    email,
    name:
      typeof metaName === "string" && metaName
        ? metaName
        : email.split("@")[0].replace(/[._-]/g, " "),
  };
}

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,

      setUser: (user) => set({ user }),

      login: async (email, password) => {
        if (supabase) {
          if (!email || !password) {
            return { ok: false, error: "Please enter your email and password." };
          }
          const { data, error } = await supabase.auth.signInWithPassword({ email, password });
          if (error || !data.user) {
            return { ok: false, error: error?.message ?? "Sign in failed." };
          }
          set({ user: toUser(data.user) });
          return { ok: true };
        }
        // Demo mode (no Supabase env vars): accept any credentials.
        await delay(700);
        if (!email || !password) {
          return { ok: false, error: "Please enter your email and password." };
        }
        set({
          user: {
            id: `u-${Date.now().toString(36)}`,
            name: email.split("@")[0].replace(/[._-]/g, " "),
            email,
          },
        });
        return { ok: true };
      },

      register: async (name, email, password) => {
        if (supabase) {
          if (!name || !email || !password) {
            return { ok: false, error: "All fields are required." };
          }
          const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: { data: { name } },
          });
          if (error) return { ok: false, error: error.message };
          if (!data.session || !data.user) {
            // Email confirmation is switched on in Supabase.
            return {
              ok: false,
              error: "Account created! Check your email to confirm it, then log in.",
            };
          }
          set({ user: toUser(data.user) });
          return { ok: true };
        }
        await delay(800);
        if (!name || !email || !password) {
          return { ok: false, error: "All fields are required." };
        }
        set({
          user: { id: `u-${Date.now().toString(36)}`, name, email },
        });
        return { ok: true };
      },

      logout: () => {
        if (supabase) void supabase.auth.signOut();
        set({ user: null });
      },
    }),
    { name: "nuvora-auth" },
  ),
);
