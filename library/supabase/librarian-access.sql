-- Aevielle Library: private librarian access.
-- Run once in the Supabase SQL Editor after the existing schema.sql.
-- Create the librarian user in Authentication > Users first, then insert that user's UUID below.

create table if not exists public.librarian_access (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.librarian_access enable row level security;
revoke all on public.librarian_access from anon, authenticated;
grant select on public.librarian_access to anon, authenticated;

drop policy if exists "Librarians can see their own access" on public.librarian_access;
create policy "Librarians can see their own access"
on public.librarian_access for select
to anon, authenticated
using (user_id = (select auth.uid()));

grant select on public.private_feedback to authenticated;
drop policy if exists "Only librarians can read private feedback" on public.private_feedback;
create policy "Only librarians can read private feedback"
on public.private_feedback for select
to authenticated
using (
  exists (select 1 from public.librarian_access
    where librarian_access.user_id = (select auth.uid()))
);

grant update, delete on public.guestbook_notes to authenticated;
drop policy if exists "Visitors can read approved guestbook notes" on public.guestbook_notes;
create policy "Visitors can read approved guestbook notes"
on public.guestbook_notes for select
to anon, authenticated
using (
  status = 'approved'
  or exists (select 1 from public.librarian_access
    where librarian_access.user_id = (select auth.uid()))
);

drop policy if exists "Librarians can update guestbook notes" on public.guestbook_notes;
create policy "Librarians can update guestbook notes"
on public.guestbook_notes for update
to authenticated
using (exists (select 1 from public.librarian_access
  where librarian_access.user_id = (select auth.uid())))
with check (exists (select 1 from public.librarian_access
  where librarian_access.user_id = (select auth.uid())));

drop policy if exists "Librarians can delete guestbook notes" on public.guestbook_notes;
create policy "Librarians can delete guestbook notes"
on public.guestbook_notes for delete
to authenticated
using (exists (select 1 from public.librarian_access
  where librarian_access.user_id = (select auth.uid())));

-- After creating the Auth user, add its UUID:
-- insert into public.librarian_access (user_id) values ('PASTE_AUTH_USER_UUID_HERE');
