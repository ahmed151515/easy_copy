# Design System

<!-- impeccable:design-schema 1 -->

## Visual Authority & Identity World

**World**: *Tactical & Ephemeral Modern Utility*
A precision-engineered, high-trust dark interface designed for instant cross-device handoffs. It balances high-tech tactical clarity (radar/timer motifs, status badges, crisp border geometry) with reassuring privacy signals.

## Color System

### Base Colors
- `--bg-root`: `#09090b` (Deepest Charcoal/Zinc)
- `--bg-surface`: `#121215` (Elevated Card Background)
- `--bg-surface-hover`: `#1c1c21` (Interactive Hover Surface)
- `--bg-glass`: `rgba(18, 18, 21, 0.75)` (Glassmorphism backdrop)
- `--border-subtle`: `#27272a` (Default Card / Input Border)
- `--border-focus`: `#06b6d4` (Cyan Focus Ring / Active Glow)

### Accent Colors
- `--accent-cyan`: `#06b6d4` (Primary Brand & Key Action Accent)
- `--accent-cyan-glow`: `rgba(6, 182, 212, 0.15)`
- `--accent-emerald`: `#10b981` (Active Session / Live Status / Success)
- `--accent-amber`: `#f59e0b` (Expiring Soon / Warning / Limits)
- `--accent-rose`: `#ef4444` (Destructive Action / Error Dialog)

### Typography Colors
- `--text-primary`: `#f4f4f5` (High Contrast Headings & Values)
- `--text-secondary`: `#a1a1aa` (Subheadings & Labels)
- `--text-muted`: `#71717a` (Footnotes, Placeholders, Helper text)

## Typography & Hierarchy

### Fonts
- **Primary Display & Body**: `Inter`, `-apple-system`, `BlinkMacSystemFont`, `Segoe UI`, `sans-serif`
- **Monospace Accent (IDs, Timers, Code)**: `JetBrains Mono`, `Fira Code`, `ui-monospace`, `monospace`

### Scale
- **Hero Title**: `2.75rem` to `3.5rem`, `font-weight: 800`, `letter-spacing: -0.03em`, gradient text overlay.
- **Section Heading (`h2`)**: `1.75rem`, `font-weight: 700`, `letter-spacing: -0.02em`.
- **Card Title (`h3`)**: `1.125rem`, `font-weight: 600`.
- **Body Text**: `1rem` / `1.5` line-height.
- **Monospace Data / Timer**: `0.875rem` / `font-mono`.

## Layout & Component Rules

### Grid & Spacing
- Container Max Width: `1120px` (centered with auto margins and `1.5rem` padding).
- Card Padding: `1.75rem` on desktop, `1.25rem` on mobile.
- Radius: `12px` (`--radius-lg`), `8px` (`--radius-md`), `9999px` (`--radius-full` for badges).

### Interactive States
- **Buttons**: Primary buttons use a cyan accent gradient fill with subtle hover lift (`transform: translateY(-1px)`). Secondary buttons use subtler dark surface with crisp border.
- **Inputs**: Dark background (`#121215`), border `#27272a`, transitions to cyan border and cyan halo glow on `:focus`.
- **Badges**: Pill-shaped with semi-transparent background and 1px border matching accent color.

### Micro-Animations
- Ephemeral pulse glow on active status indicators (`@keyframes pulse-glow`).
- Modal entrance animation (`scale(0.95)` to `scale(1)` with opacity fade).

## Craft Floor & Quality Constraints

- **Accessibility**: All text meets WCAG AA contrast (minimum 4.5:1 against dark backgrounds). Focus rings (`outline: 2px solid var(--accent-cyan)`) visible on all interactive elements.
- **Responsiveness**: Fluid layout across screens from 320px mobile to 4K desktop. No horizontal scrolling.
- **No Filler**: Zero generic stock illustration or fluff; every element communicates real product capability, privacy assurance, or immediate action.
