---
version: 1
slug: "src-pages-session-data-astro"
primary_target: "src/views/SessionDataView.vue"
related_targets: []
---

# Surface Brief: Active Session Dashboard (`/session/data`) — Updated with Modal Note Editor

## 1. Job and Audience
- **Target Audience**: Active users transferring data across devices in real time.
- **Visitor Mode**: *Operate* (Active Workspace & Handoff Hub). Clean, distraction-free modal dialogs for note composition.

## 2. Selected Direction & Modal Topology
- **Notes Pane Header**: Clean section header with capacity counter (`X / 5 Notes`) and a primary **"+ Add Note"** button.
- **Unified Note Modal Dialog**:
  - **Create Mode** (Triggered via "+ Add Note" button): Opens modal with clean inputs for Note Title & Content. Submits via `noteService.post()`.
  - **Edit/View Mode** (Triggered by clicking any note card): Fetches full note content via `noteService.get()`, populates Title & Content for instant reading or editing. Action buttons: "Save Changes" (`noteService.patch()`), "Copy Content", and "Delete Note" (`noteService.delete()`).
- **Files Pane**: Retains drag-and-drop target zone, capacity counter (`X / 3 Files`), file cards stream with direct Download signed URL generator and Delete action.
- **Session Header Bar**: Live countdown timer, session name badge, copy credentials button, and End & Destroy session action.
