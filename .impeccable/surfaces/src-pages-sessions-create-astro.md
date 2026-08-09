---
version: 1
slug: "src-pages-sessions-create-astro"
primary_target: "src/views/CreateSessionView.vue"
related_targets: []
---

# Surface Brief: Create Session (`/sessions/create`) & Join Session (`/sessions/join`)

## 1. Job and Audience
- **Target Audience**: Users actively initializing a new transfer or joining an existing transfer.
- **Visitor Mode**: *Operate* (Form Input & Authentication). High focus, clear field validation, zero cognitive friction, instant feedback.

## 2. Outcome and Proof
- **Create Form (`/sessions/create`)**:
  - Fields: Session Name (1–50 chars), Password (min 5 chars), Duration (15m, 30m, 60m interactive cards).
  - Submit Action: Calls `sessionService.create(name, password, duration)`.
  - On Success: Saves `sessionName` & `sessionPassword` in `sessionStorage`, redirects to `/session/data`.
  - On Failure: Calls `showError(error.message)`.
- **Join Form (`/sessions/join`)**:
  - Fields: Session Name, Password.
  - Submit Action: Calls `sessionService.get(name, password)` to verify.
  - On Success: Saves `sessionName` & `sessionPassword` in `sessionStorage`, redirects to `/session/data`.
  - On Failure: Calls `showError(error.message)`.

## 3. Selected Direction
- **Visual Authority**: *Tactical Modern Utility* (Elevated dark card `#121215`, focus glow halos, Show/Hide password toggle).
- **Interactive Duration Cards**: 3 visual radio-style cards (15m, 30m, 60m) with selected state indicators (`--accent-cyan` border & ring).
- **Show/Hide Password**: SVG eye button inside input container to toggle `type="password"` vs `type="text"`.

## 4. Scope and Boundaries
- **Files**: `src/pages/sessions/create.astro` & `src/pages/sessions/join.astro`.
- **Form Behavior**: AJAX form submit via service layer, no full page reload until success redirect to `/session/data`.
- **Error Behavior**: Triggers universal error dialog (`#error-dialog`) via `showError(msg)`.

## 5. States and Ranges
- **Default State**: Clean empty inputs with clear placeholder text.
- **Loading / Submitting State**: Disables submit button, shows spinner/loading text ("Creating Session..." / "Verifying Session...").
- **Error State**: Displays inline field validation or opens global error modal for backend responses.

## 6. Interaction and Layout
- **Container**: Centered, focused card (max-width 480px).
- **Back Button**: "<- Back to Session Hub" top link.
- **Input Fields**: Floating label / stacked label layout with dark surface, crisp borders, and cyan focus outline.

## 7. Constraints & Open Decisions
- Full keyboard navigation (Tab through fields, Enter to submit).
- Full compliance with `sessionService.ts` API contract.
