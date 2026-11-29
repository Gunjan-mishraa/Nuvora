import type { LucideIcon } from "lucide-react";
import {
  Armchair,
  Bed,
  BookOpen,
  CookingPot,
  Lamp,
  LayoutGrid,
  Sofa,
  Table,
  Tv,
  Refrigerator,
  DoorOpen,
  Bath,
} from "lucide-react";

export type FurnitureCategory =
  | "Seating"
  | "Tables"
  | "Storage"
  | "Beds"
  | "Appliances"
  | "Decor"
  | "Fixtures";

export interface FurnitureType {
  type: string;
  label: string;
  category: FurnitureCategory;
  icon: LucideIcon;
  /** Default footprint in cm (width x depth). */
  w: number;
  d: number;
  /** Fill color for the 2D/3D representation. */
  color: string;
  /** Approximate price for budget seeding. */
  price: number;
}

export const FURNITURE: FurnitureType[] = [
  { type: "sofa", label: "Sofa", category: "Seating", icon: Sofa, w: 200, d: 90, color: "#8C7B6B", price: 34999 },
  { type: "armchair", label: "Armchair", category: "Seating", icon: Armchair, w: 80, d: 85, color: "#A88B6A", price: 12999 },
  { type: "coffee-table", label: "Coffee Table", category: "Tables", icon: Table, w: 110, d: 60, color: "#6B5D52", price: 6999 },
  { type: "dining-table", label: "Dining Table", category: "Tables", icon: Table, w: 160, d: 90, color: "#5F4327", price: 24999 },
  { type: "desk", label: "Desk", category: "Tables", icon: LayoutGrid, w: 140, d: 70, color: "#7A6A5A", price: 9999 },
  { type: "bookshelf", label: "Bookshelf", category: "Storage", icon: BookOpen, w: 90, d: 35, color: "#4A4038", price: 7999 },
  { type: "wardrobe", label: "Wardrobe", category: "Storage", icon: LayoutGrid, w: 120, d: 60, color: "#3F3A36", price: 27999 },
  { type: "bed", label: "Bed", category: "Beds", icon: Bed, w: 160, d: 200, color: "#C9BBA8", price: 31999 },
  { type: "single-bed", label: "Single Bed", category: "Beds", icon: Bed, w: 90, d: 200, color: "#C9BBA8", price: 15999 },
  { type: "tv-unit", label: "TV Unit", category: "Storage", icon: Tv, w: 150, d: 40, color: "#2E2A26", price: 11999 },
  { type: "fridge", label: "Refrigerator", category: "Appliances", icon: Refrigerator, w: 70, d: 70, color: "#B8B8B8", price: 42999 },
  { type: "stove", label: "Stove", category: "Appliances", icon: CookingPot, w: 60, d: 60, color: "#5C5C5C", price: 18999 },
  { type: "lamp", label: "Floor Lamp", category: "Decor", icon: Lamp, w: 40, d: 40, color: "#E4B363", price: 2999 },
  { type: "rug", label: "Rug", category: "Decor", icon: LayoutGrid, w: 200, d: 140, color: "#C86B4A", price: 4999 },
  { type: "door", label: "Door", category: "Fixtures", icon: DoorOpen, w: 90, d: 20, color: "#8A5A44", price: 0 },
  { type: "bathtub", label: "Bathtub", category: "Fixtures", icon: Bath, w: 170, d: 75, color: "#DCE7E4", price: 29999 },
];

export const FURNITURE_CATEGORIES: FurnitureCategory[] = [
  "Seating",
  "Tables",
  "Storage",
  "Beds",
  "Appliances",
  "Decor",
  "Fixtures",
];

export function getFurniture(type: string) {
  return FURNITURE.find((f) => f.type === type);
}
