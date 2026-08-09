# Design System

<!-- impeccable:design-schema 1 -->

## Visual Authority & Identity World

**World**: *Tactical & Ephemeral Modern Utility*
A precision-engineered, high-trust dark interface designed for instant cross-device handoffs. It balances high-tech tactical clarity (radar/timer motifs, status badges, crisp border geometry) with reassuring privacy signals.

**Platform**: Vue 3 (Composition API) + Vite SPA with Vue Router. All styling in `src/styles/global.css` plus per-view scoped `<style>` blocks. Global semantic tokens in `global.css` `:root`; views reference tokens only.

## Color System

### Base Colors
- `--bg-root`: `#09090b` (Deepest Charcoal/Zinc)
- `--bg-surface`: `#121215` (Elevated Card Background)
- `--bg-surface-hover`: `#1c1c21` (Interactive Hover Surface)
- `--bg-glass`: `rgba(18, 18, 21, 0.75)` (Glassmorphism backdrop)
- `--border-subtle`: `#27272a` (Default Card / Input Border)
- `--border-hover`: `#3f3f46` (Hover Border)
- `--border-focus`: `#06b6d4` (Cyan Focus Ring / Active Glow)

### Accent Colors
- `--accent-cyan`: `#06b6d4` (Primary Brand & Key Action Accent)
- `--accent-cyan-hover`: `#0891b2`, `--accent-cyan-dark`: `#0284c7`, `--accent-cyan-light`: `#38bdf8`
- `--accent-cyan-glow`: `rgba(6, 182, 212, 0.15)`
- `--accent-emerald`: `#10b981` (Active Session / Live Status / Success)
- `--accent-emerald-glow`: `rgba(16, 185, 129, 0.15)`
- `--accent-amber`: `#f59e0b` (Expiring Soon / Warning / Limits)
- `--accent-amber-glow`: `rgba(245, 158, 11, 0.15)`
- `--accent-rose`: `#ef4444` (Destructive Action / Error Dialog)
- `--accent-rose-dark`: `#dc2626`, `--accent-rose-light`: `#fda4af` (destructive text on dark — AA compliant)
- `--accent-rose-glow`: `rgba(239, 68, 68, 0.15)`

### Typography Colors
- `--text-primary`: `#f4f4f5` (High Contrast Headings & Values)
- `--text-secondary`: `#a1a1aa` (Subheadings & Labels)
- `--text-muted`: `#94a3b8` (Footnotes, Placeholders, Helper text)

## Typography & Hierarchy

### Fonts
- **Primary Display & Body**: `Inter`, `-apple-system`, `BlinkMacSystemFont`, `Segoe UI`, `sans-serif`
- **Monospace Accent (IDs, Timers, Code)**: `JetBrains Mono`, `Fira Code`, `ui-monospace`, `monospace`

### Scale
- **Hero Title**: `2.5rem` to `3.25rem`, `font-weight: 800`, `letter-spacing: -0.03em`, gradient text overlay.
- **Section Heading (`h2`)**: `1.85rem`, `font-weight: 700`, `letter-spacing: -0.02em`.
- **Card Title (`h3`)**: `1.125rem`, `font-weight: 600`.
- **Body Text**: `1rem` / `1.6` line-height.
- **Monospace Data / Timer**: `0.875rem` / `font-mono`.

## Layout & Component Rules

### Grid & Spacing
- Container Max Width: `1120px` (centered with auto margins and `1.5rem` padding).
- Card Padding: `2rem`–`3rem` on desktop, `1.5rem`–`2rem` on mobile (feature/pathway cards `2rem`, form cards `2.25rem 2rem`, CTA `3rem 2rem`→`3.5rem` desktop).
- Radius: `16px` (`--radius-lg`), `10px` (`--radius-md`), `6px` (`--radius-sm`), `9999px` (`--radius-full` for badges).

### Interactive States
- **Buttons**: Primary buttons use a cyan accent gradient fill with subtle hover lift (`transform: translateY(-1px)`). Secondary buttons use subtler dark surface with crisp border. Destructive buttons use rose-light text `#fda4af` on rose-glow fill (AA compliant).
- **Inputs**: Dark background, border `#27272a`, transitions to cyan border and cyan halo glow on `:focus`.
- **Badges**: Pill-shaped with semi-transparent background and 1px border matching accent color.
- **Duration cards**: Focusable radios styled as cards; selected and `:focus-within` states share cyan border + glow so keyboard navigation stays visible.
- **Touch targets**: Minimum `40px` (44px for primary/sm buttons, toggles, dialog close; row actions `40px`).

### Micro-Animations
- Ephemeral pulse glow on active status indicators (`@keyframes pulse-glow`).
- Countdown timer shifts cyan → amber at T-5:00 ("last chance" state) before expiry resolves into a calm purge-confirmation screen.
- Full `prefers-reduced-motion` coverage: transitions, radar sweep, and pulse animations all disabled.

## Craft Floor & Quality Constraints

- **Accessibility**: All text meets WCAG AA contrast (minimum 4.5:1 against dark backgrounds). Focus rings (`outline: 2px solid var(--accent-cyan)`) visible on all interactive elements.
- **Responsiveness**: Fluid layout across screens from 320px mobile to 4K desktop. No horizontal scrolling.
- **No Filler**: Zero generic stock illustration or fluff; every element communicates real product capability, privacy assurance, or immediate action.
