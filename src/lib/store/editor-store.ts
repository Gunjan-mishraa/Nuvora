"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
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

interface EditorState {
  roomWidth: number; // cm
  roomDepth: number; // cm
  wallColor: string;
  floorColor: string;
  items: PlacedItem[];
  selectedId: string | null;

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

export const useEditorStore = create<EditorState>()(
  persist(
    (set, get) => ({
      roomWidth: 500,
      roomDepth: 400,
      wallColor: "#EDE7DC",
      floorColor: "#C9BBA8",
      items: [],
      selectedId: null,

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
        const { roomWidth, roomDepth } = get();
        const item: PlacedItem = {
          id: uid(),
          type: f.type,
          label: f.label,
          x: clamp(x ?? roomWidth / 2, 0, roomWidth),
          y: clamp(y ?? roomDepth / 2, 0, roomDepth),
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
    }),
    {
      name: "nuvora-editor",
      version: 2,
      // Only persist the design, not transient selection.
      partialize: (s) => ({
        roomWidth: s.roomWidth,
        roomDepth: s.roomDepth,
        wallColor: s.wallColor,
        floorColor: s.floorColor,
        items: s.items,
      }),
    },
  ),
);

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}
