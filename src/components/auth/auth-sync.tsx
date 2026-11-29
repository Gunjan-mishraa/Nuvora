"use client";

import { useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useAuthStore, toUser } from "@/lib/store/auth-store";

/**
 * Keeps the auth store in step with the real Supabase session: restores it on
 * page load, and reacts to sign-in / sign-out / token refresh (including other
 * tabs). Renders nothing, and does nothing in demo mode.
 */
export function AuthSync() {
  const setUser = useAuthStore((s) => s.setUser);
  const setReady = useAuthStore((s) => s.setReady);

  useEffect(() => {
    if (!supabase) return;
    let active = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (active) setUser(data.session?.user ? toUser(data.session.user) : null);
      })
      .finally(() => {
        if (active) setReady();
      });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ? toUser(session.user) : null);
      setReady();
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [setUser, setReady]);

  return null;
}
