# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary users are individuals needing to transfer files or text notes between devices (e.g., personal laptop to a shared, library, or work computer) in high-friction environments where logging into personal accounts (Google, Microsoft, email) on untrusted hardware is undesirable or risky.

## Product Purpose

Easy Copy provides a zero-login, zero-install web utility for temporary file and note transfers. Users create a short-lived session with a custom name and password, access it on another device, transfer data, and let the session and all associated files/notes auto-expire and purge completely.

## Positioning

Disposable handoffs across devices without persistent accounts, emails, or software installation. Complete data expungement guaranteed upon session expiry.

## Operating Context

Modern desktop and mobile web browsers across trusted personal devices and untrusted public/shared workstations. High emphasis on zero residual traces on the host device.

## Capabilities and Constraints

- **Session Lifespan**: Ephemeral sessions lasting 15, 30, or 60 minutes.
- **Session Auth**: Password minimum 5 characters, session name 1–50 characters. Hashed with bcrypt on backend (`X-Session-Name`, `X-Session-Password` headers).
- **Resource Limits**: Max 3 files per session (5MB per file limit), max 5 notes per session.
- **Architecture**: Astro static site frontend hosted on Cloudflare Pages, communicating directly via Edge Functions to Supabase Postgres & Storage.
- **Security & Privacy**: RLS enabled with service-role bypass in Edge Functions; automatic cleanup job purges expired storage and database records.

## Brand Commitments

- **Name**: Easy Copy
- **Tone & Voice**: Utility-first, frictionless, reassuring, transparent about ephemerality.

## Evidence on Hand

- Core project documentation in [`README.md`](file:///c:/Users/ahmed/Desktop/Projects/esay_copy/README.md)
- Frontend architectural specification in [`plan.md`](file:///c:/Users/ahmed/Desktop/Projects/esay_copy/plan.md)
- Supabase Edge Functions in [`supabase/functions/`](file:///c:/Users/ahmed/Desktop/Projects/esay_copy/supabase/functions/)

## Product Principles

1. **Zero-Trace Ephemerality**: Data exists strictly within its temporary session duration and is permanently expunged thereafter.
2. **Frictionless Handoff**: No user accounts, emails, or native app installs required to create or join sessions.
3. **Transparent Security**: Clear feedback on session lifespan, file size limits, and auth status.
4. **Utility-First Speed**: Fast loading, lightweight, responsive UI optimized for quick tasks on any browser.

## Accessibility & Inclusion

WCAG AA compliance for standard web applications. Keyboard navigable forms, semantic HTML structure, proper ARIA labels, and accessible modal dialogs (`<dialog>`).
