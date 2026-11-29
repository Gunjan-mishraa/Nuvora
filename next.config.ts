import type { NextConfig } from "next";

/** True when `value` parses as an http(s) URL. */
function isHttpUrl(value: string | undefined): value is string {
  if (!value) return false;
  try {
    const u = new URL(value.trim());
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

/**
 * Pick the Supabase URL + anon key the browser should use.
 *
 * 1. NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY (set by hand), if the URL is valid.
 * 2. Otherwise SUPABASE_URL / SUPABASE_ANON_KEY, which the Vercel ↔ Supabase
 *    integration adds automatically.
 * 3. Otherwise nothing — the app runs in offline demo mode.
 *
 * URL and key are always taken as a pair so they belong to the same project.
 * Both are public by design (data is protected by Row Level Security).
 */
function resolveSupabase() {
  const pairs: [string | undefined, string | undefined][] = [
    [process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY],
    [process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY],
  ];
  for (const [url, key] of pairs) {
    if (isHttpUrl(url) && key?.trim()) return { url: url.trim(), key: key.trim() };
  }
  return { url: "", key: "" };
}

const supabase = resolveSupabase();

const nextConfig: NextConfig = {
  reactCompiler: true,
  // Inlined into client + server bundles at build time (read in src/lib/supabase.ts).
  env: {
    NUVORA_SUPABASE_URL: supabase.url,
    NUVORA_SUPABASE_ANON_KEY: supabase.key,
  },
};

export default nextConfig;
