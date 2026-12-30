import type { Platform } from '../types';

export const ASSETS = {
  heroStudio: '/src/assets/images/hero_creator_studio_1798662726528.jpg',
  creatorAvatar: '/src/assets/images/creator_portrait_preview_1798662726487.jpg',
  thumbnailSample: '/src/assets/images/thumbnail_sample_preview_1798662727461.jpg',
} as const;

export const PLATFORM_LABELS: Record<Platform, string> = {
  youtube: 'YouTube',
  tiktok: 'TikTok',
  instagram: 'Instagram',
  x: 'X (Twitter)',
  linkedin: 'LinkedIn',
};

export const PLATFORM_CHAR_LIMITS: Record<
  Platform,
  { name: string; labelEn: string; labelFr: string; limit: number }[]
> = {
  youtube: [
    { name: 'yt_title', labelEn: 'Video Title', labelFr: 'Titre vidéo', limit: 100 },
    { name: 'yt_title_ideal', labelEn: 'Title (Search Ideal)', labelFr: 'Titre (Idéal SEO)', limit: 60 },
    { name: 'yt_desc', labelEn: 'Description', labelFr: 'Description', limit: 5000 },
  ],
  tiktok: [
    { name: 'tt_bio', labelEn: 'Profile Bio', labelFr: 'Bio profil', limit: 80 },
    { name: 'tt_caption', labelEn: 'Video Caption', labelFr: 'Légende vidéo', limit: 4000 },
  ],
  instagram: [
    { name: 'ig_bio', labelEn: 'Profile Bio', labelFr: 'Bio profil', limit: 150 },
    { name: 'ig_caption', labelEn: 'Post Caption', labelFr: 'Légende post', limit: 2200 },
    { name: 'ig_fold', labelEn: 'Before "More"', labelFr: 'Avant « Plus »', limit: 125 },
  ],
  x: [
    { name: 'x_post', labelEn: 'Standard Post', labelFr: 'Post standard', limit: 280 },
    { name: 'x_bio', labelEn: 'Profile Bio', labelFr: 'Bio profil', limit: 160 },
  ],
  linkedin: [
    { name: 'li_headline', labelEn: 'Headline', labelFr: 'Titre profil', limit: 220 },
    { name: 'li_post', labelEn: 'Post Limit', labelFr: 'Limite de post', limit: 3000 },
    { name: 'li_fold', labelEn: 'Before "See more"', labelFr: 'Avant « Voir plus »', limit: 140 },
  ],
};

export const HASHTAG_LIMITS: Record<Platform, { optimal: number; max: number }> = {
  youtube: { optimal: 5, max: 15 },
  tiktok: { optimal: 5, max: 8 },
  instagram: { optimal: 12, max: 30 },
  x: { optimal: 2, max: 3 },
  linkedin: { optimal: 4, max: 5 },
};

export const SUPABASE_SQL_SNIPPET = `-- Crealo — Supabase PostgreSQL Schema
-- Paste into: Supabase Dashboard > SQL Editor > New Query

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

create table if not exists public.bio_profiles (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  display_name text not null,
  handle text not null,
  bio text default '',
  links jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text not null default 'General',
  message text not null,
  lang text not null default 'en',
  created_at timestamptz not null default now()
);

alter table public.content_plans enable row level security;
alter table public.saved_snippets enable row level security;
alter table public.bio_profiles enable row level security;
alter table public.contact_messages enable row level security;

create policy "Plans select" on public.content_plans for select using (true);
create policy "Plans insert" on public.content_plans for insert with check (true);
create policy "Plans update" on public.content_plans for update using (true);
create policy "Plans delete" on public.content_plans for delete using (true);

create policy "Snippets select" on public.saved_snippets for select using (true);
create policy "Snippets insert" on public.saved_snippets for insert with check (true);
create policy "Snippets delete" on public.saved_snippets for delete using (true);

create policy "Bio select" on public.bio_profiles for select using (true);
create policy "Bio insert" on public.bio_profiles for insert with check (true);
create policy "Bio update" on public.bio_profiles for update using (true);

create policy "Contact insert" on public.contact_messages for insert with check (true);`;

export const ENV_VARS_SNIPPET = `# Supabase Database (Project Settings > API)
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Google AdSense Publisher & Slot IDs
VITE_ADSENSE_CLIENT_ID=ca-pub-8512268661537248
VITE_ADSENSE_SLOT_TOP=YOUR_TOP_SLOT_ID
VITE_ADSENSE_SLOT_INFEED=YOUR_INFEED_SLOT_ID
VITE_ADSENSE_SLOT_SIDEBAR=YOUR_SIDEBAR_SLOT_ID
VITE_ADSENSE_SLOT_BOTTOM=YOUR_BOTTOM_SLOT_ID # Optional; falls back to INFEED when unset`;

export const VERCEL_CONFIG_SNIPPET = `{
  "framework": "vite",
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "rewrites": [
    {
      "source": "/((?!api/|assets/|ads\\\\.txt|robots\\\\.txt|sitemap\\\\.xml).*)",
      "destination": "/index.html"
    }
  ]
}`;

export const ADS_TXT_SNIPPET = `google.com, pub-8512268661537248, DIRECT, f08c47fec0942fa0`;
