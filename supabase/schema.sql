-- Crealo database schema
-- Private creator content is stored in each visitor's browser (localStorage).
-- The browser's public Supabase key must not access private creator-content tables.
-- Supabase Data API access is controlled by BOTH GRANTs and RLS.

-- New public-schema tables and sequences are not automatically exposed to browser roles.
alter default privileges for role postgres in schema public
  revoke all on tables from anon, authenticated, service_role;
alter default privileges for role postgres in schema public
  revoke all on sequences from anon, authenticated, service_role;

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

-- Remove every old policy from these tables, including policies added by earlier iterations.
-- Private tables intentionally have no policies for browser roles.
do $$
declare
  policy_row record;
begin
  for policy_row in
    select schemaname, tablename, policyname
    from pg_policies
    where schemaname = 'public'
      and tablename in ('content_plans', 'saved_snippets', 'bio_profiles', 'content_ideas', 'contact_messages')
  loop
    execute format(
      'drop policy if exists %I on %I.%I',
      policy_row.policyname,
      policy_row.schemaname,
      policy_row.tablename
    );
  end loop;
end
$$;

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
