/*
# Restrict contact_messages grants to INSERT only

1. Security changes
- The contact form only ever inserts. Extra SELECT/UPDATE/DELETE grants on
  contact_messages are harmless today because no policies allow those verbs,
  but they violate least privilege. This revokes everything except INSERT.

2. Data safety
- No schema or row changes.
*/

revoke select, update, delete on public.contact_messages from anon, authenticated;