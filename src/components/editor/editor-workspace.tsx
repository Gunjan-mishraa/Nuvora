"use client";

import { useState } from "react";
import { Box, Grid2x2, Trash2, PanelRight } from "lucide-react";
import { useEditorStore } from "@/lib/store/editor-store";
import { FurniturePalette } from "@/components/editor/furniture-palette";
import { RoomCanvas } from "@/components/editor/room-canvas";
import { Room3DView } from "@/components/editor/room-3d-view";
import { InspectorPanel } from "@/components/editor/inspector-panel";
import { DesignsPanel } from "@/components/editor/designs-panel";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type View = "2d" | "3d";

export function EditorWorkspace() {
  const [view, setView] = useState<View>("2d");
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const clear = useEditorStore((s) => s.clear);
  const itemCount = useEditorStore((s) => s.items.length);

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-3 border-b border-border bg-surface px-4 py-2">
        <div className="inline-flex rounded-lg border border-border p-0.5">
          <ViewButton active={view === "2d"} onClick={() => setView("2d")}>
            <Grid2x2 className="h-4 w-4" /> 2D
          </ViewButton>
          <ViewButton active={view === "3d"} onClick={() => setView("3d")}>
            <Box className="h-4 w-4" /> 3D
          </ViewButton>
        </div>

        <div className="flex items-center gap-2">
          <DesignsPanel />
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              if (itemCount > 0 && confirm("Remove all items from the room?")) {
                clear();
              }
            }}
            disabled={itemCount === 0}
          >
            <Trash2 className="h-4 w-4" /> Clear
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="lg:hidden"
            onClick={() => setInspectorOpen((v) => !v)}
          >
            <PanelRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Body */}
      <div className="flex min-h-0 flex-1">
        {/* Palette (hidden on small screens; drops still work on larger) */}
        <aside className="hidden w-56 shrink-0 border-r border-border bg-surface md:block">
          <FurniturePalette />
        </aside>

        {/* Canvas */}
        <div className="min-w-0 flex-1 bg-surface-muted/30">
          {view === "2d" ? <RoomCanvas /> : <Room3DView />}
        </div>

        {/* Inspector */}
        <aside
          className={cn(
            "shrink-0 border-l border-border bg-surface transition-all",
            inspectorOpen ? "w-72" : "w-0 overflow-hidden",
            "hidden lg:block lg:w-72",
          )}
        >
          <InspectorPanel />
        </aside>
      </div>

      {/* Mobile palette drawer at bottom */}
      <div className="border-t border-border bg-surface md:hidden">
        <div className="h-44">
          <FurniturePalette />
        </div>
      </div>

      {/* Mobile inspector overlay */}
      {inspectorOpen && (
        <div className="fixed inset-x-0 bottom-0 top-16 z-40 border-t border-border bg-surface lg:hidden">
          <InspectorPanel />
        </div>
      )}
    </div>
  );
}

function ViewButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "focus-ring inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
        active
          ? "bg-primary text-primary-foreground"
          : "text-muted-foreground hover:bg-surface-muted",
      )}
    >
      {children}
    </button>
  );
}
