-- Crealo database schema
-- Private creator content is stored in each visitor's browser (localStorage).
-- The browser's public Supabase key must not access private creator-content tables.
-- Supabase Data API access is controlled by BOTH GRANTs and RLS.

create extension if not exists "pgcrypto";

create table if not exists public.content_plans (
  id uuid primary key default gen_random_uuid(),
  owner_id text not null,
  title text not null check (char_length(title) between 1 and 200),
  platform text not null check (platform in ('youtube', 'tiktok', 'instagram', 'x', 'linkedin')),
  format text not null default 'video',
  status text not null default 'idea' check (status in ('idea', 'draft', 'scheduled', 'published')),
  scheduled_date date not null default current_date,
  notes text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_content_plans_owner_date
  on public.content_plans (owner_id, scheduled_date asc);

create table if not exists public.saved_snippets (
  id uuid primary key default gen_random_uuid(),
  owner_id text not null,
  kind text not null check (kind in ('hook', 'caption', 'hashtag_set')),
  platform text not null check (platform in ('youtube', 'tiktok', 'instagram', 'x', 'linkedin')),
  title text not null check (char_length(title) between 1 and 120),
  content text not null,
  lang text not null default 'en' check (lang in ('en', 'fr')),
  created_at timestamptz not null default now()
);

create index if not exists idx_saved_snippets_owner_kind
  on public.saved_snippets (owner_id, kind, created_at desc);

create table if not exists public.bio_profiles (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  display_name text not null,
  handle text not null,
  bio text default '',
  links jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.content_ideas (
  id uuid primary key default gen_random_uuid(),
  owner_id text not null,
  title text not null check (char_length(title) between 1 and 160),
  category text not null default 'general',
  platform text not null check (platform in ('youtube', 'tiktok', 'instagram', 'x', 'linkedin')),
  notes text not null default '',
  is_favorite boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.content_ideas
  add column if not exists is_favorite boolean not null default false;

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (position('@' in email) > 1),
  subject text not null default 'General',
  message text not null check (char_length(message) between 5 and 3000),
  lang text not null default 'en' check (lang in ('en', 'fr')),
  created_at timestamptz not null default now()
);

alter table public.content_plans enable row level security;
alter table public.saved_snippets enable row level security;
alter table public.bio_profiles enable row level security;
alter table public.content_ideas enable row level security;
alter table public.contact_messages enable row level security;

-- Remove old permissive policies from previous public-workspace versions.
drop policy if exists "Public workspace read plans" on public.content_plans;
drop policy if exists "Public workspace insert plans" on public.content_plans;
drop policy if exists "Public workspace update plans" on public.content_plans;
drop policy if exists "Public workspace delete plans" on public.content_plans;
drop policy if exists "Plans select" on public.content_plans;
drop policy if exists "Plans insert" on public.content_plans;
drop policy if exists "Plans update" on public.content_plans;
drop policy if exists "Plans delete" on public.content_plans;

drop policy if exists "Public workspace read snippets" on public.saved_snippets;
drop policy if exists "Public workspace insert snippets" on public.saved_snippets;
drop policy if exists "Public workspace delete snippets" on public.saved_snippets;
drop policy if exists "Snippets select" on public.saved_snippets;
drop policy if exists "Snippets insert" on public.saved_snippets;
drop policy if exists "Snippets delete" on public.saved_snippets;

drop policy if exists "Public read bio profiles" on public.bio_profiles;
drop policy if exists "Public upsert bio profiles" on public.bio_profiles;
drop policy if exists "Public update bio profiles" on public.bio_profiles;
drop policy if exists "Bio select" on public.bio_profiles;
drop policy if exists "Bio insert" on public.bio_profiles;
drop policy if exists "Bio update" on public.bio_profiles;

drop policy if exists "Anyone can submit contact message" on public.contact_messages;

-- No browser role may access private creator data. Keep RLS enabled as defense in depth.
revoke all on table public.content_plans from public, anon, authenticated;
revoke all on table public.saved_snippets from public, anon, authenticated;
revoke all on table public.bio_profiles from public, anon, authenticated;
revoke all on table public.content_ideas from public, anon, authenticated;

-- The public contact form may submit only. It cannot read, update, or delete submissions.
revoke all on table public.contact_messages from public, anon, authenticated;
grant insert on table public.contact_messages to anon, authenticated;

create policy "Anyone can submit contact message"
  on public.contact_messages
  for insert
  to anon, authenticated
  with check (
    char_length(name) between 1 and 120
    and position('@' in email) > 1
    and char_length(message) between 5 and 3000
    and lang in ('en', 'fr')
  );
