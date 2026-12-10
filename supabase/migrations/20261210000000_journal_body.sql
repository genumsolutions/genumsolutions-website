-- Journal article bodies.
--
-- `text` stays the short excerpt shown on the /journal list and in cards.
-- `body` carries the full article (paragraphs separated by blank lines) and is
-- rendered on /journal/[id]. Nullable so existing rows keep working; the page
-- falls back to `text` when `body` is empty.
alter table public.journal_posts
  add column if not exists body text;
