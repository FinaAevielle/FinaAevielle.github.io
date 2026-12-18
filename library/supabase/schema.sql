-- Aevielle Library: run this file in Supabase SQL Editor.
-- Public visitors may submit notes and private feedback without an account.
-- Only approved guestbook notes are publicly readable. Private feedback has no public read policy.

create table if not exists public.guestbook_notes (
  id uuid primary key default gen_random_uuid(),
  display_name text not null default 'Anonymous' check (char_length(display_name) between 1 and 48),
  message text not null check (char_length(message) between 1 and 1000),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.private_feedback (
  id uuid primary key default gen_random_uuid(),
  display_name text not null default 'Anonymous' check (char_length(display_name) between 1 and 48),
  category text not null check (category in ('General feedback', 'Story review', 'Correction', 'Suggestion', 'Website issue')),
  story_title text,
  message text not null check (char_length(message) between 1 and 3000),
  created_at timestamptz not null default now()
);

alter table public.guestbook_notes enable row level security;
alter table public.private_feedback enable row level security;

grant select, insert on public.guestbook_notes to anon, authenticated;
grant insert on public.private_feedback to anon, authenticated;

drop policy if exists "Visitors can read approved guestbook notes" on public.guestbook_notes;
create policy "Visitors can read approved guestbook notes"
on public.guestbook_notes for select
to anon, authenticated
using (status = 'approved');

drop policy if exists "Visitors can submit pending guestbook notes" on public.guestbook_notes;
create policy "Visitors can submit pending guestbook notes"
on public.guestbook_notes for insert
to anon, authenticated
with check (status = 'pending');

drop policy if exists "Visitors can send private feedback" on public.private_feedback;
create policy "Visitors can send private feedback"
on public.private_feedback for insert
to anon, authenticated
with check (true);

-- There is intentionally NO public SELECT policy for private_feedback.
-- Moderate guestbook entries in Supabase Table Editor by changing status to approved/rejected.
-- Read private feedback only inside the authenticated Supabase dashboard.
