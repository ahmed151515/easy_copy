# Easy Copy - Manual Browser Test Plan (Final)

Run `npm run dev` and open http://localhost:3000 (needs real `.env` keys + deployed
edge functions), or open the deployed URL. Two windows/tabs = host + target device.

**Prep**: 1 KB + 51 MB test files, throwaway passwords, clipboard permission when
prompted, site data clearable.

**Report per row**: `PASS / FAIL / BLOCKED` + observed text on FAIL.
Priority if short: D4 -> E -> D2/D3 -> B/C -> D5 -> A/F.

---

## A. Landing `/`

| # | How | Expected |
|---|---|---|
| A1 | Open `/` | Hero "Cross-Device Transfers." + "Zero Accounts." "Zero Footprint." |
| A2 | Click hero "Create New Session" | Navigates to `/sessions/create` |
| A3 | Click hero "Join Session" | Navigates to `/sessions/join` |
| A4 | Scroll | 3 "How It Works" steps, 3 feature cards, 3 limit stats: `100MB / Storage per session / Up to 50MB per file`, `5 / Notes per session / Rich text support`, `60m / Maximum duration / Choose 15, 30, or 60m` |
| A5 | Bottom CTAs | "Create New Session" + "Join Existing Session" navigate correctly |
| A6 | Header (logged out) | Only "Join Session" + "Create Session" buttons |
| A7 | Footer | "Easy Copy", "Zero-login, zero-trace temporary session transfers.", "Auto-Expunging Storage", copyright year = current year |
| A8 | Tab to each page, check `document.title` | `/` = "Easy Copy - Zero-Login Ephemeral File & Note Transfers"; `/sessions` = "Transfer Hub - Create or Join a Session"; `/sessions/create` = "Create a Session - Easy Copy"; `/sessions/join` = "Join a Session - Easy Copy" |

## B. Create `/sessions/create`

| # | How | Expected |
|---|---|---|
| B1 | Click "Back to Transfer Hub" | Returns to `/sessions` |
| B2 | Submit empty | Red errors `role="alert"`: "Session name must be between 1 and 50 characters." + "Password must be at least 5 characters long." |
| B3 | Paste 60 chars into name | Value caps at 50 (browser-native **maxlength** - not app logic) |
| B4 | Type any character | Both errors disappear |
| B5 | Click password eye toggle | Input flips between password and visible text |
| B6 | Duration cards | "30 Minutes" preselected; "15 Minutes"/"60 Minutes" selectable |
| B7 | Valid name + 5+ char password, submit | Navigates to `/sessions/data`; "LIVE SESSION" badge; header flips to "Active Session" + "Log Out" |
| B8 | Create again with same name | Notice dialog: **exactly** "Session name already exists." (409) |
| B9 | B8 dialog - click "Close" | Dialog closes; page still functional |

## C. Join `/sessions/join`

| # | How | Expected |
|---|---|---|
| C0 | Click "Back to Transfer Hub" | Returns to `/sessions` |
| C1 | Submit empty | "Please enter a session name." + "Please enter the session password." |
| C2 | 4-char password | "Password must be at least 5 characters long." |
| C3 | Wrong name/password | Notice dialog: **exactly** "Invalid session or password." (401); nothing persisted; stays on page |
| C3b | Join a session that was ended/expired from host | Notice dialog: **exactly** "Session has expired." (410) |
| C4 | Correct credentials | Workspace loads; exact session name in the heading |

## D. Workspace `/sessions/data`

### D1 Guard & initial state
| # | How | Expected |
|---|---|---|
| D1.1 | Clear site data, open `/sessions/data` | Redirected to `/sessions` |
| D1.2 | Open fresh valid session | "No notes created yet." + "No files uploaded yet."; pills "0 of 5 used" + "0 B of 100 MB used"; **h1 = exact name from B7**; timer counting down |

### D2 Notes
| # | How | Expected |
|---|---|---|
| D2.1 | "+ Add Note" - empty title | Dialog: "Note title must be between 1 and 100 characters." |
| D2.2 | Title `"   "` (spaces) | Same dialog error (trimmed) |
| D2.3 | Title ok, empty content | "Note content cannot be empty." |
| D2.4 | Paste 150-char title | Input caps at 100 |
| D2.5 | Valid title + content - "Create Note" | Dialog closes; row appears; pill "1 of 5 used" |
| D2.6 | Add 4 more | Pill "5 of 5 used"; "+ Add Note" disabled, hint "5-note limit reached", button tooltip warns |
| D2.7 | "+ Add Note" at 5 | Dialog "You have reached the maximum limit of 5 notes for this session." |
| D2.8 | Row "View" | "View / Edit Note" dialog; optional "Fetching content..." flash then content; Save Changes / Copy Content / Delete Note present |
| D2.9 | Edit: clear title - save | "Note title must be between 1 and 100 characters." |
| D2.10 | Edit: clear content - save | "Note content cannot be empty." |
| D2.11 | Edit valid - save | Row updates in place |
| D2.12 | "Copy Content" | Button flips to "Copied!"; clipboard holds the text |
| D2.13 | "Delete Note" - Cancel / Esc / backdrop click | Note stays every time |
| D2.14 | "Delete Note" - Confirm | Note gone; pill drops |

### D3 Files
| # | How | Expected |
|---|---|---|
| D3.1 | "+ Upload File" - 1 KB file | Progress bar advances; row with size + date; pill "x of 100 MB used"; button resets to "+ Upload File" |
| D3.2 | Download button | "Fetching..." then file opens/saves |
| D3.3 | Upload 51 MB file | Notice dialog "File size exceeds the 50MB limit." |
| D3.4 | Upload files to ~95 MB total (e.g. 50 + 45), then a 10 MB file | Error: "Session file storage limit (100MB) exceeded." |
| D3.5 | Reach exactly 100 MB | Upload button disabled, hint "100 MB limit reached", button title = "100 MB storage limit reached - delete a file to upload more" |
| D3.6 | Delete row - Cancel | File stays |
| D3.7 | Delete - Confirm | File gone; pill recalculates |

### D4 Lifecycle
| # | How | Expected |
|---|---|---|
| D4.1 | End Session - Cancel / Esc / backdrop | Workspace intact each time |
| D4.2 | End Session - Confirm | Goes to `/sessions`; header shows Join/Create (logged out); credentials gone |
| D4.3 | Header "Log Out" | Goes to `/sessions`; credentials cleared |
| D4.4 | Open `/sessions` with active creds | "Active Session Found" banner; "Resume Active Session" -> workspace; "Clear Saved" wipes creds |
| D4.5 | Visit `/some-garbage-url` | Redirected to `/sessions` |
| D4.6 | Open any Notice dialog, click page backdrop | Dialog closes via backdrop too |

### D5 Expiry (create 15 m session, run B/C/E/F during the wait, return when <= 5 min left)
| # | How | Expected |
|---|---|---|
| D5.1 | 5 min or less remaining | Amber banner "Last chance: copy or download anything you need - this session auto-purges when the timer ends."; timer amber; workspace still usable |
| D5.2 | Timer reaches 0:00 | Purge card "Everything has been purged. Nothing remains." + "Back to Transfer Hub"; **header stays** (LIVE badge + `00:00`); workspace grid gone; credentials cleared |
| D5.3 | On purge screen, click End Session - Confirm | Must not crash; report observed behavior (expect error dialog from dead session at worst) |

## E. Cross-device transfer
| # | How | Expected |
|---|---|---|
| E1 | Host: create + note + file | Works (D2/D3) |
| E2 | Target (fresh window): join same credentials | Same session; the note + file visible |
| E3 | Target: download file, read note | Both work |
| E4 | Target edits note - **host refreshes page** | Edited note visible (no realtime exists - refresh is the sync mechanism) |
| E5 | Host: End Session - Confirm | Target's next action -> error dialog (Invalid / "Session has expired."); Target data gone |

## F. Visual & responsive
| # | How | Expected |
|---|---|---|
| F1 | DevTools 390 px (iPhone/Pixel emulation) | Header nav wraps, no horizontal overflow, >= 40 px tap targets |
| F2 | 1920 px desktop | Balanced layout, nothing stretched |
| F3 | Keyboard only (Tab/Enter/Esc) | Visible focus rings; Esc closes dialogs; dialog buttons reachable |
| F4 | Console during all flows | No errors/warnings |
