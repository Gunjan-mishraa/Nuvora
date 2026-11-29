import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Resolved in next.config.ts from NEXT_PUBLIC_SUPABASE_* (or the SUPABASE_*
// vars the Vercel ↔ Supabase integration adds) and inlined at build time.
// Both values are safe to expose: your data is protected by Row Level Security
// in supabase/schema.sql, not by hiding these keys.
const url = process.env.NUVORA_SUPABASE_URL;
const anonKey = process.env.NUVORA_SUPABASE_ANON_KEY;

function createSupabase(): SupabaseClient | null {
  if (!url || !anonKey) return null;
  try {
    return createClient(url, anonKey);
  } catch (err) {
    // A malformed URL/key must never crash the build or the page — fall back
    // to offline demo mode instead.
    console.error("[supabase] invalid configuration, running in demo mode:", err);
    return null;
  }
}

export const supabase: SupabaseClient | null = createSupabase();

/** False until Supabase is configured — the app then runs in offline demo mode. */
export const isSupabaseConfigured = supabase !== null;
