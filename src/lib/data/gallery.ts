/**
 * Inspiration gallery data. Each item has a real photo from Pexels (free to use,
 * no attribution required — https://www.pexels.com/license/) plus a CSS
 * `gradient` that shows while the photo loads and acts as the fallback if the
 * image can't be fetched (offline, blocked, removed).
 *
 * To change a photo: open the picture on pexels.com, copy the number at the end
 * of its URL (…/photo/some-title-1234567/ → 1234567) and put it in `photo.id`.
 */

export interface GalleryPhoto {
  /** Pexels photo id (the number at the end of the photo's URL). */
  id: number;
  /** Photographer, shown as a credit in the lightbox. */
  credit: string;
}

/** Resized, compressed image served from Pexels' CDN. */
export function photoUrl(id: number, width = 900) {
  return `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${width}`;
}

/** Link to the photo's page on Pexels (redirects to the canonical URL). */
export function photoPageUrl(id: number) {
  return `https://www.pexels.com/photo/${id}/`;
}

export type RoomCategory =
  | "Living Room"
  | "Bedroom"
  | "Kitchen"
  | "Office"
  | "Bathroom"
  | "Dining";

export interface GalleryItem {
  id: string;
  title: string;
  category: RoomCategory;
  style: string;
  gradient: string;
  /** Real photo; the gradient is used while loading or if it fails. */
  photo?: GalleryPhoto;
  description: string;
  /** Relative visual weight for the masonry layout. */
  span: "tall" | "normal";
}

export const CATEGORIES: RoomCategory[] = [
  "Living Room",
  "Bedroom",
  "Kitchen",
  "Office",
  "Bathroom",
  "Dining",
];

export const GALLERY: GalleryItem[] = [
  {
    id: "g1",
    title: "Sunlit Scandi Living",
    category: "Living Room",
    style: "Scandinavian",
    gradient: "linear-gradient(135deg,#F7F5F0,#E8E2D6 55%,#C9BBA8)",
    photo: { id: 9565782, credit: "Taryn Elliott" },
    description:
      "Pale oak floors, a low linen sofa, and layered wool throws under generous natural light.",
    span: "tall",
  },
  {
    id: "g2",
    title: "Warm Boho Retreat",
    category: "Bedroom",
    style: "Bohemian",
    gradient: "linear-gradient(135deg,#F3E7D3,#E0A96D 50%,#C86B4A)",
    photo: { id: 9565729, credit: "Taryn Elliott" },
    description:
      "A rattan headboard, macramé wall art, and terracotta textiles for a cozy, well-traveled feel.",
    span: "normal",
  },
  {
    id: "g3",
    title: "Matte Black Kitchen",
    category: "Kitchen",
    style: "Industrial",
    gradient: "linear-gradient(135deg,#D9D2C7,#6B5D52 55%,#1F1B18)",
    photo: { id: 6538936, credit: "Max Vakhtbovych" },
    description:
      "Blackened steel cabinetry, concrete counters, and reclaimed timber shelving.",
    span: "normal",
  },
  {
    id: "g4",
    title: "Focused Home Office",
    category: "Office",
    style: "Modern",
    gradient: "linear-gradient(135deg,#FFFFFF,#B8B8B8 60%,#5C5C5C)",
    photo: { id: 7014764, credit: "cottonbro studio" },
    description:
      "A walnut desk, ergonomic seating, and clean cable-free surfaces for deep work.",
    span: "tall",
  },
  {
    id: "g5",
    title: "Coastal Calm Bath",
    category: "Bathroom",
    style: "Coastal",
    gradient: "linear-gradient(135deg,#F5F3EC,#A7C4C2 55%,#2F4858)",
    photo: { id: 2507014, credit: "Quark Studio" },
    description:
      "Whitewashed wood, sea-glass tile, and soft linen for a breezy spa-like escape.",
    span: "normal",
  },
  {
    id: "g6",
    title: "Ornate Maximalist Dining",
    category: "Dining",
    style: "Maximalist",
    gradient: "linear-gradient(135deg,#F2D9E6,#E4572E 45%,#5D2E8C)",
    photo: { id: 33296869, credit: "Yusuf P" },
    description:
      "An ornate chandelier, classic furnishings, and layered décor make a warm, statement-making dining room.",
    span: "normal",
  },
  {
    id: "g7",
    title: "Minimalist Bedroom",
    category: "Bedroom",
    style: "Minimalist",
    gradient: "linear-gradient(135deg,#FAFAF8,#CFCCC4 60%,#9A968E)",
    photo: { id: 2062431, credit: "Dmitry Zvolskiy" },
    description:
      "A platform bed, plaster walls, and nothing but the essentials for total calm.",
    span: "tall",
  },
  {
    id: "g8",
    title: "Rustic Farmhouse Kitchen",
    category: "Kitchen",
    style: "Rustic",
    gradient: "linear-gradient(135deg,#EDE3D2,#C9A66B 50%,#5F4327)",
    photo: { id: 6752293, credit: "Rachel Claire" },
    description:
      "Reclaimed beams, a natural stone backsplash, and wrought-iron fixtures.",
    span: "normal",
  },
  {
    id: "g9",
    title: "Mid-Century Lounge",
    category: "Living Room",
    style: "Mid-Century Modern",
    gradient: "linear-gradient(135deg,#F4EAD5,#E4B363 50%,#2E4034)",
    photo: { id: 18657168, credit: "Pexels" },
    description:
      "Teak sideboards, tapered legs, and a saturated green accent wall.",
    span: "normal",
  },
  {
    id: "g10",
    title: "Serene Study Nook",
    category: "Office",
    style: "Scandinavian",
    gradient: "linear-gradient(135deg,#F7F5F0,#C9BBA8 60%,#8C7B6B)",
    photo: { id: 31726564, credit: "Alpha En" },
    description:
      "A compact desk by the window, a single shelf, and a soft wool rug underfoot.",
    span: "normal",
  },
  {
    id: "g11",
    title: "Blue Velvet Coastal Dining",
    category: "Dining",
    style: "Coastal",
    gradient: "linear-gradient(135deg,#F5F3EC,#DCE7E4 50%,#5E8B8B)",
    photo: { id: 6436755, credit: "Max Vakhtbovych" },
    description:
      "Round table, blue velvet chairs, and hexagonal wall tiles bring a fresh, sea-glass calm to the dining room.",
    span: "tall",
  },
  {
    id: "g12",
    title: "Moody Industrial Bath",
    category: "Bathroom",
    style: "Industrial",
    gradient: "linear-gradient(135deg,#A8A29E,#3F3A36 55%,#1F1B18)",
    photo: { id: 3875522, credit: "Polina Tankilevitch" },
    description:
      "Exposed pipe fixtures, concrete basins, and Edison-bulb sconces.",
    span: "normal",
  },
];
