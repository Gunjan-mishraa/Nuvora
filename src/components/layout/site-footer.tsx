import Link from "next/link";
import { NAV_ITEMS } from "@/lib/nav";
import { Logo } from "@/components/logo";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-surface-muted/40">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[1.5fr_1fr_1fr] lg:px-8">
        <div className="space-y-3">
          <Logo />
          <p className="max-w-sm text-sm text-muted-foreground">
            An AI-powered interior design studio. Plan rooms, explore styles,
            and bring your space to life — no CAD skills required.
          </p>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-semibold">Features</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="transition-colors hover:text-foreground"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-semibold">Account</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>
              <Link href="/login" className="transition-colors hover:text-foreground">
                Log in
              </Link>
            </li>
            <li>
              <Link
                href="/register"
                className="transition-colors hover:text-foreground"
              >
                Create account
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border py-6">
        <p className="mx-auto max-w-6xl px-4 text-center text-xs text-muted-foreground sm:px-6 lg:px-8">
          © {new Date().getFullYear()} Nuvora. Crafted for beautiful spaces.
        </p>
      </div>
    </footer>
  );
}
