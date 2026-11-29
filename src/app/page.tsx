import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Reveal } from "@/components/motion/reveal";
import { NAV_ITEMS } from "@/lib/nav";
import { THEMES } from "@/lib/data/themes";

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-wash">
        <Container className="flex flex-col items-center gap-6 py-20 text-center sm:py-28">
          <Reveal>
            <Badge className="gap-1.5">
              <Sparkles className="h-3.5 w-3.5" />
              AI-powered interior design
            </Badge>
          </Reveal>
          <Reveal delay={0.05}>
            <h1 className="max-w-3xl font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
              Design a room you&apos;ll love,{" "}
              <span className="text-primary">before you move a thing.</span>
            </h1>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="max-w-xl text-base text-muted-foreground sm:text-lg">
              Nuvora blends a drag-and-drop 3D room editor, curated style
              palettes, an AI design assistant, and a budget planner — all in
              one calm, beautiful workspace.
            </p>
          </Reveal>
          <Reveal delay={0.15}>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Button asChild size="lg">
                <Link href="/editor">
                  Start designing
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/chat">Ask the AI assistant</Link>
              </Button>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* Feature grid */}
      <section className="py-20 sm:py-24">
        <Container>
          <Reveal className="mx-auto mb-12 max-w-2xl text-center">
            <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              Everything you need to plan a space
            </h2>
            <p className="mt-3 text-muted-foreground">
              Five tools that work together, from first idea to final budget.
            </p>
          </Reveal>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {NAV_ITEMS.map((item, i) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.href} delay={i * 0.05}>
                  <Link
                    href={item.href}
                    className="focus-ring group flex h-full flex-col gap-4 rounded-lg border border-border bg-surface p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <span className="grid h-12 w-12 place-items-center rounded-lg bg-primary/10 text-primary">
                      <Icon className="h-6 w-6" />
                    </span>
                    <div>
                      <h3 className="font-display text-lg font-semibold">
                        {item.label}
                      </h3>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {item.description}
                      </p>
                    </div>
                    <span className="mt-auto inline-flex items-center gap-1 text-sm font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
                      Explore <ArrowRight className="h-4 w-4" />
                    </span>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </Container>
      </section>

      {/* Style themes strip */}
      <section className="border-y border-border bg-surface-muted/40 py-20 sm:py-24">
        <Container>
          <Reveal className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-xl">
              <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                Find your style
              </h2>
              <p className="mt-3 text-muted-foreground">
                From Scandinavian calm to Bohemian layers — start from a curated
                theme and make it yours.
              </p>
            </div>
            <Button asChild variant="outline">
              <Link href="/palettes">
                Browse all themes <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </Reveal>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {THEMES.slice(0, 4).map((theme, i) => (
              <Reveal key={theme.slug} delay={i * 0.05}>
                <Link
                  href={`/palettes?theme=${theme.slug}`}
                  className="focus-ring group block overflow-hidden rounded-lg border border-border bg-surface shadow-sm"
                >
                  <div className="flex h-24">
                    {theme.palette.map((color) => (
                      <div
                        key={color}
                        className="flex-1 transition-transform duration-300 group-hover:scale-y-105"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                  <div className="p-4">
                    <h3 className="font-display font-semibold">{theme.name}</h3>
                    <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                      {theme.tagline}
                    </p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* CTA */}
      <section className="py-20 sm:py-24">
        <Container>
          <Reveal>
            <div className="bg-wash relative overflow-hidden rounded-2xl border border-border p-10 text-center sm:p-16">
              <h2 className="mx-auto max-w-2xl font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                Ready to reimagine your space?
              </h2>
              <p className="mx-auto mt-3 max-w-lg text-muted-foreground">
                Create a free account to save designs, revisit chats, and pick
                up right where you left off.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <Button asChild size="lg">
                  <Link href="/register">
                    Get started free <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="/gallery">See inspiration</Link>
                </Button>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
