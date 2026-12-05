# Supabase backend — Route A-lite (DB-backed in-page editing)

**Status: scaffold, not wired, not tested against a live project, nothing pushed.**
Your live site is unchanged. This is the plan + working reference to finish once
you have your own Supabase project. **No key is requested in chat; nothing secret
is committed.**

## What it does

- Static page stays on GitHub Pages.
- Optional **Supabase** `page_edits` table stores your approved wording; page
  applies it at load; logged-in **admin** toggles in-page editing and saves
  back. Public readers just read. No GitHub rebuild; no re-deploy for text.
- `assets/js/edit.js` **no-ops** if `window.SUPABASE_CONFIG` is missing, so the
  site stays static until you configure it.

## Your setup (you do this; never paste keys in chat)

1. Create a free project at **supabase.com** (your own account). Do not share
   keys. **Never** put the `service_role` key in the browser, repo, notes, or chat.
2. SQL editor → run `backend/supabase/migration.sql`.
3. Authentication → **Add user** (your admin email + your own password in
   Supabase). Confirm email if required. (Email provider on.) Optionally tighten
   RLS later with a `profiles.is_admin` check.
4. Locally: copy `assets/js/supabase-config.example.js` →
   `assets/js/supabase-config.js`, fill **your project URL + anon/publishable
   key**. That file is gitignored. (The anon key is not a secret per Supabase,
   but keep it local; never commit or share it.)
5. In `index.html`, include **once**, after your config:
   ```html
   <script src="assets/js/supabase-config.js"></script>
   <script type="module" src="assets/js/edit.js"></script>
   ```
   (Load order: config before edit.js; `edit.js` is a module.)
6. Mark editable text with `data-edit="unique.key"`, e.g.
   ```html
   <h1 data-edit="hero.name">Noor Mohammad Shahriar</h1>
   <p class="hero__role" data-edit="hero.role">Assistant Professor …</p>
   <p data-edit="about.body">…</p>
   ```
   Only plain-text fields; don't mark elements containing buttons/links/SVG.

## Then tell me "done"

I'll wire it in, run my static + layout tests on the shell, and smoke-test the
full loop **against your real project**: login (you log in; I never see your
password), edit, save, reload, public view. I'll only report success after I've
seen it persist.

## Security notes

- `service_role` key: server-side only; never in the page/repo.
- `anon` key: safe publicly **only because RLS restricts writes to `authenticated`**.
- `updated_by` is stamped server-side; `updated_at` automatic; no client deletes.
- Editable saves are `textContent` (no HTML injection); structure/scripts/styles
  can't be changed through this MVP.
- Keep professional facts truthful; if you change a fact here, update `cv.html` too.
- **Lead Trainer / Co-Head / department-name conflicts** we left open are *your*
  call; this tool won't resolve facts for you.

## Route B alternative (commit to GitHub instead of DB)

If you'd rather keep text in source control: Supabase **Edge Function** verifies
your Supabase JWT, holds `GITHUB_TOKEN` (Supabase secret, server-side), updates
`index.html`, commits; Pages rebuilds. Ask and I'll scaffold that instead.
