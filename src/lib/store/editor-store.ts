"use client";

import { create } from "zustand";
import { getFurniture } from "@/lib/data/furniture";

export interface PlacedItem {
  id: string;
  type: string;
  label: string;
  /** Center position within the room, in cm from top-left. */
  x: number;
  y: number;
  w: number;
  d: number;
  rotation: number; // degrees, 0 | 90 | 180 | 270
  color: string;
  price: number;
}

/** The saveable part of the editor: everything except UI state like selection. */
export interface DesignData {
  roomWidth: number; // cm
  roomDepth: number; // cm
  wallColor: string;
  floorColor: string;
  items: PlacedItem[];
}

export const DEFAULT_DESIGN: DesignData = {
  roomWidth: 500,
  roomDepth: 400,
  wallColor: "#EDE7DC",
  floorColor: "#C9BBA8",
  items: [],
};

export function pickDesign(s: DesignData): DesignData {
  const { roomWidth, roomDepth, wallColor, floorColor, items } = s;
  return { roomWidth, roomDepth, wallColor, floorColor, items };
}

export function isDesignData(d: unknown): d is DesignData {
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

/**
 * Editor state is NOT persisted globally: each account's room is loaded into
 * this store and auto-saved by `useWorkspaceSync` (src/lib/workspace.ts).
 */
interface EditorState extends DesignData {
  selectedId: string | null;

  /** Replace the whole design (used when loading an account's workspace). */
  loadDesign: (data: DesignData) => void;

  setRoomSize: (width: number, depth: number) => void;
  setWallColor: (color: string) => void;
  setFloorColor: (color: string) => void;
  addItem: (type: string, x?: number, y?: number) => void;
  moveItem: (id: string, x: number, y: number) => void;
  rotateItem: (id: string) => void;
  updateColor: (id: string, color: string) => void;
  /** Re-colour walls, floor and furniture from a 5-colour theme palette (light → dark). */
  applyPalette: (palette: string[]) => void;
  removeItem: (id: string) => void;
  select: (id: string | null) => void;
  clear: () => void;
}

let counter = 0;
const uid = () => `item-${Date.now().toString(36)}-${(counter++).toString(36)}`;

export const useEditorStore = create<EditorState>()((set, get) => ({
  ...DEFAULT_DESIGN,
  selectedId: null,

  loadDesign: (data) => set({ ...pickDesign(data), selectedId: null }),

  setRoomSize: (roomWidth, roomDepth) =>
    set({
      roomWidth: clamp(roomWidth, 200, 1200),
      roomDepth: clamp(roomDepth, 200, 1200),
    }),

  setWallColor: (wallColor) => set({ wallColor }),
  setFloorColor: (floorColor) => set({ floorColor }),

  addItem: (type, x, y) => {
    const f = getFurniture(type);
    if (!f) return;
    const { roomWidth, roomDepth, items } = get();
    let px = x ?? roomWidth / 2;
    let py = y ?? roomDepth / 2;
    if (x === undefined && y === undefined) {
      // Tapped (not dropped): step diagonally so new items don't stack exactly
      // on top of each other in the centre.
      for (
        let i = 0;
        i < 12 && items.some((it) => Math.hypot(it.x - px, it.y - py) < 20);
        i++
      ) {
        px += 40;
        py += 40;
        if (px > roomWidth - 20 || py > roomDepth - 20) {
          px = roomWidth / 2 - 40 * (i + 1);
          py = roomDepth / 2 - 40 * (i + 1) + 20;
        }
      }
    }
    const item: PlacedItem = {
      id: uid(),
      type: f.type,
      label: f.label,
      x: clamp(px, 0, roomWidth),
      y: clamp(py, 0, roomDepth),
      w: f.w,
      d: f.d,
      rotation: 0,
      color: f.color,
      price: f.price,
    };
    set((s) => ({ items: [...s.items, item], selectedId: item.id }));
  },

  moveItem: (id, x, y) =>
    set((s) => ({
      items: s.items.map((it) =>
        it.id === id
          ? {
              ...it,
              x: clamp(x, 0, s.roomWidth),
              y: clamp(y, 0, s.roomDepth),
            }
          : it,
      ),
    })),

  rotateItem: (id) =>
    set((s) => ({
      items: s.items.map((it) =>
        it.id === id ? { ...it, rotation: (it.rotation + 90) % 360 } : it,
      ),
    })),

  updateColor: (id, color) =>
    set((s) => ({
      items: s.items.map((it) => (it.id === id ? { ...it, color } : it)),
    })),

  applyPalette: (p) => {
    if (p.length < 5) return;
    const byCategory: Record<string, string> = {
      Seating: p[3],
      Beds: p[1],
      Tables: p[2],
      Storage: p[4],
      Decor: p[2],
    };
    set((s) => ({
      wallColor: p[0],
      floorColor: p[2],
      items: s.items.map((it) => {
        const cat = getFurniture(it.type)?.category;
        const color = cat ? byCategory[cat] : undefined;
        return color ? { ...it, color } : it;
      }),
    }));
  },

  removeItem: (id) =>
    set((s) => ({
      items: s.items.filter((it) => it.id !== id),
      selectedId: s.selectedId === id ? null : s.selectedId,
    })),

  select: (selectedId) => set({ selectedId }),

  clear: () => set({ items: [], selectedId: null }),
}));

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}
