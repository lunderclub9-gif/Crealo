/*
# Create Crealo creator workspace tables

1. New Tables
- `content_plans`: scheduled/drafted content items (title, platform, format, status, scheduled_date, notes, owner_id).
- `saved_snippets`: saved hooks, captions, and hashtag sets (kind, platform, title, content, lang, owner_id).
- `bio_profiles`: link-in-bio profile drafts (slug, display_name, handle, bio, links jsonb).
- `contact_messages`: contact form submissions (name, email, subject, message, lang).

2. Modified Tables
- None (fresh database).

3. Security
- RLS enabled on all four tables.
- Crealo has NO sign-in: it is a single-tenant free workspace where each browser uses its own
  workspace id. All policies therefore target `anon, authenticated` and are intentionally
  open (`USING (true)`), matching the product design of a shared public toolkit.
- `contact_messages` allows anonymous INSERT only; reads are blocked by policy.
- Explicit GRANTs for anon + authenticated covering exactly the operations the app performs.

4. Notes
- Tables mirror the schema documented in supabase/schema.sql so the app code works unchanged.
- No auth.uid() usage: the app does not use Supabase Auth.
*/

create extension if not exists "pgcrypto";

create table if not exists public.content_plans (
  id uuid primary key default gen_random_uuid(),
  owner_id text not null default 'public-workspace',
  title text not null check (char_length(title) between 1 and 200),
  platform text not null check (platform in ('youtube', 'tiktok', 'instagram', 'x', 'linkedin')),
  format text not null default 'video',
  status text not null default 'idea' check (status in ('idea', 'draft', 'scheduled', 'published')),
  scheduled_date date not null default current_date,
  notes text default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_content_plans_owner_date
  on public.content_plans (owner_id, scheduled_date asc);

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

create table if not exists public.bio_profiles (
  id uuid primary key default gen_random_uuid(),
  owner_id text not null default 'public-workspace',
  slug text unique not null,
  display_name text not null,
  handle text not null,
  bio text default '',
  links jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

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
alter table public.contact_messages enable row level security;

-- Intentionally open single-tenant workspace policies (no sign-in in this product).
drop policy if exists "Public workspace read plans" on public.content_plans;
create policy "Public workspace read plans"
  on public.content_plans for select to anon, authenticated using (true);
drop policy if exists "Public workspace insert plans" on public.content_plans;
create policy "Public workspace insert plans"
  on public.content_plans for insert to anon, authenticated with check (true);
drop policy if exists "Public workspace update plans" on public.content_plans;
create policy "Public workspace update plans"
  on public.content_plans for update to anon, authenticated using (true) with check (true);
drop policy if exists "Public workspace delete plans" on public.content_plans;
create policy "Public workspace delete plans"
  on public.content_plans for delete to anon, authenticated using (true);

drop policy if exists "Public workspace read snippets" on public.saved_snippets;
create policy "Public workspace read snippets"
  on public.saved_snippets for select to anon, authenticated using (true);
drop policy if exists "Public workspace insert snippets" on public.saved_snippets;
create policy "Public workspace insert snippets"
  on public.saved_snippets for insert to anon, authenticated with check (true);
drop policy if exists "Public workspace update snippets" on public.saved_snippets;
create policy "Public workspace update snippets"
  on public.saved_snippets for update to anon, authenticated using (true) with check (true);
drop policy if exists "Public workspace delete snippets" on public.saved_snippets;
create policy "Public workspace delete snippets"
  on public.saved_snippets for delete to anon, authenticated using (true);

drop policy if exists "Public read bio profiles" on public.bio_profiles;
create policy "Public read bio profiles"
  on public.bio_profiles for select to anon, authenticated using (true);
drop policy if exists "Public insert bio profiles" on public.bio_profiles;
create policy "Public insert bio profiles"
  on public.bio_profiles for insert to anon, authenticated with check (true);
drop policy if exists "Public update bio profiles" on public.bio_profiles;
create policy "Public update bio profiles"
  on public.bio_profiles for update to anon, authenticated using (true) with check (true);
drop policy if exists "Public delete bio profiles" on public.bio_profiles;
create policy "Public delete bio profiles"
  on public.bio_profiles for delete to anon, authenticated using (true);

drop policy if exists "Anyone can submit contact message" on public.contact_messages;
create policy "Anyone can submit contact message"
  on public.contact_messages for insert to anon, authenticated with check (true);

grant select, insert, update, delete on public.content_plans to anon, authenticated;
grant select, insert, update, delete on public.saved_snippets to anon, authenticated;
grant select, insert, update, delete on public.bio_profiles to anon, authenticated;