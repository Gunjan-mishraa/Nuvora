"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

export interface User {
  id: string;
  name: string;
  email: string;
}

export type AuthResult = { ok: boolean; error?: string; message?: string };

interface AuthState {
  user: User | null;
  /** True once the real session has been checked (always true in demo mode). */
  ready: boolean;
  login: (email: string, password: string) => Promise<AuthResult>;
  register: (name: string, email: string, password: string) => Promise<AuthResult>;
  logout: () => Promise<void>;
  /** Used by <AuthSync /> to mirror the real Supabase session into the store. */
  setUser: (user: User | null) => void;
  setReady: () => void;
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

/** Turn Supabase's technical error messages into something a person can act on. */
function friendly(message: string | undefined): string {
  const m = (message ?? "").toLowerCase();
  if (m.includes("invalid login credentials")) return "Wrong email or password.";
  if (m.includes("email not confirmed"))
    return "Please confirm your email first — check your inbox for the link.";
  if (m.includes("already registered") || m.includes("already been registered"))
    return "An account with this email already exists. Try logging in instead.";
  if (m.includes("rate limit") || m.includes("too many"))
    return "Too many attempts. Please wait a minute and try again.";
  if (m.includes("password should be") || m.includes("weak password"))
    return message ?? "Please choose a stronger password.";
  if (m.includes("failed to fetch") || m.includes("network"))
    return "Couldn't reach the server. Check your connection and try again.";
  return message || "Something went wrong. Please try again.";
}

const origin = () => (typeof window !== "undefined" ? window.location.origin : "");
/** Stable per-email id in demo mode, so each demo account keeps its own workspace. */
const demoId = (email: string) => `demo-${email.trim().toLowerCase()}`;
const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      ready: !isSupabaseConfigured,

      setUser: (user) => set({ user }),
      setReady: () => set({ ready: true }),

      login: async (email, password) => {
        if (!email || !password) {
          return { ok: false, error: "Please enter your email and password." };
        }
        if (supabase) {
          const { data, error } = await supabase.auth.signInWithPassword({ email, password });
          if (error || !data.user) return { ok: false, error: friendly(error?.message) };
          set({ user: toUser(data.user) });
          return { ok: true };
        }
        // Demo mode (no Supabase env vars): accept any credentials.
        await delay(500);
        set({
          user: {
            id: demoId(email),
            name: email.split("@")[0].replace(/[._-]/g, " "),
            email,
          },
        });
        return { ok: true };
      },

      register: async (name, email, password) => {
        if (!name || !email || !password) {
          return { ok: false, error: "All fields are required." };
        }
        if (supabase) {
          const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: { data: { name }, emailRedirectTo: `${origin()}/login` },
          });
          if (error) return { ok: false, error: friendly(error.message) };
          // Supabase returns a user with no identities when the email is already taken
          // (it hides this to prevent account enumeration).
          if (data.user && data.user.identities?.length === 0) {
            return { ok: false, error: friendly("already registered") };
          }
          if (!data.session || !data.user) {
            // Email confirmation is switched on in Supabase.
            return {
              ok: true,
              message: `Account created! We sent a confirmation link to ${email}. Click it, then log in.`,
            };
          }
          set({ user: toUser(data.user) });
          return { ok: true };
        }
        await delay(500);
        set({ user: { id: demoId(email), name, email } });
        return { ok: true };
      },

      logout: async () => {
        set({ user: null });
        if (supabase) await supabase.auth.signOut();
      },
    }),
    {
      name: "nuvora-auth",
      // With Supabase, its own session (not this cache) is the source of truth;
      // `ready` must always start false so pages wait for the real check.
      partialize: (s) => ({ user: s.user }),
    },
  ),
);
