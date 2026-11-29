"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useAuthStore } from "@/lib/store/auth-store";
import { Logo } from "@/components/logo";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

type Mode = "login" | "register";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const login = useAuthStore((s) => s.login);
  const register = useAuthStore((s) => s.register);

  const isRegister = mode === "register";
  const [values, setValues] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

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
    if (isRegister && values.name.trim().length < 2) {
      next.name = "Please enter your name.";
    }
    if (!EMAIL_RE.test(values.email)) {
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
    if (!validate()) return;

    setLoading(true);
    const result = isRegister
      ? await register(values.name.trim(), values.email.trim(), values.password)
      : await login(values.email.trim(), values.password);
    setLoading(false);

    if (result.ok) {
      router.push("/editor");
    } else {
      setFormError(result.error ?? "Something went wrong. Please try again.");
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-md flex-col justify-center px-4 py-12">
      <div className="mb-8 flex flex-col items-center text-center">
        <Logo />
        <h1 className="mt-6 font-display text-2xl font-semibold tracking-tight">
          {isRegister ? "Create your account" : "Welcome back"}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {isRegister
            ? "Start designing spaces in minutes."
            : "Log in to pick up where you left off."}
        </p>
      </div>

      <form onSubmit={onSubmit} noValidate className="space-y-4">
        {isRegister && (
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
            autoComplete={isRegister ? "new-password" : "current-password"}
            value={values.password}
            onChange={set("password")}
            placeholder="••••••••"
            aria-invalid={!!errors.password}
          />
        </Field>

        {formError && (
          <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {formError}
          </p>
        )}

        <Button type="submit" size="lg" className="w-full" disabled={loading}>
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {isRegister ? "Create account" : "Log in"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        {isRegister ? "Already have an account? " : "New to Nuvora? "}
        <Link
          href={isRegister ? "/login" : "/register"}
          className="font-medium text-primary hover:underline"
        >
          {isRegister ? "Log in" : "Create an account"}
        </Link>
      </p>

      <p className="mt-8 text-center text-xs text-muted-foreground">
        Demo authentication — no real account is created and credentials are not
        sent anywhere.
      </p>
    </div>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium">{label}</span>
      {children}
      {error && <span className="block text-xs text-destructive">{error}</span>}
    </label>
  );
}
