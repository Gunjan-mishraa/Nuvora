"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { FolderOpen, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { useAuthStore } from "@/lib/store/auth-store";
import { isSupabaseConfigured } from "@/lib/supabase";
import {
  deleteDesign,
  listDesigns,
  loadDesign,
  saveDesign,
  type SavedDesign,
} from "@/lib/designs";

/** Toolbar button + modal for saving/loading designs in the cloud (Supabase). */
export function DesignsPanel() {
  const user = useAuthStore((s) => s.user);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("My room");
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [designs, setDesigns] = useState<SavedDesign[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(null);

  const refresh = useCallback(async () => {
    const res = await listDesigns();
    if (res.ok) setDesigns(res.data);
    else setMessage({ text: res.error, error: true });
  }, []);

  const openPanel = () => {
    setOpen(true);
    if (user && isSupabaseConfigured) void refresh();
  };

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setMessage(null);
    try {
      await fn();
    } finally {
      setBusy(false);
    }
  };

  const save = (asNew: boolean) =>
    run(async () => {
      const res = await saveDesign(name, asNew ? null : currentId);
      if (!res.ok) return setMessage({ text: res.error, error: true });
      setCurrentId(res.data);
      setMessage({ text: "Saved ✓" });
      await refresh();
    });

  const load = (d: SavedDesign) =>
    run(async () => {
      const res = await loadDesign(d.id);
      if (!res.ok) return setMessage({ text: res.error, error: true });
      setCurrentId(d.id);
      setName(res.data);
      setMessage({ text: `Loaded “${res.data}”` });
    });

  const remove = (d: SavedDesign) =>
    run(async () => {
      if (!confirm(`Delete “${d.name}”?`)) return;
      const res = await deleteDesign(d.id);
      if (!res.ok) return setMessage({ text: res.error, error: true });
      if (currentId === d.id) setCurrentId(null);
      await refresh();
    });

  return (
    <>
      <Button size="sm" variant="outline" onClick={openPanel} aria-label="My designs">
        <FolderOpen className="h-4 w-4" /> <span className="hidden sm:inline">My designs</span>
      </Button>

      <Modal open={open} onClose={() => setOpen(false)} label="My designs" className="max-w-lg">
        <div className="space-y-5 p-6">
          <div>
            <h2 className="font-display text-xl font-semibold">My designs</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Save your room to your account and open it on any device.
            </p>
          </div>

          {!isSupabaseConfigured ? (
            <p className="rounded-lg bg-surface-muted p-3 text-sm text-muted-foreground">
              Cloud saving is off because the Supabase keys aren&apos;t set. Your design is still
              auto-saved in this browser.
            </p>
          ) : !user ? (
            <p className="rounded-lg bg-surface-muted p-3 text-sm">
              Please{" "}
              <Link href="/login" className="font-medium text-primary underline">
                log in
              </Link>{" "}
              to save and load designs.
            </p>
          ) : (
            <>
              <div className="space-y-2">
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={80}
                  placeholder="Design name"
                  aria-label="Design name"
                />
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => save(false)} disabled={busy}>
                    {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                    {currentId ? "Update saved design" : "Save design"}
                  </Button>
                  {currentId && (
                    <Button size="sm" variant="outline" onClick={() => save(true)} disabled={busy}>
                      Save as new
                    </Button>
                  )}
                </div>
                {message && (
                  <p
                    role="status"
                    className={message.error ? "text-sm text-destructive" : "text-sm text-muted-foreground"}
                  >
                    {message.text}
                  </p>
                )}
              </div>

              <div>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Saved designs
                </h3>
                {designs.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Nothing saved yet.</p>
                ) : (
                  <ul className="divide-y divide-border rounded-lg border border-border">
                    {designs.map((d) => (
                      <li key={d.id} className="flex items-center justify-between gap-3 p-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">{d.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(d.updated_at).toLocaleString()}
                          </p>
                        </div>
                        <div className="flex shrink-0 gap-1.5">
                          <Button size="sm" variant="outline" onClick={() => load(d)} disabled={busy}>
                            Open
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => remove(d)}
                            disabled={busy}
                            aria-label={`Delete ${d.name}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          )}
        </div>
      </Modal>
    </>
  );
}
