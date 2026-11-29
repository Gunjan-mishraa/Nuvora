import { supabase } from "@/lib/supabase";
import {
  isDesignData,
  pickDesign,
  useEditorStore,
  type DesignData,
} from "@/lib/store/editor-store";

export interface SavedDesign {
  id: string;
  name: string;
  updated_at: string;
}

type Result<T = void> = { ok: true; data: T } | { ok: false; error: string };

const notConfigured = {
  ok: false as const,
  error: "Cloud saving isn't set up yet (add the Supabase keys).",
};

/** Explain database setup problems instead of showing raw Postgres errors. */
function dbError(message: string): string {
  const m = message.toLowerCase();
  if (
    m.includes("permission denied") ||
    m.includes("could not find the table") ||
    m.includes("does not exist")
  ) {
    return "Cloud saving isn't set up in the database yet. Run supabase/schema.sql in the Supabase SQL Editor.";
  }
  if (m.includes("jwt") || m.includes("not authenticated")) {
    return "Your session expired. Please log in again.";
  }
  return message;
}

function snapshot(): DesignData {
  return pickDesign(useEditorStore.getState());
}

export async function listDesigns(): Promise<Result<SavedDesign[]>> {
  if (!supabase) return notConfigured;
  const { data, error } = await supabase
    .from("designs")
    .select("id, name, updated_at")
    .order("updated_at", { ascending: false })
    .limit(50);
  if (error) return { ok: false, error: dbError(error.message) };
  return { ok: true, data: data as SavedDesign[] };
}

/** Insert a new design, or update `id` when given. Returns the design id. */
export async function saveDesign(
  name: string,
  id?: string | null,
): Promise<Result<string>> {
  if (!supabase) return notConfigured;
  const cleanName = name.trim().slice(0, 80) || "Untitled room";
  const data = snapshot();

  if (id) {
    const { error } = await supabase
      .from("designs")
      .update({ name: cleanName, data, updated_at: new Date().toISOString() })
      .eq("id", id);
    if (error) return { ok: false, error: dbError(error.message) };
    return { ok: true, data: id };
  }

  const { data: row, error } = await supabase
    .from("designs")
    .insert({ name: cleanName, data })
    .select("id")
    .single();
  if (error || !row)
    return {
      ok: false,
      error: error ? dbError(error.message) : "Could not save.",
    };
  return { ok: true, data: row.id as string };
}

export async function loadDesign(id: string): Promise<Result<string>> {
  if (!supabase) return notConfigured;
  const { data, error } = await supabase
    .from("designs")
    .select("name, data")
    .eq("id", id)
    .single();
  if (error || !data)
    return {
      ok: false,
      error: error ? dbError(error.message) : "Design not found.",
    };
  if (!isDesignData(data.data))
    return { ok: false, error: "That design is corrupted." };
  useEditorStore.getState().loadDesign(data.data);
  return { ok: true, data: data.name as string };
}

export async function deleteDesign(id: string): Promise<Result> {
  if (!supabase) return notConfigured;
  const { error } = await supabase.from("designs").delete().eq("id", id);
  if (error) return { ok: false, error: dbError(error.message) };
  return { ok: true, data: undefined };
}
