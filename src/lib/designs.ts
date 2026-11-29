import { supabase } from "@/lib/supabase";
import { useEditorStore, type PlacedItem } from "@/lib/store/editor-store";

export interface SavedDesign {
  id: string;
  name: string;
  updated_at: string;
}

interface DesignData {
  roomWidth: number;
  roomDepth: number;
  wallColor: string;
  floorColor: string;
  items: PlacedItem[];
}

type Result<T = void> = { ok: true; data: T } | { ok: false; error: string };

const notConfigured = {
  ok: false as const,
  error: "Cloud saving isn't set up yet (add the Supabase keys).",
};

function snapshot(): DesignData {
  const { roomWidth, roomDepth, wallColor, floorColor, items } = useEditorStore.getState();
  return { roomWidth, roomDepth, wallColor, floorColor, items };
}

function isDesignData(d: unknown): d is DesignData {
  if (!d || typeof d !== "object") return false;
  const x = d as Record<string, unknown>;
  return (
    typeof x.roomWidth === "number" &&
    typeof x.roomDepth === "number" &&
    typeof x.wallColor === "string" &&
    typeof x.floorColor === "string" &&
    Array.isArray(x.items)
  );
}

export async function listDesigns(): Promise<Result<SavedDesign[]>> {
  if (!supabase) return notConfigured;
  const { data, error } = await supabase
    .from("designs")
    .select("id, name, updated_at")
    .order("updated_at", { ascending: false })
    .limit(50);
  if (error) return { ok: false, error: error.message };
  return { ok: true, data: data as SavedDesign[] };
}

/** Insert a new design, or update `id` when given. Returns the design id. */
export async function saveDesign(name: string, id?: string | null): Promise<Result<string>> {
  if (!supabase) return notConfigured;
  const cleanName = name.trim().slice(0, 80) || "Untitled room";
  const data = snapshot();

  if (id) {
    const { error } = await supabase
      .from("designs")
      .update({ name: cleanName, data, updated_at: new Date().toISOString() })
      .eq("id", id);
    if (error) return { ok: false, error: error.message };
    return { ok: true, data: id };
  }

  const { data: row, error } = await supabase
    .from("designs")
    .insert({ name: cleanName, data })
    .select("id")
    .single();
  if (error || !row) return { ok: false, error: error?.message ?? "Could not save." };
  return { ok: true, data: row.id as string };
}

export async function loadDesign(id: string): Promise<Result<string>> {
  if (!supabase) return notConfigured;
  const { data, error } = await supabase
    .from("designs")
    .select("name, data")
    .eq("id", id)
    .single();
  if (error || !data) return { ok: false, error: error?.message ?? "Design not found." };
  if (!isDesignData(data.data)) return { ok: false, error: "That design is corrupted." };
  useEditorStore.setState({ ...data.data, selectedId: null });
  return { ok: true, data: data.name as string };
}

export async function deleteDesign(id: string): Promise<Result> {
  if (!supabase) return notConfigured;
  const { error } = await supabase.from("designs").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };
  return { ok: true, data: undefined };
}
