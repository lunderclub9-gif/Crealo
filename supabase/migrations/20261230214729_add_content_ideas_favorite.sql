/*
# Add favorite flag to content_ideas

1. Modified Tables
- `content_ideas`: adds `favorite` (boolean, not null, default false) so creators
  can star their best ideas in the Idea Library.

2. Security
- No policy changes; existing RLS policies continue to apply to the new column.

3. Notes
- Additive change only; no data is removed or altered.
*/

alter table public.content_ideas add column if not exists favorite boolean not null default false;