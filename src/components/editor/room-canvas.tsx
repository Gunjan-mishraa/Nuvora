"use client";

import { useRef, useState, useCallback } from "react";
import { useEditorStore } from "@/lib/store/editor-store";
import { getFurniture } from "@/lib/data/furniture";
import { cn } from "@/lib/utils";

/**
 * Top-down 2D room canvas. Renders the room to scale and lets the user drag
 * placed items around. Also accepts drops from the furniture palette (HTML5
 * drag-and-drop) and taps-to-place on touch via the palette's add button.
 */
export function RoomCanvas() {
  const {
    roomWidth,
    roomDepth,
    wallColor,
    floorColor,
    items,
    selectedId,
    moveItem,
    select,
    addItem,
  } = useEditorStore();

  const surfaceRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ id: string; offsetX: number; offsetY: number } | null>(
    null,
  );
  const [isOver, setIsOver] = useState(false);

  // Convert a client point to room coordinates (cm).
  const toRoomCoords = useCallback((clientX: number, clientY: number) => {
    const el = surfaceRef.current;
    if (!el) return { x: 0, y: 0 };
    const rect = el.getBoundingClientRect();
    const scaleX = roomWidth / rect.width;
    const scaleY = roomDepth / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  }, [roomWidth, roomDepth]);

  const onPointerDown = (e: React.PointerEvent, id: string) => {
    e.stopPropagation();
    select(id);
    const item = items.find((it) => it.id === id);
    if (!item) return;
    const { x, y } = toRoomCoords(e.clientX, e.clientY);
    dragRef.current = { id, offsetX: x - item.x, offsetY: y - item.y };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    if (!drag) return;
    const { x, y } = toRoomCoords(e.clientX, e.clientY);
    moveItem(drag.id, x - drag.offsetX, y - drag.offsetY);
  };

  const onPointerUp = (e: React.PointerEvent) => {
    if (dragRef.current) {
      (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
      dragRef.current = null;
    }
  };

  // HTML5 drop from the palette.
  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsOver(false);
    const type = e.dataTransfer.getData("application/x-furniture");
    if (!type) return;
    const { x, y } = toRoomCoords(e.clientX, e.clientY);
    addItem(type, x, y);
  };

  return (
    <div className="flex h-full w-full items-center justify-center p-4 sm:p-8">
      <div
        className="relative w-full"
        style={{ maxWidth: 720, aspectRatio: `${roomWidth} / ${roomDepth}` }}
      >
        {/* Room floor */}
        <div
          ref={surfaceRef}
          onPointerDown={() => select(null)}
          onDragOver={(e) => {
            e.preventDefault();
            setIsOver(true);
          }}
          onDragLeave={() => setIsOver(false)}
          onDrop={onDrop}
          className={cn(
            "absolute inset-0 overflow-hidden rounded-lg border-4 shadow-inner transition-colors",
            isOver ? "border-primary" : "border-[color:var(--wall)]",
          )}
          style={
            {
              backgroundColor: floorColor,
              // Expose wall color for the border via CSS var.
              ["--wall" as string]: wallColor,
              backgroundImage:
                "linear-gradient(hsl(0 0% 0% / 0.04) 1px, transparent 1px), linear-gradient(90deg, hsl(0 0% 0% / 0.04) 1px, transparent 1px)",
              backgroundSize: `${100 / (roomWidth / 50)}% ${100 / (roomDepth / 50)}%`,
            } as React.CSSProperties
          }
        >
          {items.map((item) => {
            const rotated = item.rotation === 90 || item.rotation === 270;
            const wPct = ((rotated ? item.d : item.w) / roomWidth) * 100;
            const hPct = ((rotated ? item.w : item.d) / roomDepth) * 100;
            const f = getFurniture(item.type);
            const Icon = f?.icon;
            const isSelected = item.id === selectedId;
            return (
              <div
                key={item.id}
                onPointerDown={(e) => onPointerDown(e, item.id)}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                className={cn(
                  "group absolute flex touch-none items-center justify-center rounded-md text-white/90 shadow-md transition-[outline] duration-100",
                  isSelected
                    ? "outline outline-2 outline-offset-2 outline-primary z-10"
                    : "outline-none",
                )}
                style={{
                  left: `${(item.x / roomWidth) * 100}%`,
                  top: `${(item.y / roomDepth) * 100}%`,
                  width: `${wPct}%`,
                  height: `${hPct}%`,
                  transform: "translate(-50%, -50%)",
                  backgroundColor: item.color,
                  cursor: "grab",
                }}
                title={item.label}
              >
                {Icon && (
                  <Icon
                    className="pointer-events-none h-1/2 max-h-6 w-1/2 max-w-6 opacity-80"
                    style={{
                      transform: rotated ? "rotate(90deg)" : undefined,
                    }}
                  />
                )}
              </div>
            );
          })}

          {items.length === 0 && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <p className="max-w-xs text-center text-sm text-foreground/50">
                Drag furniture here, or tap an item in the palette to add it.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
