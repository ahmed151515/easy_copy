# Easy Copy

A zero-account web application for transferring files and text notes between
devices through password-protected, temporary sessions.

No persistent user accounts, no email registration, no installation. You create
a short-lived session, join it from another device, transfer what you need, and
let the session expire.

## Live Demo

- **Live app:** https://easy-copy.pages.dev/
- **Source code:** https://github.com/ahmed151515/easy_copy

## The Problem

There are moments when you need to move a file or a note to a library, work, or
shared computer — but you don't want to log into your personal email or cloud
storage on hardware you don't control.

Easy Copy solves that with a disposable session: pick a name, set a password,
choose how long the session lives, and open the same session on the other
device. No account, no email, no traces left behind on the target machine.

## How It Works

1. **Create a session** — pick a session name, set a password, and choose a
   lifetime: 15, 30, or 60 minutes.
2. **Join from another device** — enter the same name and password on the
   target device to open the workspace.
3. **Transfer data** — upload and download files, and create, edit, or copy
   text notes.
4. **Session expires** — access is rejected once the deadline passes, and
   expired sessions are processed by automated backend cleanup.

## Features

- No persistent account or email registration required.
- Password-protected temporary sessions.
- Cross-device access: the same credentials open the same session.
- File upload with visible progress, plus download and deletion.
- Plain-text notes: create, view, edit, copy, and delete.
- Live countdown timer for the active session.
- Warning state during the final five minutes before expiry.
- Manual session ending and per-tab logout.
- Responsive layout for desktop and mobile.
- Keyboard-accessible forms and dialogs.
- Reduced-motion support.
- Per-page SEO metadata and social-sharing previews.

## Tech Stack

- **Frontend:** Vue 3, TypeScript, Vite, Vue Router
- **Backend:** Supabase, PostgreSQL, Supabase Storage, Deno Edge Functions
- **Testing:** Vitest
- **Hosting:** Cloudflare Pages

## Architecture

```text
Vue 3 + TypeScript Frontend
             |
      Supabase Backend
             |
   PostgreSQL + Storage
```

The Vue single-page application handles the user experience, while Supabase
Edge Functions coordinate session, note, and file operations. PostgreSQL stores
session metadata and notes, and Supabase Storage holds uploaded files. The
frontend is hosted on Cloudflare Pages.

## Privacy and Session Expiry

- Session passwords are hashed before they are stored.
- Session access is rejected once the session deadline passes.
- Expired sessions are processed by automated backend cleanup.
- Session credentials are kept only for the current browser-tab session and
  can be cleared with a single logout action.

## Current Limits

- Session name: 1–50 characters.
- Password: minimum 5 characters.
- Session duration: 15, 30, or 60 minutes.
- Notes: up to 5 per session.
- Files: up to 50 MB per file, up to 100 MB total per session.

## Author

Built as a solo project by **Ahmed Arafa**.

- GitHub: https://github.com/ahmed151515
- Repository: https://github.com/ahmed151515/easy_copy
- Live app: https://easy-copy.pages.dev/
