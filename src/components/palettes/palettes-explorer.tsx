"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { THEMES, type DesignTheme } from "@/lib/data/themes";
import { Container } from "@/components/ui/container";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { Reveal } from "@/components/motion/reveal";
import { Swatch } from "@/components/palettes/swatch";
import { cn } from "@/lib/utils";

// Unique, sorted tag list across all themes for the filter chips.
const ALL_TAGS = Array.from(new Set(THEMES.flatMap((t) => t.tags))).sort();

export function PalettesExplorer() {
  const params = useSearchParams();
  const initialSlug = params.get("theme");

  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [selected, setSelected] = useState<DesignTheme | null>(
    () => THEMES.find((t) => t.slug === initialSlug) ?? null,
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return THEMES.filter((t) => {
      const matchesQuery =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.tagline.toLowerCase().includes(q) ||
        t.tags.some((tag) => tag.includes(q)) ||
        t.materials.some((m) => m.toLowerCase().includes(q));
      const matchesTag = !activeTag || t.tags.includes(activeTag);
      return matchesQuery && matchesTag;
    });
  }, [query, activeTag]);

  return (
    <Container className="py-10">
      {/* Search + tag filters */}
      <div className="mb-8 space-y-4">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search styles, colors, materials…"
            className="pl-10"
            aria-label="Search themes"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <FilterChip
            active={activeTag === null}
            onClick={() => setActiveTag(null)}
          >
            All
          </FilterChip>
          {ALL_TAGS.map((tag) => (
            <FilterChip
              key={tag}
              active={activeTag === tag}
              onClick={() => setActiveTag((cur) => (cur === tag ? null : tag))}
            >
              {tag}
            </FilterChip>
          ))}
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <p className="py-16 text-center text-muted-foreground">
          No themes match your search. Try a different keyword.
        </p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((theme, i) => (
            <Reveal key={theme.slug} delay={Math.min(i * 0.04, 0.3)}>
              <button
                type="button"
                onClick={() => setSelected(theme)}
                className="focus-ring group flex h-full w-full flex-col overflow-hidden rounded-lg border border-border bg-surface text-left shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex h-28">
                  {theme.palette.map((color) => (
                    <div
                      key={color}
                      className="flex-1"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-display text-lg font-semibold">
                    {theme.name}
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {theme.tagline}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {theme.tags.slice(0, 3).map((tag) => (
                      <Badge key={tag} variant="outline">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </button>
            </Reveal>
          ))}
        </div>
      )}

      {/* Detail modal */}
      <Modal
        open={selected !== null}
        onClose={() => setSelected(null)}
        label={selected ? `${selected.name} theme details` : undefined}
      >
        {selected && (
          <div>
            <div className="flex h-40 sm:h-52">
              {selected.palette.map((color) => (
                <div
                  key={color}
                  className="flex-1"
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
            <div className="space-y-6 p-6 sm:p-8">
              <div>
                <h2 className="font-display text-2xl font-semibold tracking-tight">
                  {selected.name}
                </h2>
                <p className="mt-1 text-muted-foreground">{selected.tagline}</p>
              </div>

              <p className="text-sm leading-relaxed text-foreground/90">
                {selected.description}
              </p>

              <div>
                <h3 className="mb-2 text-sm font-semibold">
                  Palette
                  <span className="ml-2 font-normal text-muted-foreground">
                    click a swatch to copy
                  </span>
                </h3>
                <div className="grid grid-cols-5 gap-2">
                  {selected.palette.map((color) => (
                    <Swatch key={color} color={color} className="h-16" />
                  ))}
                </div>
              </div>

              <div>
                <h3 className="mb-2 text-sm font-semibold">Signature materials</h3>
                <div className="flex flex-wrap gap-1.5">
                  {selected.materials.map((m) => (
                    <Badge key={m} variant="secondary">
                      {m}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </Container>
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
        "focus-ring rounded-full border px-3 py-1 text-xs font-medium capitalize transition-colors",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border text-muted-foreground hover:bg-surface-muted hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}
