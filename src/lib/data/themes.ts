/**
 * Curated interior design themes and their color palettes.
 * Static seed data for the Palettes & Themes page and landing preview.
 * `palette` colors are ordered light → dark for consistent swatch strips.
 */

export interface DesignTheme {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  /** 5 hex colors, light → dark. */
  palette: string[];
  /** Search/filter tags. */
  tags: string[];
  materials: string[];
}

export const THEMES: DesignTheme[] = [
  {
    slug: "scandinavian",
    name: "Scandinavian",
    tagline: "Bright, airy, and effortlessly calm",
    description:
      "White and pale palettes, natural light, and functional minimalism. Soft woods, cozy textiles, and clean lines create a serene, uncluttered space.",
    palette: ["#F7F5F0", "#E8E2D6", "#C9BBA8", "#8C7B6B", "#4A4038"],
    tags: ["minimal", "neutral", "cozy", "bright", "nordic"],
    materials: ["Light oak", "Wool", "Linen", "Matte white", "Rattan"],
  },
  {
    slug: "industrial",
    name: "Industrial",
    tagline: "Raw materials, honest structure",
    description:
      "Exposed brick, steel, and raw timber. Utilitarian fixtures and an open, warehouse-inspired feel with a moody, grounded palette.",
    palette: ["#D9D2C7", "#A8A29E", "#6B5D52", "#3F3A36", "#1F1B18"],
    tags: ["dark", "raw", "urban", "metal", "moody"],
    materials: ["Exposed brick", "Blackened steel", "Concrete", "Reclaimed wood", "Leather"],
  },
  {
    slug: "bohemian",
    name: "Bohemian",
    tagline: "Eclectic, layered, well-traveled",
    description:
      "Global inspirations and layered textiles. Warm jewel tones, patterned rugs, plants, and a joyful mix of textures.",
    palette: ["#F3E7D3", "#E0A96D", "#C86B4A", "#8A5A44", "#4E342E"],
    tags: ["warm", "eclectic", "colorful", "textured", "global"],
    materials: ["Rattan", "Macramé", "Kilim rugs", "Terracotta", "Brass"],
  },
  {
    slug: "modern",
    name: "Modern",
    tagline: "Clean lines and calm neutrals",
    description:
      "Uncluttered spaces with a neutral base and current trends. Balanced proportions, quality materials, and considered restraint.",
    palette: ["#FFFFFF", "#EDEDED", "#B8B8B8", "#5C5C5C", "#1A1A1A"],
    tags: ["neutral", "clean", "contemporary", "sleek"],
    materials: ["Polished concrete", "Glass", "Chrome", "Walnut", "Wool"],
  },
  {
    slug: "mid-century-modern",
    name: "Mid-Century Modern",
    tagline: "Nostalgic 1950s–60s simplicity",
    description:
      "Functional furniture with organic curves and tapered legs. Warm woods paired with saturated accent hues.",
    palette: ["#F4EAD5", "#E4B363", "#D97C43", "#6B8E7B", "#2E4034"],
    tags: ["retro", "warm", "wood", "functional", "vintage"],
    materials: ["Teak", "Walnut", "Bouclé", "Brass", "Velvet"],
  },
  {
    slug: "minimalist",
    name: "Minimalist",
    tagline: "Less, but better",
    description:
      "Neutral tones, negative space, and only the essentials. Every object earns its place; calm is the goal.",
    palette: ["#FAFAF8", "#ECEAE4", "#CFCCC4", "#9A968E", "#3A3833"],
    tags: ["neutral", "calm", "simple", "monochrome"],
    materials: ["Plaster", "Pale wood", "Linen", "Stone", "Matte metal"],
  },
  {
    slug: "maximalist",
    name: "Maximalist",
    tagline: "Bold color, pattern, and personality",
    description:
      "Patterned wallpapers, statement pieces, and rich saturated color. More is more — curated abundance with confidence.",
    palette: ["#F2D9E6", "#E4572E", "#5D2E8C", "#2A9D8F", "#1D1128"],
    tags: ["bold", "colorful", "pattern", "statement", "vibrant"],
    materials: ["Velvet", "Patterned wallpaper", "Lacquer", "Brass", "Marble"],
  },
  {
    slug: "coastal",
    name: "Coastal",
    tagline: "Sun-bleached, breezy, relaxed",
    description:
      "Sun-bleached hues, linen, and rattan. Ocean-inspired blues with sandy neutrals for a light, breezy retreat.",
    palette: ["#F5F3EC", "#DCE7E4", "#A7C4C2", "#5E8B8B", "#2F4858"],
    tags: ["light", "airy", "blue", "natural", "relaxed"],
    materials: ["Whitewashed wood", "Linen", "Rattan", "Jute", "Sea glass"],
  },
  {
    slug: "rustic",
    name: "Rustic",
    tagline: "Reclaimed wood and natural stone",
    description:
      "Reclaimed wood, exposed beams, and natural stone. Warm, earthy, and grounded with handcrafted character.",
    palette: ["#EDE3D2", "#C9A66B", "#9C6B3F", "#5F4327", "#33251A"],
    tags: ["earthy", "warm", "wood", "natural", "cozy"],
    materials: ["Reclaimed timber", "Natural stone", "Wrought iron", "Wool", "Clay"],
  },
  {
    slug: "japandi",
    name: "Japandi",
    tagline: "Japanese calm meets Nordic warmth",
    description:
      "A hybrid of Japanese restraint and Scandinavian comfort. Low furniture, pale woods, muted earth tones, and handmade objects with quiet imperfection.",
    palette: ["#F2EEE6", "#D8CFC0", "#A89B86", "#6E6254", "#2F2B26"],
    tags: ["minimal", "calm", "neutral", "wood", "zen"],
    materials: ["Ash wood", "Paper lanterns", "Ceramics", "Linen", "Bamboo"],
  },
  {
    slug: "art-deco",
    name: "Art Deco",
    tagline: "Glamour, geometry, and gold",
    description:
      "Bold geometric patterns, mirrored surfaces, and luxe finishes. Deep jewel tones are lifted by gleaming brass and crisp symmetry.",
    palette: ["#F4ECD8", "#D4AF37", "#1F6F68", "#12433F", "#0E1B1A"],
    tags: ["luxury", "bold", "glam", "vintage", "statement"],
    materials: ["Brass", "Mirror", "Velvet", "Lacquer", "Marble"],
  },
  {
    slug: "farmhouse",
    name: "Farmhouse",
    tagline: "Warm, welcoming, and lived-in",
    description:
      "Shiplap, butcher-block counters, and vintage touches. A soft, creamy base with weathered wood and black iron accents.",
    palette: ["#FBF8F1", "#E9E1D1", "#B7A98E", "#7A6A52", "#3B3228"],
    tags: ["cozy", "warm", "rustic", "country", "natural"],
    materials: ["Shiplap", "Butcher block", "Black iron", "Cotton", "Enamel"],
  },
  {
    slug: "french-country",
    name: "French Country",
    tagline: "Soft elegance from the provinces",
    description:
      "Faded florals, carved wood, and a lavender-and-butter palette. Romantic, relaxed, and quietly refined.",
    palette: ["#FAF6EE", "#EFE3C8", "#C9B6D6", "#8E7AA6", "#4A3D5C"],
    tags: ["romantic", "soft", "vintage", "elegant", "pastel"],
    materials: ["Carved walnut", "Toile", "Linen", "Wrought iron", "Limestone"],
  },
  {
    slug: "mediterranean",
    name: "Mediterranean",
    tagline: "Sun-washed terracotta and sea blue",
    description:
      "Textured plaster walls, arched openings, and hand-painted tiles. Warm clay tones are cooled by deep Aegean blues.",
    palette: ["#FBF3E4", "#E8C9A0", "#D2793F", "#2C6E9B", "#1B3A57"],
    tags: ["warm", "blue", "earthy", "coastal", "tiles"],
    materials: ["Terracotta", "Lime plaster", "Painted tile", "Wrought iron", "Olive wood"],
  },
  {
    slug: "indian-heritage",
    name: "Indian Heritage",
    tagline: "Haveli warmth, carved wood, rich color",
    description:
      "Inspired by Rajasthani havelis and Jaipur craft. Marigold, indigo and deep maroon with jali screens, brass details, and block-printed textiles.",
    palette: ["#FFF3DC", "#F2A83B", "#C8442F", "#7A1F2B", "#2B2A5C"],
    tags: ["colorful", "warm", "global", "traditional", "textured"],
    materials: ["Teak", "Brass", "Block-print cotton", "Jali screens", "Sandstone"],
  },
  {
    slug: "tropical",
    name: "Tropical",
    tagline: "Lush greens and resort ease",
    description:
      "Large-leaf plants, natural fibres, and fresh greens bring the outdoors in. Light woods and bright accents keep it breezy.",
    palette: ["#F6F4E6", "#BFD8A5", "#5FA36A", "#2F6F4F", "#173D2E"],
    tags: ["green", "natural", "airy", "bright", "relaxed"],
    materials: ["Bamboo", "Rattan", "Cane", "Cotton", "Teak"],
  },
  {
    slug: "dark-academia",
    name: "Dark Academia",
    tagline: "Libraries, leather, and candlelight",
    description:
      "Moody, book-lined rooms in deep browns and forest greens. Antique wood, brass lamps, and layered, scholarly clutter.",
    palette: ["#E7DCC8", "#A58B63", "#6B4A32", "#2F3B2E", "#17110D"],
    tags: ["dark", "moody", "vintage", "cozy", "wood"],
    materials: ["Oak", "Leather", "Brass", "Wool", "Parchment"],
  },
  {
    slug: "hollywood-regency",
    name: "Hollywood Regency",
    tagline: "High drama, high shine",
    description:
      "Glossy surfaces, plush velvet, and unapologetic glamour. Black and white contrast with punches of fuchsia and gold.",
    palette: ["#FFFFFF", "#F4C9D8", "#D6336C", "#C9A227", "#111111"],
    tags: ["luxury", "glam", "bold", "statement", "vibrant"],
    materials: ["Velvet", "Mirror", "Lacquer", "Gold leaf", "Crystal"],
  },
  {
    slug: "biophilic",
    name: "Biophilic",
    tagline: "Nature as the main material",
    description:
      "Plants, daylight, and organic textures are central. Soft greens and sandy neutrals with living walls and natural stone.",
    palette: ["#F4F1E8", "#D5DFC4", "#9DB88A", "#5C7F5A", "#2D4234"],
    tags: ["green", "natural", "calm", "bright", "earthy"],
    materials: ["Living plants", "Cork", "Stone", "Reclaimed wood", "Hemp"],
  },
  {
    slug: "pastel-soft",
    name: "Pastel Soft",
    tagline: "Gentle, playful, and light-hearted",
    description:
      "Blush, mint, and butter tones create a sweet, uplifting space. Rounded furniture and soft textures keep it friendly.",
    palette: ["#FFF8F3", "#F9D9DE", "#CFE8DC", "#BCD4F0", "#6F7A99"],
    tags: ["pastel", "soft", "light", "playful", "airy"],
    materials: ["Bouclé", "Painted wood", "Cotton", "Ceramic", "Rattan"],
  },
  {
    slug: "midnight-luxe",
    name: "Midnight Luxe",
    tagline: "Deep navy, charcoal, and champagne",
    description:
      "A sophisticated, evening-ready palette. Inky blues and warm metallics create intimate, high-end depth.",
    palette: ["#E9E4DA", "#C8B58A", "#5A6B8C", "#26324D", "#0F1524"],
    tags: ["dark", "luxury", "moody", "sleek", "blue"],
    materials: ["Velvet", "Champagne brass", "Marble", "Walnut", "Smoked glass"],
  },
];

export function getTheme(slug: string) {
  return THEMES.find((t) => t.slug === slug);
}
