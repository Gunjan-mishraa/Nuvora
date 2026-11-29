"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Box,
  Check,
  CloudOff,
  Grid2x2,
  Loader2,
  Lock,
  PanelRight,
  Trash2,
  X,
} from "lucide-react";
import { useEditorStore } from "@/lib/store/editor-store";
import { useAuthStore } from "@/lib/store/auth-store";
import { useMounted } from "@/lib/hooks/use-mounted";
import { useWorkspaceSync, type SyncStatus } from "@/lib/workspace";
import { FurniturePalette } from "@/components/editor/furniture-palette";
import { RoomCanvas } from "@/components/editor/room-canvas";
import { Room3DView } from "@/components/editor/room-3d-view";
import { InspectorPanel } from "@/components/editor/inspector-panel";
import { DesignsPanel } from "@/components/editor/designs-panel";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type View = "2d" | "3d";

/** The Room Editor is only available to signed-in users; each gets their own room. */
export function EditorWorkspace() {
  const mounted = useMounted();
  const ready = useAuthStore((s) => s.ready);
  const user = useAuthStore((s) => s.user);

  if (!mounted || !ready) {
    return (
      <div className="grid h-[calc(100vh-4rem)] place-items-center text-muted-foreground">
        <Loader2 className="h-6 w-6 animate-spin" aria-label="Loading" />
      </div>
    );
  }

  if (!user) return <LoginRequired />;

  // Keyed by account so switching users fully resets the editor.
  return <Workspace key={user.id} userId={user.id} />;
}

function LoginRequired() {
  return (
    <div className="grid h-[calc(100vh-4rem)] place-items-center px-4">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-surface p-8 text-center shadow-sm">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-primary/10 text-primary">
          <Lock className="h-5 w-5" />
        </span>
        <h1 className="mt-4 font-display text-xl font-semibold">Log in to use the Room Editor</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Your rooms are saved to your account, so you can pick up where you left off on any
          device.
        </p>
        <div className="mt-6 flex flex-col gap-2">
          <Button asChild size="lg">
            <Link href="/login?next=/editor">Log in</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/register?next=/editor">Create an account</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

function Workspace({ userId }: { userId: string }) {
  const status = useWorkspaceSync(userId);
  const [view, setView] = useState<View>("2d");
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const clear = useEditorStore((s) => s.clear);
  const itemCount = useEditorStore((s) => s.items.length);

  return (
    <div className="relative flex h-[calc(100vh-4rem)] flex-col">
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
          <SaveIndicator status={status} />
          <DesignsPanel />
          <Button
            size="sm"
            variant="ghost"
            aria-label="Clear room"
            onClick={() => {
              if (itemCount > 0 && confirm("Remove all items from the room?")) {
                clear();
              }
            }}
            disabled={itemCount === 0}
          >
            <Trash2 className="h-4 w-4" /> <span className="hidden sm:inline">Clear</span>
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="lg:hidden"
            aria-label="Room settings"
            onClick={() => setInspectorOpen((v) => !v)}
          >
            <PanelRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Block edits until this account's room is loaded, so nothing gets overwritten. */}
      {status === "loading" && (
        <div className="absolute inset-x-0 bottom-0 top-[49px] z-30 grid place-items-center bg-background/60 backdrop-blur-[1px]">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-sm text-muted-foreground shadow-sm">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading your room…
          </span>
        </div>
      )}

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
        <div className="fixed inset-x-0 bottom-0 top-16 z-40 flex flex-col border-t border-border bg-surface lg:hidden">
          <div className="flex items-center justify-between border-b border-border px-4 py-2">
            <span className="text-sm font-semibold">Room settings</span>
            <Button size="sm" variant="ghost" onClick={() => setInspectorOpen(false)}>
              <X className="h-4 w-4" /> Close
            </Button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">
            <InspectorPanel />
          </div>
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

const STATUS: Record<SyncStatus, { label: string; icon: React.ReactNode; className?: string }> = {
  loading: { label: "Loading…", icon: <Loader2 className="h-3.5 w-3.5 animate-spin" /> },
  saving: { label: "Saving…", icon: <Loader2 className="h-3.5 w-3.5 animate-spin" /> },
  saved: { label: "Saved to your account", icon: <Check className="h-3.5 w-3.5" /> },
  "local-only": { label: "Saved in this browser", icon: <CloudOff className="h-3.5 w-3.5" /> },
  error: {
    label: "Cloud sync failed — saved in this browser",
    icon: <AlertCircle className="h-3.5 w-3.5" />,
    className: "text-destructive",
  },
};

function SaveIndicator({ status }: { status: SyncStatus }) {
  const s = STATUS[status];
  return (
    <span
      role="status"
      title={s.label}
      className={cn(
        "hidden items-center gap-1.5 text-xs text-muted-foreground sm:inline-flex",
        s.className,
      )}
    >
      {s.icon}
      <span className="hidden xl:inline">{s.label}</span>
    </span>
  );
}
