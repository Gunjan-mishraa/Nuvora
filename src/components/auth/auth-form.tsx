"use client";

import { cloneElement, useEffect, useId, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2 } from "lucide-react";
import { useAuthStore, type AuthResult } from "@/lib/store/auth-store";
import { isSupabaseConfigured } from "@/lib/supabase";
import { Logo } from "@/components/logo";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

type Mode = "login" | "register";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const COPY: Record<Mode, { title: string; subtitle: string; submit: string }> = {
  login: {
    title: "Welcome back",
    subtitle: "Log in to pick up where you left off.",
    submit: "Log in",
  },
  register: {
    title: "Create your account",
    subtitle: "Start designing spaces in minutes.",
    submit: "Create account",
  },
};

/** Where to go after signing in: `?next=/path` (same-site only), else the editor. */
function nextPath() {
  if (typeof window === "undefined") return "/editor";
  const next = new URLSearchParams(window.location.search).get("next");
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/editor";
}

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const ready = useAuthStore((s) => s.ready);
  const login = useAuthStore((s) => s.login);
  const register = useAuthStore((s) => s.register);

  const needsName = mode === "register";

  const [values, setValues] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Already signed in? Skip the login / sign-up form.
  useEffect(() => {
    if (ready && user) {
      router.replace(nextPath());
    }
  }, [ready, user, mode, router]);

  const set = (key: keyof typeof values) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setValues((v) => ({ ...v, [key]: e.target.value }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (needsName && values.name.trim().length < 2) next.name = "Please enter your name.";
    if (!EMAIL_RE.test(values.email.trim())) {
      next.email = "Enter a valid email address.";
    }
    if (values.password.length < 6) {
      next.password = "Password must be at least 6 characters.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSuccess(null);
    if (!validate()) return;

    const email = values.email.trim();
    setLoading(true);
    let result: AuthResult;
    try {
      result =
        mode === "register"
          ? await register(values.name.trim(), email, values.password)
          : await login(email, values.password);
    } catch {
      result = { ok: false, error: "Couldn't reach the server. Please try again." };
    }
    setLoading(false);

    if (!result.ok) {
      setFormError(result.error ?? "Something went wrong. Please try again.");
    } else if (result.message) {
      // e.g. "check your email" — stay on the page and show it.
      setSuccess(result.message);
      setValues((v) => ({ ...v, password: "" }));
    } else {
      router.push(nextPath());
    }
  };

  const copy = COPY[mode];

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-md flex-col justify-center px-4 py-12">
      <div className="mb-8 flex flex-col items-center text-center">
        <Logo />
        <h1 className="mt-6 font-display text-2xl font-semibold tracking-tight">{copy.title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{copy.subtitle}</p>
      </div>

        <form onSubmit={onSubmit} noValidate className="space-y-4">
          {needsName && (
            <Field label="Name" error={errors.name}>
              <Input
                type="text"
                autoComplete="name"
                value={values.name}
                onChange={set("name")}
                placeholder="Alex Rivera"
                aria-invalid={!!errors.name}
              />
            </Field>
          )}

          <Field label="Email" error={errors.email}>
            <Input
              type="email"
              autoComplete="email"
              value={values.email}
              onChange={set("email")}
              placeholder="you@example.com"
              aria-invalid={!!errors.email}
            />
          </Field>

          <Field label="Password" error={errors.password}>
            <Input
              type="password"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              value={values.password}
              onChange={set("password")}
              placeholder="••••••••"
              aria-invalid={!!errors.password}
            />
          </Field>

          {formError && (
            <p
              role="alert"
              className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              {formError}
            </p>
          )}

          {success && (
            <p
              role="status"
              className="flex gap-2 rounded-lg bg-primary/10 px-3 py-2 text-sm text-foreground"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              {success}
            </p>
          )}

          <Button type="submit" size="lg" className="w-full" disabled={loading}>
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {copy.submit}
          </Button>
        </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        {mode === "register" ? (
          <>
            Already have an account? <AuthLink href="/login">Log in</AuthLink>
          </>
        ) : (
          <>
            New to Nuvora? <AuthLink href="/register">Create an account</AuthLink>
          </>
        )}
      </p>

      {!isSupabaseConfigured && (
        <p className="mt-8 text-center text-xs text-muted-foreground">
          Demo mode — Supabase isn&apos;t configured, so no real account is created and
          credentials stay in this browser.
        </p>
      )}
    </div>
  );
}

function AuthLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="font-medium text-primary hover:underline">
      {children}
    </Link>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactElement<{ id?: string }>;
}) {
  const id = useId();
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label htmlFor={id} className="text-sm font-medium">
          {label}
        </label>
      </div>
      {cloneElement(children, { id })}
      {error && <span className="block text-xs text-destructive">{error}</span>}
    </div>
  );
}
