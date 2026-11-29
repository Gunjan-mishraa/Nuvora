"use client";

import { Component, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { Loader2, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

// The WebGL scene pulls in three.js — load it only on the client and only when
// the 3D tab is actually shown, keeping it out of the initial bundle.
const RoomScene = dynamic(
  () => import("./room-scene").then((m) => m.RoomScene),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full items-center justify-center text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" />
        <span className="ml-2 text-sm">Loading 3D view…</span>
      </div>
    ),
  },
);

/**
 * Catches any error thrown while building or rendering the WebGL scene (no
 * WebGL support, shader compile failure, lost context…) so one failure shows a
 * helpful message instead of taking down the whole editor page.
 */
class SceneErrorBoundary extends Component<
  { children: ReactNode },
  { error: Error | null }
> {
  state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error) {
    console.error("[3D view] failed to render:", error);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
        <TriangleAlert className="h-8 w-8 text-muted-foreground" />
        <div>
          <p className="font-medium">The 3D view couldn&apos;t start</p>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Your browser may have hardware acceleration turned off or WebGL
            blocked. Your design is safe — you can keep editing in the 2D view.
          </p>
        </div>
        <Button size="sm" variant="outline" onClick={() => this.setState({ error: null })}>
          Try again
        </Button>
      </div>
    );
  }
}

export function Room3DView() {
  return (
    <div className="relative h-full">
      <SceneErrorBoundary>
        <RoomScene />
      </SceneErrorBoundary>
      <p className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-background/80 px-3 py-1 text-xs text-muted-foreground backdrop-blur">
        Drag furniture to move · left-drag to orbit · right-drag to pan · scroll to zoom
      </p>
    </div>
  );
}
