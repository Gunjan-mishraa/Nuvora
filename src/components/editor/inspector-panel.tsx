"use client";

import { RotateCw, Trash2, Palette } from "lucide-react";
import { useEditorStore } from "@/lib/store/editor-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatCurrency, cn } from "@/lib/utils";
import { THEMES } from "@/lib/data/themes";

const WALL_COLORS = [
  "#EDE7DC", "#FFFFFF", "#D6E2DD", "#E7DED4", "#2E2A26", "#3F4A54",
  "#F4C9D8", "#FBF3E4", "#D5DFC4", "#BCD4F0", "#C9B6D6", "#F2A83B",
  "#2C6E9B", "#26324D", "#5C7F5A", "#7A1F2B",
];
const FLOOR_COLORS = [
  "#C9BBA8", "#8C7B6B", "#E8E2D6", "#5F4327", "#B8B8B8", "#4A4038",
  "#D8CFC0", "#A58B63", "#6B4A32", "#9DB88A", "#5A6B8C", "#1F1B18",
  "#D2793F", "#F2EEE6", "#7A6A52", "#3F3A36",
];
const ITEM_COLORS = [
  "#8C7B6B", "#C86B4A", "#5E8B8B", "#E4B363", "#4A4038", "#2E4034", "#B8B8B8", "#DCE7E4",
  "#D6336C", "#5D2E8C", "#2C6E9B", "#26324D", "#5FA36A", "#F9D9DE", "#D4AF37", "#7A1F2B",
  "#FFFFFF", "#111111",
];

export function InspectorPanel() {
  const {
    roomWidth,
    roomDepth,
    wallColor,
    floorColor,
    items,
    selectedId,
    setRoomSize,
    setWallColor,
    setFloorColor,
    rotateItem,
    removeItem,
    updateColor,
    applyPalette,
  } = useEditorStore();

  const selected = items.find((it) => it.id === selectedId) ?? null;
  const total = items.reduce((sum, it) => sum + it.price, 0);

  return (
    <div className="scrollbar-thin flex h-full flex-col gap-6 overflow-y-auto p-4">
      {/* Room dimensions */}
      <Section title="Room dimensions">
        <div className="grid grid-cols-2 gap-3">
          <label className="space-y-1">
            <span className="text-xs text-muted-foreground">Width (cm)</span>
            <Input
              type="number"
              value={roomWidth}
              min={200}
              max={1200}
              step={10}
              onChange={(e) => setRoomSize(Number(e.target.value), roomDepth)}
            />
          </label>
          <label className="space-y-1">
            <span className="text-xs text-muted-foreground">Depth (cm)</span>
            <Input
              type="number"
              value={roomDepth}
              min={200}
              max={1200}
              step={10}
              onChange={(e) => setRoomSize(roomWidth, Number(e.target.value))}
            />
          </label>
        </div>
      </Section>

      {/* One-click style themes */}
      <Section title="Style theme">
        <div className="grid grid-cols-2 gap-2">
          {THEMES.map((t) => (
            <button
              key={t.slug}
              type="button"
              onClick={() => applyPalette(t.palette)}
              title={`Apply ${t.name}: ${t.tagline}`}
              className="focus-ring group rounded-md border border-border p-1.5 text-left transition-colors hover:border-primary"
            >
              <div className="flex h-4 overflow-hidden rounded-sm">
                {t.palette.map((c) => (
                  <span key={c} className="flex-1" style={{ backgroundColor: c }} />
                ))}
              </div>
              <span className="mt-1 block truncate text-xs font-medium">{t.name}</span>
            </button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">
          Recolors walls, floor and furniture. You can still fine-tune below.
        </p>
      </Section>

      {/* Wall + floor */}
      <Section title="Walls">
        <ColorRow value={wallColor} options={WALL_COLORS} onChange={setWallColor} />
      </Section>
      <Section title="Floor">
        <ColorRow value={floorColor} options={FLOOR_COLORS} onChange={setFloorColor} />
      </Section>

      {/* Selected item */}
      <Section title="Selected item">
        {selected ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">{selected.label}</p>
                <p className="text-xs text-muted-foreground">
                  {selected.w}×{selected.d} cm · {selected.rotation}°
                </p>
              </div>
              <span className="text-sm font-semibold">
                {selected.price > 0 ? formatCurrency(selected.price) : "—"}
              </span>
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                className="flex-1"
                onClick={() => rotateItem(selected.id)}
              >
                <RotateCw className="h-4 w-4" /> Rotate
              </Button>
              <Button
                size="sm"
                variant="destructive"
                className="flex-1"
                onClick={() => removeItem(selected.id)}
              >
                <Trash2 className="h-4 w-4" /> Remove
              </Button>
            </div>
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                <Palette className="h-3.5 w-3.5" /> Color
              </p>
              <ColorRow
                value={selected.color}
                options={ITEM_COLORS}
                onChange={(c) => updateColor(selected.id, c)}
              />
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Select an item on the canvas to edit it.
          </p>
        )}
      </Section>

      {/* Budget summary */}
      <div className="mt-auto rounded-lg border border-border bg-surface-muted/50 p-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">
            {items.length} item{items.length === 1 ? "" : "s"}
          </span>
          <span className="font-display text-lg font-semibold">
            {formatCurrency(total)}
          </span>
        </div>
      </div>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-3">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {title}
      </h3>
      {children}
    </section>
  );
}

function ColorRow({
  value,
  options,
  onChange,
}: {
  value: string;
  options: string[];
  onChange: (color: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((color) => (
        <button
          key={color}
          type="button"
          onClick={() => onChange(color)}
          aria-label={`Set color ${color}`}
          className={cn(
            "focus-ring h-8 w-8 rounded-md border transition-transform hover:scale-110",
            value.toLowerCase() === color.toLowerCase()
              ? "ring-2 ring-primary ring-offset-2 ring-offset-surface"
              : "border-border",
          )}
          style={{ backgroundColor: color }}
        />
      ))}
      <label
        className="focus-ring relative h-8 w-8 cursor-pointer overflow-hidden rounded-md border border-border"
        title="Custom color"
      >
        <span
          className="absolute inset-0"
          style={{
            background:
              "conic-gradient(from 0deg, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)",
          }}
        />
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="absolute inset-0 cursor-pointer opacity-0"
        />
      </label>
    </div>
  );
}
