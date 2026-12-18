# Aevielle Library — Librarian's Desk

The private dashboard is at `/library/librarian.html`. It uses Supabase Auth email/password sign-in and a database allowlist. Knowing the URL or having an ordinary Supabase account does not grant librarian access.

## What it can do

- Review pending public guestbook notes.
- Approve, reject/unpublish, and delete public notes.
- Read private feedback letters.
- View counts for pending notes, published notes, and private letters.

## One-time account setup

1. Open the Supabase project → **Authentication → Users**.
2. Create a user for the librarian. Use an email address you control and set a strong password. Do not use a public sign-up form.
3. Copy that user's UUID from the Users table.
4. Open **SQL Editor** and run `library/supabase/librarian-access.sql`.
5. At the bottom of that SQL, replace `PASTE_AUTH_USER_UUID_HERE` with the copied UUID, uncomment the INSERT line, and run it.
6. Open `https://finaaevielle.github.io/library/librarian.html` and sign in.

The allowlist table has RLS enabled. Authenticated users can only read their own access row; they cannot add themselves. Private letters are selectable only for allowlisted librarian accounts. Public visitors cannot read private feedback.

## Security notes

- The browser uses only the Supabase publishable key already configured in `js/supabase-config.js`.
- Never place a Supabase secret or service-role key in this repository.
- Do not enable public sign-ups just for this dashboard.
- If access must be revoked, delete that user's row from `public.librarian_access` and disable/delete the Auth user.
