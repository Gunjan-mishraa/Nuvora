# Setup & deployment guide

The app works with **no setup** (offline demo mode). Add the keys below to turn on the
real AI chat, real login and cloud-saved designs.

## 1. Supabase (login + saved designs)
1. Create a free project at https://supabase.com (save the database password).
2. **SQL Editor → New query** → paste everything from `supabase/schema.sql` → **Run**.
3. **Project Settings → API** → copy the **Project URL** and the **anon public** key.
4. (Testing only) **Authentication → Providers → Email** → turn off "Confirm email" to skip
   the confirmation mail. Turn it back on for production.

## 2. Groq (AI chat) — free, no credit card
1. Sign in at https://console.groq.com (Google/GitHub login works).
2. **API Keys → Create API Key** → copy it into `GROQ_API_KEY`.

Prefer Google? Get a free key at https://aistudio.google.com/apikey and set `GEMINI_API_KEY`
instead. (`ANTHROPIC_API_KEY` still works too if you ever want paid Claude.)

## 3. Run locally
```bash
cp .env.example .env.local      # then fill in GROQ_API_KEY + the 2 Supabase values
npm install
npm run dev                     # http://localhost:3000
```
Restart `npm run dev` after any change to `.env.local`.

## 4. Push to GitHub
```bash
git init
git add .
git commit -m "Nuvora: real AI chat, Supabase auth and saved designs"
git branch -M main
git remote add origin https://github.com/<your-username>/<repo-name>.git
git push -u origin main
```
Create the empty repo first on github.com (no README/.gitignore). `.env.local` is git-ignored,
so your secrets are never uploaded — check `git status` shows no `.env.local` before pushing.

## 5. Deploy on Vercel
1. https://vercel.com → **Add New → Project** → import the GitHub repo.
2. Framework is detected as Next.js. Leave build settings as they are.
3. Open **Environment Variables** and add (for Production, Preview and Development):
   `GROQ_API_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. Click **Deploy**.
5. Back in Supabase: **Authentication → URL Configuration** → set **Site URL** to your Vercel
   URL (e.g. `https://your-app.vercel.app`) and add it to **Redirect URLs**.
6. If you change an env var later, **Redeploy** (NEXT_PUBLIC values are baked in at build time).

## Troubleshooting
| Symptom | Fix |
| --- | --- |
| Chat says "illustrative"/replies are canned | `GROQ_API_KEY` missing on that environment → add it and redeploy |
| "Cloud saving is off" in My designs | Supabase env vars missing → add and redeploy |
| "relation public.designs does not exist" | Run `supabase/schema.sql` in the SQL Editor |
| Sign-up says "Check your email" | Confirm email in your inbox, or disable confirmation for testing |
| Confirmation link opens localhost | Set the Supabase **Site URL** to your Vercel URL |
| Chat error "too quickly" | Built-in limit is 15 requests/minute per IP, or Groq's free quota was hit — wait a minute |
