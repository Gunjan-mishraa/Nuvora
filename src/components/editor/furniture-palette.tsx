"use client";

import { useState } from "react";
import { FURNITURE, FURNITURE_CATEGORIES } from "@/lib/data/furniture";
import { useEditorStore } from "@/lib/store/editor-store";
import { formatCurrency } from "@/lib/utils";
import { cn } from "@/lib/utils";

export function FurniturePalette() {
  const addItem = useEditorStore((s) => s.addItem);
  const [active, setActive] = useState<string>(FURNITURE_CATEGORIES[0]);

  const items = FURNITURE.filter((f) => f.category === active);

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-border p-3">
        <div className="scrollbar-thin flex gap-1 overflow-x-auto pb-1">
          {FURNITURE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActive(cat)}
              className={cn(
                "focus-ring whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium transition-colors",
                active === cat
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-surface-muted",
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="scrollbar-thin grid flex-1 grid-cols-2 content-start gap-2 overflow-y-auto p-3">
        {items.map((f) => {
          const Icon = f.icon;
          return (
            <button
              key={f.type}
              type="button"
              draggable
              onDragStart={(e) =>
                e.dataTransfer.setData("application/x-furniture", f.type)
              }
              onClick={() => addItem(f.type)}
              className="focus-ring group flex cursor-grab flex-col items-start gap-2 rounded-lg border border-border bg-surface p-3 text-left transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm active:cursor-grabbing"
            >
              <span
                className="grid h-9 w-9 place-items-center rounded-md text-white"
                style={{ backgroundColor: f.color }}
              >
                <Icon className="h-5 w-5" />
              </span>
              <span className="text-sm font-medium leading-tight">{f.label}</span>
              <span className="text-xs text-muted-foreground">
                {f.price > 0 ? formatCurrency(f.price) : "—"}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
