"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import {
  DEFAULT_DESIGN,
  isDesignData,
  pickDesign,
  useEditorStore,
  type DesignData,
} from "@/lib/store/editor-store";

/**
 * Every account has exactly one "workspace": the room currently open in the
 * editor. It is auto-saved
 *   - to this browser, under a key per account (instant, works offline), and
 *   - to Supabase `public.workspaces` (one row per user, protected by RLS),
 * so it follows the account to any device and never leaks between accounts.
 */

export type SyncStatus = "loading" | "saved" | "saving" | "local-only" | "error";

const SAVE_DELAY_MS = 800;
const LOAD_TIMEOUT_MS = 10_000;
const LEGACY_KEY = "nuvora-editor"; // old shared, per-browser editor save

interface Cached {
  data: DesignData;
  savedAt: number;
}

const cacheKey = (userId: string) => `nuvora-workspace:${userId}`;

function readCache(userId: string): Cached | null {
  try {
    const raw = localStorage.getItem(cacheKey(userId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Cached;
    return isDesignData(parsed?.data) ? parsed : null;
  } catch {
    return null;
  }
}

function writeCache(userId: string, data: DesignData, savedAt = Date.now()) {
  try {
    localStorage.setItem(cacheKey(userId), JSON.stringify({ data, savedAt }));
  } catch {
    // storage full / blocked — the cloud copy still works
  }
}

/** One-time hand-over of the old shared editor save to the first account that logs in. */
function takeLegacyDesign(): DesignData | null {
  try {
    const raw = localStorage.getItem(LEGACY_KEY);
    if (!raw) return null;
    localStorage.removeItem(LEGACY_KEY);
    const state = JSON.parse(raw)?.state;
    return isDesignData(state) && state.items.length > 0 ? pickDesign(state) : null;
  } catch {
    return null;
  }
}

async function fetchCloud(): Promise<
  { ok: true; row: { data: DesignData; savedAt: number } | null } | { ok: false }
> {
  if (!supabase) return { ok: false };
  const query = supabase.from("workspaces").select("data, updated_at").maybeSingle();
  const timeout = new Promise<{ data: null; error: { message: string } }>((resolve) =>
    setTimeout(() => resolve({ data: null, error: { message: "timed out" } }), LOAD_TIMEOUT_MS),
  );
  const { data, error } = await Promise.race([query, timeout]);
  if (error) {
    console.warn("[workspace] cloud load failed:", error.message);
    return { ok: false };
  }
  if (!data || !isDesignData(data.data)) return { ok: true, row: null };
  return {
    ok: true,
    row: { data: data.data, savedAt: new Date(data.updated_at as string).getTime() },
  };
}

async function pushCloud(userId: string, data: DesignData): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase
    .from("workspaces")
    .upsert({ user_id: userId, data, updated_at: new Date().toISOString() });
  if (error) console.warn("[workspace] cloud save failed:", error.message);
  return !error;
}

/**
 * Loads `userId`'s workspace into the editor store and auto-saves every change.
 * Returns the sync status for a small indicator in the toolbar.
 */
export function useWorkspaceSync(userId: string | null): SyncStatus {
  const [status, setStatus] = useState<SyncStatus>("loading");

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    let hydrated = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let pending: DesignData | null = null;
    const cloud = !!supabase;

    const flush = async () => {
      timer = null;
      const data = pending;
      pending = null;
      if (!data || !cloud) return;
      const ok = await pushCloud(userId, data);
      if (!cancelled && !pending) setStatus(ok ? "saved" : "error");
    };

    // Show this account's room right away from the local cache (or a fresh room)…
    const cached = readCache(userId);
    useEditorStore.getState().loadDesign(cached?.data ?? DEFAULT_DESIGN);
    // (status starts as "loading"; the caller remounts per account via `key`)

    // …then reconcile with the cloud copy, whichever is newer wins.
    (async () => {
      let initial: DesignData = cached?.data ?? DEFAULT_DESIGN;
      let needsPush = false;

      if (cloud) {
        const res = await fetchCloud();
        if (cancelled) return;
        if (res.ok && res.row && (!cached || res.row.savedAt >= cached.savedAt)) {
          initial = res.row.data;
          writeCache(userId, initial, res.row.savedAt);
        } else if (res.ok && !res.row && !cached) {
          const legacy = takeLegacyDesign();
          if (legacy) {
            initial = legacy;
            needsPush = true;
          }
        } else if (res.ok && cached && (!res.row || cached.savedAt > res.row.savedAt)) {
          needsPush = true; // edits made offline
        }
        if (!res.ok) setStatus("error");
      } else if (!cached) {
        const legacy = takeLegacyDesign();
        if (legacy) initial = legacy;
      }

      if (cancelled) return;
      useEditorStore.getState().loadDesign(initial);
      hydrated = true;
      if (!cloud) {
        writeCache(userId, initial);
        setStatus("local-only");
      } else if (needsPush) {
        pending = initial;
        setStatus("saving");
        void flush();
      } else {
        setStatus((s) => (s === "error" ? s : "saved"));
      }
    })();

    // Auto-save on every design change (selection changes are ignored).
    const unsubscribe = useEditorStore.subscribe((state, prev) => {
      if (!hydrated) return;
      const changed =
        state.items !== prev.items ||
        state.roomWidth !== prev.roomWidth ||
        state.roomDepth !== prev.roomDepth ||
        state.wallColor !== prev.wallColor ||
        state.floorColor !== prev.floorColor;
      if (!changed) return;
      const data = pickDesign(state);
      writeCache(userId, data);
      if (!cloud) return;
      pending = data;
      setStatus("saving");
      if (timer) clearTimeout(timer);
      timer = setTimeout(flush, SAVE_DELAY_MS);
    });

    // Save immediately if the tab is being hidden/closed mid-debounce.
    const onHide = () => {
      if (document.visibilityState === "hidden" && timer) {
        clearTimeout(timer);
        void flush();
      }
    };
    document.addEventListener("visibilitychange", onHide);

    return () => {
      cancelled = true;
      unsubscribe();
      document.removeEventListener("visibilitychange", onHide);
      if (timer) {
        clearTimeout(timer);
        void flush();
      }
      // Never leave one account's room in memory for the next account.
      useEditorStore.getState().loadDesign(DEFAULT_DESIGN);
    };
  }, [userId]);

  return userId ? status : "loading";
}
