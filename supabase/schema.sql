-- Crealo — Supabase PostgreSQL Schema
-- Run this script inside Supabase Dashboard > SQL Editor > New Query

create extension if not exists "pgcrypto";

-- 1. Content Calendar & Pipeline
create table if not exists public.content_plans (
  id uuid primary key default gen_random_uuid(),
  owner_id text not null default 'public-workspace',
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

-- 2. Saved Hooks, Captions & Hashtag Vault
create table if not exists public.saved_snippets (
  id uuid primary key default gen_random_uuid(),
  owner_id text not null default 'public-workspace',
  kind text not null check (kind in ('hook', 'caption', 'hashtag_set')),
  platform text not null check (platform in ('youtube', 'tiktok', 'instagram', 'x', 'linkedin')),
  title text not null check (char_length(title) between 1 and 120),
  content text not null,
  lang text not null default 'en' check (lang in ('en', 'fr')),
  created_at timestamptz not null default now()
);

create index if not exists idx_saved_snippets_owner_kind
  on public.saved_snippets (owner_id, kind, created_at desc);

-- 3. Saved Bio / Link-in-Bio Profiles
create table if not exists public.bio_profiles (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  display_name text not null,
  handle text not null,
  bio text default '',
  links jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- 4. Contact Form Submissions
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (position('@' in email) > 1),
  subject text not null default 'General',
  message text not null check (char_length(message) between 5 and 3000),
  lang text not null default 'en' check (lang in ('en', 'fr')),
  created_at timestamptz not null default now()
);

-- Enable Row Level Security (RLS) on every table
alter table public.content_plans enable row level security;
alter table public.saved_snippets enable row level security;
alter table public.bio_profiles enable row level security;
alter table public.contact_messages enable row level security;

-- Starter policies for an instant free public workspace (browser-scoped owner_id).
-- For production multi-user accounts, enable Supabase Auth and replace `true` with `auth.uid()::text = owner_id`.
create policy "Public workspace read plans"
  on public.content_plans for select using (true);
create policy "Public workspace insert plans"
  on public.content_plans for insert with check (true);
create policy "Public workspace update plans"
  on public.content_plans for update using (true);
create policy "Public workspace delete plans"
  on public.content_plans for delete using (true);

create policy "Public workspace read snippets"
  on public.saved_snippets for select using (true);
create policy "Public workspace insert snippets"
  on public.saved_snippets for insert with check (true);
create policy "Public workspace delete snippets"
  on public.saved_snippets for delete using (true);

create policy "Public read bio profiles"
  on public.bio_profiles for select using (true);
create policy "Public upsert bio profiles"
  on public.bio_profiles for insert with check (true);
create policy "Public update bio profiles"
  on public.bio_profiles for update using (true);

-- Contact messages: allow anyone to submit, block public reads
create policy "Anyone can submit contact message"
  on public.contact_messages for insert with check (true);
