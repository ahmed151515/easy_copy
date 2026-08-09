---
version: 1
slug: "src-pages-sessions-index-astro"
primary_target: "src/views/SessionsHubView.vue"
related_targets: []
---

# Surface Brief: Session Hub (`/sessions`)

## 1. Job and Audience
- **Target Audience**: Users who have decided to transfer data and arrive at the session gateway.
- **Visitor Mode**: *Operate* (Wayfinding & Decision Gateway). Quick, low-friction routing to either create a new session or join an existing one.

## 2. Outcome and Proof
- **Primary Actions**:
  1. Quick-resume existing session if `sessionStorage` contains valid credentials.
  2. Select "Create New Session" -> routes to `/sessions/create`.
  3. Select "Join Existing Session" -> routes to `/sessions/join`.
- **Proof & Context**: Clear breakdown of what each path requires (Name + Password + Duration for Create vs. Name + Password for Join).

## 3. Selected Direction
- **Visual Authority**: *Tactical Modern Utility* (Dark zinc `#09090b` ground, glassmorphism cards, status badges).
- **Session Recovery Banner**: Dynamically rendered via client JS if `sessionStorage` holds `sessionName` & `sessionPassword`. Displays session name + "Resume Active Session" button.
- **Side-by-Side Gateway Cards**: Two primary cards with distinct icon indicators, clear step lists, and direct CTA buttons.

## 4. Scope and Boundaries
- **Target File**: `src/pages/sessions/index.astro`.
- **Interactivity**: Client-side check for `sessionStorage` credentials (`sessionName`, `sessionPassword`). If found, displays a top "Resume Active Session" banner linking to `/session/data`.
- **Anti-goals**: No unnecessary forms on the hub page itself — direct navigation to `/sessions/create` and `/sessions/join`.

## 5. States and Ranges
- **Without Active Session**: Displays clean side-by-side choice cards ("Create Session" vs "Join Session").
- **With Active Session**: Shows top emerald active session card ("Active Session Detected: [Name] -> Resume Session") above the choice cards.
- **Mobile View**: Stacked cards with full tap targets.

## 6. Interaction and Layout
- **Page Header**: Title ("Session Gateway"), subtitle ("Create a new temporary workspace or enter credentials to join an existing session.").
- **Resume Banner (Conditional)**: Emerald glow border, active timer badge, "Resume Session" CTA.
- **Card 1 (Create Session)**: Cyan icon, "Create New Session", key facts (15/30/60m limit, auto-purge, 100 MB of files (50 MB per file)), primary CTA button.
- **Card 2 (Join Session)**: Emerald icon, "Join Existing Session", key facts (Name + Password, instant access, read/write notes & files), secondary CTA button.

## 7. Constraints & Open Decisions
- Inherits `DESIGN.md` design system rules.
- Fully accessible keyboard focus and screen reader labels.
