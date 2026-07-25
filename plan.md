Easy Copy — Frontend Plan (Final)
Pages / Routes
Route	Purpose	Data flow	Nav on success / failure
/	Landing page	Static, no fetch	—
/sessions	Hub — links to join or create	Static, no fetch	—
/sessions/join	SessionForm component (name + password)	sessionService.get() — verifies credentials via GET /session	Success → store creds in sessionStorage, window.location.href = "/session/data". Failure → showError(error.message), stay on page
/sessions/create	SessionFormCreate component (name + password + duration: 15/30/60m)	sessionService.create() via POST /session — response already includes full session data, no extra GET needed	Success → store creds, redirect to /session/data. Failure → showError(...)
/session/data	Full session view — end date, collapsible notes list, collapsible files list, delete button	On load: check sessionStorage → empty → redirect to /sessions (user may want to join or create). Present → sessionService.get() for summary data (notes: id/title/created_at; files: id/name/size/created_at). Page maps notes → NoteWindow and files → FileWindow directly, no wrapper component	Delete → native confirm() → sessionService.delete() → success: redirect to /sessions; failure: showError(...)
Components
Component	Role
Layout.astro	Shared shell for every page — styles, plus the single <dialog id="error-dialog"> used app-wide
SessionForm	name + password fields — used by join
SessionFormCreate	name + password + duration fields — used by create
NoteWindow	Renders note summary (title, created_at); on click, lazy-fetches full text via noteService
FileWindow	Renders file summary (name, size, created_at); on click, lazy-fetches download link via fileService

No ShowSession wrapper — the page renders the collapsible container itself.

Shared modules
Module	Status	Role
sessionService	Exists	Wraps session Edge Function — get, create, delete, credential storage
noteService	Exists	Wraps note Edge Function
fileService	Exists	Wraps file Edge Function
errorDialog.ts	To build	Exports showError(message) — finds #error-dialog (rendered once in Layout.astro), sets message, calls .showModal(). Close-button listener can live in Layout.astro's own script since it's a one-time setup, not per-page.
Confirmed behaviors
Within a page: AJAX via the service layer, no reload — form submits, opening note/file windows, delete actions.
Between pages: plain window.location.href — no client-side router exists in this stack (plain Astro, no framework), so this is the correct approach, not a shortcut.
Delete session: native confirm() dialog, then AJAX delete, then redirect.
Error handling: universal <dialog> in Layout.astro, triggered via showError() from any page's script on any service-layer failure.
Deployment constraints carried through
Static output (output: 'static') for Cloudflare Pages compatibility — no SSR anywhere, which is why /session/data has no session name in the URL and relies purely on sessionStorage.
CORS between the deployed Cloudflare Pages domain and the Supabase Edge Functions is still unverified end-to-end — flagged from the original project doc as the highest-risk unverified assumption. First real page build + deploy is the point to actually test this in a browser.