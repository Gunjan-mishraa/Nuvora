"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, User as UserIcon } from "lucide-react";
import { useAuthStore } from "@/lib/store/auth-store";
import { Button } from "@/components/ui/button";
import { useMounted } from "@/lib/hooks/use-mounted";

/**
 * Renders auth actions in the header. Shows login/register buttons when signed
 * out, and an account dropdown when signed in. Reads from the persisted auth
 * store; guards against SSR/hydration mismatch by rendering after mount.
 */
export function AccountMenu() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  const mounted = useMounted();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  // Avoid a hydration flash: reserve nothing until we know auth state.
  if (!mounted) {
    return <div className="hidden h-9 w-40 sm:block" aria-hidden />;
  }

  if (!user) {
    return (
      <div className="hidden items-center gap-2 sm:flex">
        <Button asChild variant="ghost" size="sm">
          <Link href="/login">Log in</Link>
        </Button>
        <Button asChild size="sm">
          <Link href="/register">Get started</Link>
        </Button>
      </div>
    );
  }

  const initial = user.name.charAt(0).toUpperCase() || "U";

  return (
    <div ref={ref} className="relative hidden sm:block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="focus-ring flex items-center gap-2 rounded-full border border-border py-1 pl-1 pr-3 transition-colors hover:bg-surface-muted"
      >
        <span className="grid h-7 w-7 place-items-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
          {initial}
        </span>
        <span className="max-w-[8rem] truncate text-sm font-medium capitalize">
          {user.name}
        </span>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full mt-2 w-52 overflow-hidden rounded-xl border border-border bg-surface shadow-lg"
        >
          <div className="border-b border-border px-4 py-3">
            <p className="truncate text-sm font-medium capitalize">{user.name}</p>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          </div>
          <Link
            href="/editor"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 px-4 py-2.5 text-sm transition-colors hover:bg-surface-muted"
          >
            <UserIcon className="h-4 w-4" /> My workspace
          </Link>
          <button
            type="button"
            role="menuitem"
            onClick={async () => {
              setOpen(false);
              await logout();
              router.push("/");
            }}
            className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-destructive transition-colors hover:bg-destructive/10"
          >
            <LogOut className="h-4 w-4" /> Log out
          </button>
        </div>
      )}
    </div>
  );
}

/** Account actions for the mobile menu: login/register when signed out, else name + log out. */
export function MobileAccount() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const mounted = useMounted();

  if (!mounted) return null;

  if (!user) {
    return (
      <div className="mt-2 flex gap-2 border-t border-border pt-4">
        <Button asChild variant="outline" size="md" className="flex-1">
          <Link href="/login">Log in</Link>
        </Button>
        <Button asChild size="md" className="flex-1">
          <Link href="/register">Get started</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mt-2 flex items-center gap-3 border-t border-border pt-4">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
        {user.name.charAt(0).toUpperCase() || "U"}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium capitalize">{user.name}</span>
        <span className="block truncate text-xs text-muted-foreground">{user.email}</span>
      </span>
      <Button
        variant="outline"
        size="md"
        onClick={async () => {
          await logout();
          router.push("/");
        }}
      >
        <LogOut className="h-4 w-4" /> Log out
      </Button>
    </div>
  );
}
