# Nuvora — AI Interior Design Studio

Design, visualize, and budget interiors in the browser. Nuvora bundles a
drag-and-drop 2D/3D room editor, curated style palettes, an inspiration gallery,
a budget planner, and a design-assistant chat into one workspace.

Built with Next.js 16 (App Router), React 19, Tailwind CSS v4, Zustand, and
react-three-fiber.

> **Works with or without a backend.** With no env vars it runs as an offline demo
> (mock auth, rule-based assistant, data in `localStorage`). Add the keys in
> [DEPLOY.md](DEPLOY.md) to switch on a real AI assistant (free via Groq or Gemini)
> (`/api/chat`), Supabase login, and cloud-saved designs. Every one of those pieces sits behind a small interface so it
> can be swapped for a real service without touching the UI — see
> [Going live](#going-live).

---

## Quick start

**Requirements:** Node.js 20.9+ (required by Next.js 16) and npm.

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

No environment variables are needed to run the app — see
[Environment variables](#environment-variables) for why, and how to add one when
you need it.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server (Turbopack) on port 3000 |
| `npm run build` | Production build |
| `npm start` | Serve the production build (run `build` first) |
| `npm run lint` | ESLint via `eslint-config-next` (see [Linting](#linting)) |

`npm run build`, `npx tsc --noEmit` and `npm run lint` all pass cleanly.

---

## Features

### Room Editor — [/editor](src/app/editor/page.tsx)
A 2D top-down canvas and a real WebGL 3D view over the **same store**, so an edit
in one view shows up instantly in the other.

- Drag furniture from the palette onto the canvas (HTML5 drag-and-drop), or tap
  an item to drop it in the centre.
- Drag placed items to reposition — in 2D via pointer events, in 3D via a
  raycast onto the floor plane.
- Rotate in 90° steps, recolor, delete; set room width/depth (200–1200 cm) and
  wall/floor colors from the inspector.
- Running cost total for everything in the room.
- The 3D scene ([room-scene.tsx](src/components/editor/room-scene.tsx)) is
  `dynamic()`-imported with `ssr: false`, so three.js stays out of the initial
  bundle until you open the 3D tab.
- Furniture is composed from primitives rather than loaded models
  ([furniture-models.tsx](src/components/editor/furniture-models.tsx)) — zero
  asset downloads.

### AI Design Assistant — [/chat](src/app/chat/page.tsx)
Streaming chat with token-by-token rendering, a stop button, suggestion chips,
and conversation persistence. Deep-linkable: `/chat?prompt=...` auto-sends on
load (the gallery links here).

### Palettes & Themes — [/palettes](src/app/palettes/page.tsx)
Twenty-one curated interior styles, each with a 5-color palette (ordered light → dark),
tagline, description, tags, and signature materials. Free-text search across
name/tagline/tags/materials, tag filter chips, and a detail modal where clicking
a swatch copies its hex. Deep-linkable via `/palettes?theme=<slug>`.

### Inspiration Gallery — [/gallery](src/app/gallery/page.tsx)
Twelve room concepts in a CSS-columns masonry layout with animated category
filtering and a lightbox. Each card shows a **real photo from
[Pexels](https://www.pexels.com/license/)** (free to use, attribution optional —
the lightbox credits the photographer anyway). The item's CSS gradient shows
while the photo loads and stays as the fallback if it can't be fetched.
To swap a photo, open it on pexels.com, copy the number at the end of its URL
and set `photo.id` in [gallery.ts](src/lib/data/gallery.ts).

### Budget Planner — [/budget](src/app/budget/page.tsx)
Editable line items (name, category, qty, unit price), a budget ceiling, a
category donut chart, a progress bar, and an over/under readout that flips to a
destructive color when you exceed the limit. Currency is formatted as INR with
Indian lakh/crore digit grouping.

### Auth — [/login](src/app/login/page.tsx) · [/register](src/app/register/page.tsx)
Client-side validated forms wired to a mock store. Any valid-looking email and a
6+ character password will "sign you in" and redirect to the editor. **No
credentials leave the browser and no account is created.**

### Throughout
- **Light/dark theme** via `next-themes`, defaulting to system preference, with
  every color defined as an HSL token in [globals.css](src/app/globals.css) so
  both modes stay consistent.
- **Motion** via framer-motion — scroll reveals, layout-animated nav underline,
  modal transitions.
- Custom UI primitives (`Button`, `Input`, `Card`, `Badge`, `Modal`, `Slot`) —
  no component library dependency.

---

## Project structure

```
src/
├── app/                        # App Router pages (one folder per route)
│   ├── layout.tsx              # Root layout: fonts, theme provider, header/footer
│   ├── globals.css             # Design tokens + Tailwind v4 theme mapping
│   └── {budget,chat,editor,gallery,login,palettes,register}/page.tsx
├── components/
│   ├── auth/                   # AuthForm, AccountMenu
│   ├── budget/                 # BudgetPlanner, DonutChart (hand-rolled SVG)
│   ├── chat/                   # ChatInterface
│   ├── editor/                 # Workspace, 2D canvas, 3D scene, palette, inspector
│   ├── gallery/                # GalleryGrid + lightbox
│   ├── layout/                 # SiteHeader, SiteFooter, PageHeader
│   ├── motion/                 # Reveal
│   ├── palettes/               # PalettesExplorer, Swatch
│   └── ui/                     # Button, Input, Card, Badge, Modal, Container, Slot
└── lib/
    ├── ai/                     # Provider interface + mock implementation
    ├── data/                   # Static seed data (themes, furniture, gallery, heights)
    ├── store/                  # Zustand stores (auth, editor, budget, chat)
    ├── nav.ts                  # Shared nav config (header, mobile menu, footer, home)
    └── utils.ts                # cn() class merger, formatCurrency()
```

`@/*` is aliased to `./src/*` (see [tsconfig.json](tsconfig.json)).

### State management

Four Zustand stores, each persisted to `localStorage`:

| Store | Key | Notes |
| --- | --- | --- |
| [editor-store.ts](src/lib/store/editor-store.ts) | `nuvora-editor` | Room size, colors, placed items. `partialize` drops transient selection. |
| [budget-store.ts](src/lib/store/budget-store.ts) | `nuvora-budget` | Budget limit + line items, seeded with 5 example rows. |
| [chat-store.ts](src/lib/store/chat-store.ts) | `nuvora-chat` | Message history only; `isStreaming` is not persisted. |
| [auth-store.ts](src/lib/store/auth-store.ts) | `nuvora-auth` | Mock user object. |

To reset any of them, clear the matching key from `localStorage` (DevTools →
Application → Local Storage).

Because state is persisted client-side, components that render from it guard
against hydration mismatch by waiting for mount — see
[account-menu.tsx:35](src/components/auth/account-menu.tsx#L35) and
[theme-toggle.tsx:27](src/components/theme-toggle.tsx#L27).

### Design tokens

Colors are raw HSL channels on `:root` and `.dark`, then mapped into Tailwind v4
through `@theme inline`. Composing alpha works via `hsl(var(--primary) / 0.1)`,
and utilities like `bg-primary/10` work as usual. To retheme the app, edit the
token block at the top of [globals.css](src/app/globals.css) — nothing else needs
to change.

---

## Environment variables

**Env vars are optional** — see [DEPLOY.md](DEPLOY.md) and `.env.example`. (The paragraph below describes the original demo-only build.) There is no `process.env`
usage anywhere in `src/`, no API routes, and no external services — so
`npm run dev` works on a fresh clone with no setup. You only need an env file
once you add something requiring a secret or a per-environment URL.

### Creating one

Create a file named `.env.local` in the project root, next to `package.json`.
Next.js loads it automatically, and [.gitignore](.gitignore) already excludes
`.env*`, so it will never be committed.

From the project root in bash:

```bash
touch .env.local
```

In PowerShell:

```powershell
New-Item -ItemType File .env.local
```

Or create a new text file in Explorer named exactly `.env.local` — no `.txt`
extension. Turn on "File name extensions" in Explorer's View menu if one is
hidden.

Then add `KEY=value` lines, one per line:

```ini
# .env.local

# Server-only — never exposed to the browser.
ANTHROPIC_API_KEY=your-key-here

# Exposed to the browser. Anything NEXT_PUBLIC_* is inlined into the
# JavaScript bundle at build time — never put a secret here.
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

**Restart the dev server after editing the file.** Env values are read at
startup, not on hot reload.

### The rules that matter

- **`NEXT_PUBLIC_` prefix means public.** Only variables with that prefix are
  readable in client components (anything with `"use client"` — which is most of
  this app). They get baked into the bundle at build time and are visible to
  anyone who opens DevTools. Everything else is server-only, available in server
  components, route handlers, and `next.config.ts`.
- Read them as `process.env.MY_VAR` with the **full literal name**. Next.js
  inlines these at build time, so `process.env[someVariable]` does not work.
- **No quotes needed** for simple values. Use double quotes only if the value
  contains spaces, `#`, or newlines.
- Load order, highest priority first: `.env.local` → `.env.development` /
  `.env.production` → `.env`. `.env.local` is **not** loaded when
  `NODE_ENV=test`.
- Commit a `.env.example` listing the *keys* with dummy values so teammates know
  what to fill in. Keep the real `.env.local` local.
- On Vercel, Netlify, or similar, `.env.local` is not uploaded — set the same
  keys in that project's environment-variables dashboard.

### Where they would plug into this project

The three demo subsystems each expose a single swap point:

| To make real | Edit | Likely vars |
| --- | --- | --- |
| AI assistant | [`getChatProvider()`](src/lib/ai/index.ts#L11) | `ANTHROPIC_API_KEY` or similar (server-only) |
| Auth | [`login` / `register`](src/lib/store/auth-store.ts#L35) | `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, provider IDs/secrets |
| Persistence | The Zustand stores | `DATABASE_URL` |

---

## Going live

Each demo piece was written to be replaced in one place:

**AI assistant.** [`DesignChatProvider`](src/lib/ai/types.ts#L13) is the whole
contract: a `name`, an `isLive` flag, and `streamReply(history, signal)` that
yields text chunks. Add a provider that POSTs to a new `app/api/chat/route.ts`
(which talks to the model server-side, keeping the key off the client), then
return it from [`getChatProvider()`](src/lib/ai/index.ts#L11) — conditionally, if
you want the mock as a fallback.
[`ChatInterface`](src/components/chat/chat-interface.tsx) needs no changes; it
already handles streaming and abort.

**Auth.** Replace the bodies of `login` and `register` in
[auth-store.ts](src/lib/store/auth-store.ts) with real calls (NextAuth, Firebase,
your own API). They already return `{ ok, error? }`, which is all the form
consumes. For genuine route protection you will also need middleware or
server-side session checks — the current mock is client-side only and protects
nothing.

**Gallery images.** Add a `src` field to `GalleryItem` in
[gallery.ts](src/lib/data/gallery.ts) and render `next/image` in place of the
gradient div. Keep `gradient` as the placeholder shown while images load.

**Saved designs.** The editor store is already a clean serializable snapshot —
POST `{ roomWidth, roomDepth, wallColor, floorColor, items }` to your API and
hydrate the store on load.

---

## 3D planner fixes (changelog)

- **Blank/black 3D view.** drei's `<SoftShadows>` patches three's shadow shader
  with `sampler2D` code, but three 0.185 uses `sampler2DShadow` for shadow maps,
  so the shader failed to compile. Removed; the scene uses
  `shadows="percentage"` instead.
- **3D tab crashing offline / behind blockers.** `<Environment preset="apartment">`
  downloaded an HDR from a public CDN at runtime. Replaced with a procedural
  `Lightformer` environment that needs no network.
- **No error handling.** `Room3DView` now wraps the scene in an error boundary
  with a friendly message and a retry button.
- **Dragging** keeps the grab offset (items no longer snap their centre to the
  cursor), and the cursor is handled with `useCursor`.
- **Lint** is clean: the three.js mutations go through `useThree().get()` and
  the mount guards use `useMounted()` (`useSyncExternalStore`).

## Themes & palettes

`src/lib/data/themes.ts` now holds 21 themes. In the editor's inspector, the
**Style theme** grid applies a theme's palette to walls, floor and furniture in
one click (`applyPalette` in the editor store).

## Notes and known limits

- **Everything is per-browser.** Clearing site data wipes designs, budgets, and
  chats. There is no sync between devices.
- **Auth protects nothing.** No route guards; every page is reachable while
  signed out. Treat it as a UI demo, not a security boundary.
- **Chat replies are canned.**
  [`MockDesignProvider`](src/lib/ai/mock-provider.ts) keyword-matches on rooms,
  styles, budget, and color terms. Reasonable answers, but not a model.
- The editor's clear-room action uses a native `confirm()` dialog.
- Furniture prices are illustrative INR figures for the budget demo.

## License

Private / unlicensed. Add a license before distributing.
