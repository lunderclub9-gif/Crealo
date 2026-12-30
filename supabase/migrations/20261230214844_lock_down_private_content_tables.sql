/*
# Lock down anonymous access to private creator content

1. Purpose
- Crealo stores each visitor's plans, snippets, ideas, and bio drafts without
  accounts (browser-local storage in the app). The previous policies allowed
  ANY anonymous visitor to read, edit, and delete everyone's rows through the
  public Data API. This migration removes that exposure.

2. Security changes
- Drops the open ("USING (true)") policies on content_plans, saved_snippets,
  bio_profiles, and content_ideas.
- Revokes all anonymous and authenticated privileges on those four tables, so
  browser clients can no longer reach them at all. The service role used by
  trusted server code keeps full access (service_role bypasses RLS but still
  needs grants; it retains them via its ownership path).
- contact_messages keeps its INSERT-only policy: visitors can still submit the
  contact form, but nobody can read the submissions through the API.

3. Data safety
- No tables or columns are dropped; no rows are deleted. If accounts are added
  later, ownership-scoped policies can be re-created and the existing data is
  still there.

4. Application impact
- The app already falls back to browser storage; after this change the browser
  is the source of truth for private content, and the UI labels change from
  "Synced with Supabase" to local-storage wording.
*/

drop policy if exists "Public workspace read plans" on public.content_plans;
drop policy if exists "Public workspace insert plans" on public.content_plans;
drop policy if exists "Public workspace update plans" on public.content_plans;
drop policy if exists "Public workspace delete plans" on public.content_plans;

drop policy if exists "Public workspace read snippets" on public.saved_snippets;
drop policy if exists "Public workspace insert snippets" on public.saved_snippets;
drop policy if exists "Public workspace update snippets" on public.saved_snippets;
drop policy if exists "Public workspace delete snippets" on public.saved_snippets;

drop policy if exists "Public read bio profiles" on public.bio_profiles;
drop policy if exists "Public insert bio profiles" on public.bio_profiles;
drop policy if exists "Public update bio profiles" on public.bio_profiles;
drop policy if exists "Public delete bio profiles" on public.bio_profiles;

drop policy if exists "Public workspace read ideas" on public.content_ideas;
drop policy if exists "Public workspace insert ideas" on public.content_ideas;
drop policy if exists "Public workspace update ideas" on public.content_ideas;
drop policy if exists "Public workspace delete ideas" on public.content_ideas;

revoke all on public.content_plans from anon, authenticated;
revoke all on public.saved_snippets from anon, authenticated;
revoke all on public.bio_profiles from anon, authenticated;
revoke all on public.content_ideas from anon, authenticated;