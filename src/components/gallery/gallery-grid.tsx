"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Clock, Sparkles } from "lucide-react";
import {
  GALLERY,
  CATEGORIES,
  photoUrl,
  photoPageUrl,
  type GalleryItem,
  type RoomCategory,
} from "@/lib/data/gallery";
import { Container } from "@/components/ui/container";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function GalleryGrid() {
  const [category, setCategory] = useState<RoomCategory | "All">("All");
  const [selected, setSelected] = useState<GalleryItem | null>(null);
  // Which item's "Recreate in editor" was clicked (the feature isn't built yet).
  const [comingSoonFor, setComingSoonFor] = useState<string | null>(null);

  const items = useMemo(
    () =>
      category === "All"
        ? GALLERY
        : GALLERY.filter((g) => g.category === category),
    [category],
  );

  return (
    <Container className="py-10">
      {/* Category filter */}
      <div className="mb-8 flex flex-wrap gap-2">
        <FilterChip active={category === "All"} onClick={() => setCategory("All")}>
          All rooms
        </FilterChip>
        {CATEGORIES.map((c) => (
          <FilterChip
            key={c}
            active={category === c}
            onClick={() => setCategory(c)}
          >
            {c}
          </FilterChip>
        ))}
      </div>

      {/* Masonry via CSS columns */}
      <div className="columns-1 gap-4 sm:columns-2 lg:columns-3 [&>*]:mb-4">
        {items.map((item) => (
          <motion.button
            key={item.id}
            type="button"
            layout
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            onClick={() => setSelected(item)}
            className="focus-ring group block w-full break-inside-avoid overflow-hidden rounded-lg border border-border bg-surface text-left shadow-sm transition-shadow hover:shadow-md"
          >
            <GalleryImage
              item={item}
              width={900}
              className={cn(
                "w-full",
                item.span === "tall" ? "h-72" : "h-52",
              )}
              zoomOnHover
            />
            <div className="p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display font-semibold">{item.title}</h3>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <Badge variant="outline">{item.category}</Badge>
                <Badge variant="secondary">{item.style}</Badge>
              </div>
            </div>
          </motion.button>
        ))}
      </div>

      <p className="mt-8 text-center text-xs text-muted-foreground">
        Photos from{" "}
        <a
          href="https://www.pexels.com"
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2 hover:text-foreground"
        >
          Pexels
        </a>
        , free to use. Click any photo for the photographer credit.
      </p>

      {/* Lightbox / detail */}
      <Modal
        open={selected !== null}
        onClose={() => setSelected(null)}
        label={selected?.title}
      >
        {selected && (
          <div>
            <GalleryImage
              key={selected.id}
              item={selected}
              width={1400}
              className="h-56 w-full sm:h-80"
              eager
            />
            <div className="space-y-4 p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline">{selected.category}</Badge>
                <Badge variant="secondary">{selected.style}</Badge>
              </div>
              <h2 className="font-display text-2xl font-semibold tracking-tight">
                {selected.title}
              </h2>
              <p className="text-sm leading-relaxed text-foreground/90">
                {selected.description}
              </p>
              {selected.photo && (
                <p className="text-xs text-muted-foreground">
                  Photo by {selected.photo.credit} on{" "}
                  <a
                    href={photoPageUrl(selected.photo.id)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-2 hover:text-foreground"
                  >
                    Pexels
                  </a>
                </p>
              )}
              <div className="flex flex-wrap gap-2 pt-2">
                <Button type="button" onClick={() => setComingSoonFor(selected.id)}>
                  <Sparkles className="h-4 w-4" /> Recreate in editor
                </Button>
                <Button asChild variant="outline">
                  <a href={`/chat?prompt=${encodeURIComponent(`Design a ${selected.category} in ${selected.style} style`)}`}>
                    Ask the AI
                  </a>
                </Button>
              </div>
              {comingSoonFor === selected.id && (
                <p
                  role="status"
                  className="flex items-start gap-2 rounded-lg bg-primary/10 px-3 py-2 text-sm"
                >
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span>
                    <strong className="font-semibold">Coming soon!</strong> Creating a room from
                    inspiration will be added in a future update. For now, open the Room Editor
                    and build it yourself, or ask the AI for a plan.
                  </span>
                </p>
              )}
            </div>
          </div>
        )}
      </Modal>
    </Container>
  );
}

/**
 * Real photo with the item's gradient behind it: the gradient is what you see
 * while the photo loads, and what stays if the photo fails to load.
 */
function GalleryImage({
  item,
  width,
  className,
  zoomOnHover = false,
  eager = false,
}: {
  item: GalleryItem;
  width: number;
  className?: string;
  zoomOnHover?: boolean;
  eager?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const src = item.photo && !failed ? photoUrl(item.photo.id, width) : null;

  return (
    <div
      className={cn("relative overflow-hidden", className)}
      style={{ backgroundImage: item.gradient }}
    >
      {src && (
        // eslint-disable-next-line @next/next/no-img-element -- remote CDN image with its own fallback
        <img
          src={src}
          alt={`${item.title} — ${item.style} ${item.category.toLowerCase()}`}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          onError={() => setFailed(true)}
          className={cn(
            "absolute inset-0 h-full w-full object-cover",
            zoomOnHover && "transition-transform duration-500 group-hover:scale-105",
          )}
        />
      )}
    </div>
  );
}

function FilterChip({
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
        "focus-ring rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border text-muted-foreground hover:bg-surface-muted hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}
