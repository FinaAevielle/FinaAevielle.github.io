# Connect the Aevielle Library guestbook

The guestbook and private feedback forms use Supabase. The website is static, so a small hosted database is needed to receive submissions.

## 1. Create a Supabase project

1. Create a project at https://supabase.com/.
2. Open **SQL Editor** in the project dashboard.
3. Run the complete SQL from `library/supabase/schema.sql`.
4. Open **Project Settings → API** (or the API Keys page) and copy the Project URL and anon/publishable key.

## 2. Connect the website

Edit `library/js/supabase-config.js`:

- Replace `YOUR_SUPABASE_PROJECT_URL` with your Project URL.
- Replace `YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY` with the anon/publishable key.

The anon/publishable key is intended for browser use. **Never put a service_role key or secret key in this file or any public repository.** Row Level Security is enabled and limits public access.

## 3. Moderate public notes

In Supabase, open **Table Editor → guestbook_notes**.

- New submissions arrive with status `pending`.
- Change status to `approved` to publish a note.
- Change status to `rejected` to keep it hidden.

Only approved notes can be read by visitors.

## 4. Read private letters

Open **Table Editor → private_feedback** while signed in to your Supabase project. The website has no public read policy for this table, so visitors cannot fetch other people's private letters.

## 5. Before announcing the feature

The forms enforce message length limits and the database policies protect private feedback. For a public launch, add a CAPTCHA / bot challenge and rate limiting (for example, Cloudflare Turnstile backed by a server-side verification function) to reduce automated spam. Do not rely on browser-only checks for abuse prevention.

## Files

- `guestbook.html` — public guestbook and private feedback forms
- `js/supabase-config.js` — public project URL and anon/publishable key placeholders
- `js/guestbook.js` — form and approved-note display logic
- `supabase/schema.sql` — database tables and Row Level Security policies
