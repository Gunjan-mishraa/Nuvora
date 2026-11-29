/** Approximate real-world height (cm) of each furniture type, used to extrude
 * 2D footprints into 3D boxes. Shared by the CSS-3D preview and the WebGL scene
 * so both stay visually consistent. */
export function itemHeight(type: string): number {
  switch (type) {
    case "rug":
    case "door":
      return 2;
    case "coffee-table":
      return 40;
    case "bed":
    case "single-bed":
    case "sofa":
      return 50;
    case "bathtub":
      return 55;
    case "desk":
    case "dining-table":
      return 75;
    case "armchair":
      return 85;
    case "stove":
    case "tv-unit":
      return 90;
    case "lamp":
      return 150;
    case "bookshelf":
    case "fridge":
    case "wardrobe":
      return 180;
    default:
      return 80;
  }
}
