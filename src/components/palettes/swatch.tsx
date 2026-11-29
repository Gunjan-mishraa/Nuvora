"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

/** A single color swatch that copies its hex to the clipboard on click. */
export function Swatch({ color, className }: { color: string; className?: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(color);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      // Clipboard may be unavailable (e.g. insecure context); ignore.
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      title={`Copy ${color}`}
      className={cn(
        "focus-ring group relative flex flex-col justify-end overflow-hidden rounded-lg border border-border/50 text-left",
        className,
      )}
      style={{ backgroundColor: color }}
    >
      <span className="flex items-center justify-between gap-1 bg-black/25 px-2 py-1 text-[10px] font-medium uppercase tracking-wide text-white opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
        {color}
        {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
      </span>
    </button>
  );
}
