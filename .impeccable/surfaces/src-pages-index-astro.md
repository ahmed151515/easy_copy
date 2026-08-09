---
version: 1
slug: "src-pages-index-astro"
primary_target: "src/views/HomeView.vue"
related_targets: []
---

# Surface Brief: Landing Page (`/`)

## 1. Job and Audience
- **Target Audience**: Users arriving on a shared/public computer or personal laptop who need to hand off files or notes immediately without logging into personal accounts.
- **Visitor Mode**: *Persuade* (Marketing & Immediate Conversion). The visitor must instantly understand what Easy Copy does, trust its privacy/ephemerality guarantees, and take action within seconds.

## 2. Outcome and Proof
- **Primary Action**: Clear dual call-to-action hero: "Create New Session" (primary button) & "Join Session" (secondary high-contrast button).
- **Proof & Evidence**: 3-step visual feature flow showing zero-login handoff, live auto-expunge guarantee, and file/note capacity limits (100 MB of files (50 MB per file), 5 notes).

## 3. Selected Direction
- **Visual Authority**: *Tactical & Ephemeral Modern Utility* (Dark zinc `#09090b` ground, electric cyan `#06b6d4` & emerald `#10b981` status accents, glassmorphism card containers).
- **Hero Composition**: High-impact headline ("Cross-Device Transfers. Zero Accounts. Zero Footprint."), live interactive preview simulation of an active session timer, followed by the two primary CTA pathways.

## 4. Scope and Boundaries
- **Fidelity**: Production-ready static page in `src/pages/index.astro`.
- **Boundaries**: Pure static Astro landing page with no direct API fetches. Directs visitors to `/sessions/create` or `/sessions/join`.
- **Anti-goals**: No fake testimonials, no bloated marketing carousel, no generic stock illustrations.

## 5. States and Ranges
- **Responsive Views**: Desktop (multi-column feature grid & hero preview) and Mobile (stacked actions, fluid typography, 100% viewport fit).
- **Interactive Feedback**: Hover/focus highlights on CTA cards, micro-glow effect on active feature badges.

## 6. Interaction and Layout
- **Header**: Minimalist navigation bar with logo ("Easy Copy" with active cyan badge) and "Join Session" top action.
- **Hero**: Gradient typography headline + subheadline + Dual CTA buttons ("Create Session", "Join Session") + Live Ephemeral Session Card Preview.
- **Feature Matrix**: 3 Cards explaining:
  1. *No Accounts Required* (Ephemeral Name + Password)
  2. *Auto-Purge System* (15, 30, or 60 min session auto-cleanup)
  3. *Secure Storage* (Supabase Edge Function isolation & service-role RLS)
- **Footer**: Ephemeral policy badge, accessibility commitment, and technology stack note (Astro + Supabase + Cloudflare Pages).

## 7. Constraints & Open Decisions
- Uses plain CSS styling in `src/styles/` or global layout stylesheet, following `DESIGN.md`.
- Full WCAG AA keyboard accessibility and semantic HTML structure (`<header>`, `<main>`, `<section>`, `<footer>`).
