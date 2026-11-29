-- Run this once in Supabase: Dashboard → SQL Editor → New query → paste → Run.

create table if not exists public.designs (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name        text not null default 'Untitled room',
  data        jsonb not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists designs_user_updated_idx
  on public.designs (user_id, updated_at desc);

-- Newer Supabase projects don't auto-grant table access to the API roles.
-- Only signed-in users get access; RLS below limits them to their own rows.
grant select, insert, update, delete on public.designs to authenticated;

-- Row Level Security: each user can only see and change their own designs.
alter table public.designs enable row level security;

drop policy if exists "users manage their own designs" on public.designs;
create policy "users manage their own designs"
  on public.designs for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ------------------------------------------------------------------
-- Workspaces: the room currently open in each account's editor.
-- One row per user, auto-saved by the app (src/lib/workspace.ts).
-- ------------------------------------------------------------------
create table if not exists public.workspaces (
  user_id     uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  data        jsonb not null,
  updated_at  timestamptz not null default now()
);

grant select, insert, update, delete on public.workspaces to authenticated;

alter table public.workspaces enable row level security;

drop policy if exists "users manage their own workspace" on public.workspaces;
create policy "users manage their own workspace"
  on public.workspaces for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
