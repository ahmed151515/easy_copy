# Easy Copy

A zero-login, zero-install web tool for transferring files and notes between devices — for example, from your personal laptop to a shared, library, or work computer.

There are no persistent accounts. Instead, you create a temporary **session** protected by a name and password, then join that same session from another device to access its contents. Sessions expire automatically and are purged along with everything in them.

Easy Copy isn't trying to replace cloud storage. It's built for the specific moment when you don't want to log into a personal account (Google, Microsoft, etc.) on a device you don't control, and just need to move a few files or a note across quickly.

## How it works

1. **Create a session** — pick a name, set a password, and choose how long it should last (15, 30, or 60 minutes).
2. **Join from another device** — enter the same name and password to access the session.
3. **Upload files and notes** — add up to a few files and text notes within the session's limits.
4. **Session expires** — once the expiry time passes, the session and everything in it (files, notes, database rows) is automatically deleted.

No email, no account creation, no persistent identity — the session's name and password are the only credentials involved.

## Architecture

```
Browser (Vue 3 + Vite SPA)
        │
        │  fetch() via Supabase JS SDK with custom headers
        ▼
Supabase Edge Functions (Deno)
        │
        │  service-role client (bypasses RLS)
        ▼
Supabase Postgres + Storage
```

The frontend is a single-page application (SPA) built with Vue 3 and Vite — it talks directly to Supabase Edge Functions over HTTP. Those Edge Functions are the only component allowed to read or write the database and storage; the browser never talks to Supabase directly with its own credentials. Row Level Security is enabled on every table with no client-facing policies, so even the public anon key has zero direct access — all access goes through the Edge Functions using the service-role key.

A scheduled cleanup job periodically finds expired sessions and deletes them, independent of whether anyone is actively using the app.

## Tech stack

- **Frontend**: [Vue 3](https://vuejs.org) + [Vite](https://vitejs.dev) SPA with [Vue Router](https://router.vuejs.org) for client-side routing.
- **Backend**: [Supabase](https://supabase.com) — Postgres, Storage, and Edge Functions (Deno/TypeScript). Supabase Auth is deliberately not used; sessions have their own custom name/password logic instead of user accounts.
- **Hosting**: [Cloudflare Pages](https://pages.cloudflare.com) serving the static Vite build.
- **Password hashing**: [bcrypt-ts](https://github.com/GameSquad/bcrypt-ts), a pure-TypeScript bcrypt implementation. Chosen over argon2 because argon2's native/WASM bindings aren't compatible with the Deno runtime Edge Functions run on.

Why no accounts: the tool is meant for quick, disposable handoffs, not identity. Adding real auth would add friction (and a reason to log into something on an untrusted device) without adding value for this use case.

## Component Tree & Architecture

```
App.vue
 └── Layout.vue (Main Layout Shell, Header, Footer, ErrorDialog)
      ├── Views (Vue Router)
      │    ├── HomeView.vue (Landing page & feature introduction)
      │    ├── SessionsHubView.vue (Selection screen to create or join)
      │    ├── CreateSessionView.vue (Session creation form)
      │    ├── JoinSessionView.vue (Session join form)
      │    └── SessionDataView.vue (Active workspace for notes & files)
      └── Components
           ├── QuantumCanvas.vue (Interactive background animation)
           ├── SessionBadge.vue (Active session indicator widget)
           ├── FormInput.vue (Reusable form input with validation)
           └── ErrorDialog.vue (Global error modal service component)
```

### Routing & Navigation Guards

- **Vue Router**: Configured with `createWebHistory()`.
- **Global `router.beforeEach` Guard**: Intercepts direct navigation to `/sessions/data`. If active session credentials (`session_name` and `session_pass`) are missing from `sessionStorage`, navigation is instantly blocked and redirected to `/sessions` before the view mounts.
- **SEO & Meta Handling**: Uses custom composable (`useSeo`) with route meta fallback to dynamically update document title and robot tags per route.

## Data model

Three tables in Postgres:

- **`sessions`** — `id` (uuid), `name` (unique), `password` (bcrypt hash), `created_at`, `end_at`.
- **`notes`** — belongs to a session, cascades on delete. Title is unique per session (not globally).
- **`files`** — belongs to a session, cascades on delete. Stores the file's metadata; the actual file content lives in Supabase Storage, keyed by the file's own uuid.

Row Level Security is enabled on all three tables, but no policies are defined for the client (anon/publishable) role — the browser has no direct read or write access at all. Every operation goes through an Edge Function using the service-role key, which bypasses RLS by design.

## Auth model

There are no user accounts and no Supabase Auth. Instead:

- Each session has a password, hashed with bcrypt before storage.
- To perform any authenticated action (view, edit, delete), a request sends the session's **name** and **password** as custom headers — `X-Session-Name` and `X-Session-Password` — rather than real HTTP Basic Auth, so browsers don't show a native login prompt.
- A shared `checkSessionAuth` helper looks up the session by name, confirms it hasn't expired, and verifies the password against the stored hash. It's used by every function that needs authorization.
- Every operation on a note or file is additionally scoped to its parent session (`session_id`), so even a guessed or leaked child-record id can't be used to tamper with another session's data.
- Creating a session requires no auth, since there's nothing to authenticate against yet.

## API overview

Edge Functions are organized by resource, with each function internally routing by HTTP method:

- **`session`**
  - `POST` — create a new session (name, password, expiry duration). No auth required.
  - `GET` — fetch a session along with its notes and files. Requires auth headers; doubles as the "join" check, since a successful `GET` confirms the credentials are valid.
  - `DELETE` — delete a session and everything in it (files, notes, storage objects). Requires auth headers.

- **`note`**
  - `POST` — create a note (capped per session).
  - `PATCH` — edit a note.
  - `DELETE` — delete a note.
  - All require auth headers.

- **`file`**
  - `POST` — upload a file (capped per session, with a per-file size limit).
  - `DELETE` — delete a file.
  - All require auth headers.

Every endpoint returns errors as `{ error: "..." }` with an appropriate HTTP status code.

## Cleanup and expiry

A scheduled job runs periodically and looks for sessions whose `end_at` has passed. Rather than trying to clear the entire backlog in one run, each invocation processes a bounded batch (deleting associated storage files, then database rows), with several deletions running concurrently to keep things fast without overwhelming the database or storage. If more expired sessions remain after a run, the next scheduled run picks them up — so a burst of expirations drains over a few cycles rather than risking a single run timing out.

Individual Edge Functions also check a session's `end_at` on every request in the meantime, so an expired-but-not-yet-cleaned-up session can't still be accessed.

## Limits

The security and resource limits here are intentionally modest — this is a personal, low-stakes tool rather than an enterprise system, and the limits reflect that:

- Password: minimum 5 characters
- Session name: 1–50 characters
- Files: up to 3 per session, 5MB each
- Notes: up to 5 per session
- Session duration: 15, 30, or 60 minutes