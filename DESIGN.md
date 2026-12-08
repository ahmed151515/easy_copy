---
name: Easy Copy
description: Zero-login, zero-trace temporary file and note transfers between devices.
colors:
  primary: "#5aa888"
  primary-btn: "#246b50"
  primary-btn-hover: "#1d5741"
  primary-tint: "rgba(90, 168, 136, 0.13)"
  primary-border: "rgba(90, 168, 136, 0.32)"
  neutral-bg: "#141413"
  surface: "#1c1c1a"
  surface-subtle: "#242421"
  surface-hover: "#2a2a26"
  border-subtle: "#30302b"
  border-hover: "#46463f"
  ink-primary: "#eceae4"
  ink-secondary: "#b6b3aa"
  ink-muted: "#8f8c84"
  warning: "#e2a048"
  warning-tint: "rgba(226, 160, 72, 0.12)"
  danger: "#f08080"
  danger-hover: "#b42318"
  danger-tint: "rgba(240, 128, 128, 0.12)"
typography:
  display:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
    fontSize: "clamp(2.25rem, 4vw, 2.85rem)"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
    fontSize: "1.65rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  body:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  mono:
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', monospace"
    fontSize: "0.875rem"
    fontWeight: 600
rounded:
  sm: "6px"
  md: "8px"
  lg: "12px"
  full: "9999px"
spacing:
  sm: "8px"
  md: "16px"
  lg: "24px"
components:
  button-primary:
    backgroundColor: "{colors.primary-btn}"
    textColor: "#ffffff"
    rounded: "{rounded.md}"
    padding: "10px 20px"
  button-primary-hover:
    backgroundColor: "{colors.primary-btn-hover}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.md}"
    padding: "10px 20px"
---

# Design System: Easy Copy

## Overview

**Creative North Star: "Quiet Everyday Desk Utility (Matte Dark)"**

Easy Copy is a calm, matte dark-mode utility built on warm charcoal surfaces, hairline `1px` borders, honest typography, and natural contrast—intentionally avoiding neon cyan glows, particle backgrounds, glassmorphism, and spinning sci-fi borders.

**Key Characteristics:**
- Warm matte charcoal background (`#141413`) paired with elevated graphite surfaces (`#1c1c1a`) and hairline borders (`#30302b`).
- Muted botanical sage accent (`#5aa888` for text/icons/borders, `#246b50` for solid primary button fills) without neon halos.
- Zero decorative animations, particle canvases, glowing shadows, or gradient text.
- Strict separation of sans-serif UI prose and monospace data (timers, session slugs, file sizes, timestamps).

## Colors

A restrained dark palette built on warm charcoal neutrals and a muted sage accent, supplemented only by warm ochre (expiry warning) and soft coral/brick red (destructive actions).

### Primary
- **Botanical Sage** (`#5aa888`): Links, focus outlines, active session countdown, selected duration labels, and primary inline icons. Solid primary button fills use `#246b50` (`#1d5741` on hover) with white text; subtle washes use `rgba(90, 168, 136, 0.13)`.

### Neutral
- **Matte Charcoal** (`#141413`): Page background and inset item ground.
- **Graphite Surface** (`#1c1c1a`): Primary cards, workspace panes, header, footer, inputs, and dialogs.
- **Subtle Surface** (`#242421`): Proof strips, secondary callouts, and ghost button hover background.
- **Hairline Border** (`#30302b`): Default 1px borders across cards, inputs, tables, and section dividers (`#46463f` on hover).
- **Warm Off-White Ink** (`#eceae4`): Headings, primary labels, and form input values.
- **Muted Slate Ink** (`#b6b3aa`) and **Dim Ink** (`#8f8c84`): Body copy, descriptions, placeholders, and helper text (WCAG AA ≥ 4.5:1).

### Named Rules
**The Restraint Rule.** Keep surfaces matte and borders 1px. Semantic color (`#e2a048` warning, `#f08080` / `#b42318` danger) appears only for T-5:00 expiry warnings, password notices, validation errors, and destructive actions.

## Typography

**Display & Body Font:** Native system sans-serif stack (`system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif`)
**Data/Mono Font:** Native system monospace (`ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`)

**Character:** Fast-loading, unpretentious, and immediately legible across desktop and mobile browsers without external font downloads.

### Hierarchy
- **Display** (`600`, `2.25rem`–`2.85rem`, `line-height: 1.15`): Home hero headline (`letter-spacing: -0.025em`).
- **Headline** (`600`, `1.45rem`–`2rem`, `line-height: 1.25`): Page and section headings.
- **Title** (`600`, `1.08rem`–`1.2rem`, `line-height: 1.25`): Card and workspace pane headings.
- **Body** (`400`, `0.9375rem`–`1rem`, `line-height: 1.6`): Prose, helper text, and table rows.
- **Data / Mono** (`600`, `0.78rem`–`1.75rem`): Session names, live countdown digits (`tabular-nums`), file sizes, timestamps, and capacity numbers.

## Layout

Centered single-column container (`max-width: 1080px`, `1.5rem` horizontal padding). Home uses a 1.15:0.85 two-column hero grid on desktop (`>= 960px`), 3-column step and feature grids, and a centered horizontal limits band. Forms (`CreateSessionView`, `JoinSessionView`) cap at `520px`. `SessionDataView` pairs a full-width session header bar with a balanced 2-column workspace (`Text Notes` and `Shared Files`) on desktop.

## Elevation & Depth

Surfaces are flat at rest, separated strictly by tonal contrast (`#1c1c1a` on `#141413`) and `1px solid #30302b` borders. Offset shadows (`0 16px 36px -8px rgba(0, 0, 0, 0.55)`) appear only on native `<dialog>` modal overlays above a dimmed backdrop (`rgba(10, 10, 9, 0.72)`).

## Shapes

Consistent, calm corner radii: `6px` (`--radius-sm`) for small icon wells, `8px` (`--radius-md`) for buttons, inputs, and list items, `12px` (`--radius-lg`) for primary cards and dialogs, and `9999px` (`--radius-full`) for compact status pills and progress tracks.

## Components

### Buttons
- **Shape:** `8px` radius, `44px` minimum height (`48px` for `.btn-lg`), `0.6rem 1.25rem` padding.
- **Primary:** Solid `#246b50` fill, `#ffffff` text, darkening to `#1d5741` on hover.
- **Secondary / Ghost / Danger:** Clean surface or tinted fills with `1px` borders and crisp color shifts on hover; no vertical bounce transforms.

### Cards / Containers
- **Style:** `#1c1c1a` fill, `1px solid #30302b` border, `12px` radius, zero drop-shadow at rest.

### Inputs / Fields
- **Style:** `#1c1c1a` fill, `1px solid #30302b` border, `8px` radius, `0.7rem 0.9rem` padding.
- **Focus:** `1px solid #5aa888` border with a soft `3px` `rgba(90, 168, 136, 0.13)` focus ring.

## Do's and Don'ts

### Do:
- **Do** keep all interactive targets at least `40px`–`44px` tall with visible `2px solid #5aa888` `:focus-visible` outlines.
- **Do** restrict monospace typography to real data values (session names, countdowns, file sizes, timestamps).

### Don't:
- **Don't** add particle canvases, grid overlays, spinning conic borders, glassmorphism blurs, neon glows, or gradient text.
- **Don't** use font-weight `800` or decorative pulsing dots on static badges.
