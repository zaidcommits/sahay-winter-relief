---
name: "Sahay.AI Arctic Civic"
description: "High-trust Pan-India civic-tech design system pairing an arctic-navy hero and crisp frost-slate canvas with Stripe/Linear precision and accessible bilingual typography."
---

## Overview

Sahay.AI — Cold-Wave & Winter Relief Assistant is a Pan-India civic-tech web application designed for stressed citizens seeking urgent winter relief, shelter, and government welfare schemes. The aesthetic merges the precision, hairline clarity, and calm hierarchy of Stripe and Linear with the high-contrast public-service accessibility of GOV.UK, myScheme, and Bhashini.

The interface opens with a deep arctic-navy hero (`#050D1A` to `#0C223B`) accented by subtle frost-blue ambient gradients, establishing authority and focus around citizen intake. It transitions cleanly into a crisp frost-slate canvas (`#F2F6FB`) populated by elevated white cards (`#FFFFFF`) with hairline icy borders (`#DCE6F2`), generous whitespace, and clear semantic status signals: emerald for active schemes, and warm amber or crimson strictly reserved for active Cold-Wave alerts and closing-soon deadlines.

## Colors

The palette anchors on deep arctic navy (`#050D1A` and `#0C223B`) for the hero and primary actions, transitioning into a calm frost-slate canvas (`#F2F6FB`) and elevated pure white cards (`#FFFFFF`) with icy hairline borders. Semantic hues are used strictly for meaning: emerald for verified active schemes, and amber/crimson solely for Cold-Wave weather warnings and closing-soon scheme deadlines.

```yaml
colors:
  primary: "#0C223B"
  on-primary: "#FFFFFF"
  primary-container: "#E3F3FF"
  on-primary-container: "#00354A"
  hero-deep: "#050D1A"
  hero-mid: "#0C223B"
  on-hero: "#F8FAFC"
  on-hero-muted: "#B4C8E8"
  frost-blue: "#38BDF8"
  frost-blue-deep: "#00668A"
  on-frost-blue-deep: "#FFFFFF"
  frost-tint: "#E3F3FF"
  canvas: "#F2F6FB"
  on-canvas: "#181C21"
  surface: "#FFFFFF"
  on-surface: "#181C21"
  surface-container-low: "#F7FAFD"
  surface-container: "#EBF1F8"
  surface-container-high: "#E0E8F2"
  on-surface-variant: "#44474D"
  icy-border: "#DCE6F2"
  icy-border-strong: "#B8CAE0"
  outline: "#5B5E65"
  emerald-active: "#006C4A"
  on-emerald-active: "#FFFFFF"
  emerald-container: "#E6F7F0"
  on-emerald-container: "#005137"
  amber-alert: "#904D00"
  on-amber-alert: "#FFFFFF"
  amber-border: "#D97706"
  amber-container: "#FFEDE3"
  on-amber-container: "#6E3900"
  crimson-urgent: "#BF0715"
  on-crimson-urgent: "#FFFFFF"
  crimson-container: "#FFEDEA"
  on-crimson-container: "#93000A"
```

## Typography

Typography pairs **Plus Jakarta Sans** for crisp English UI, headings, and interactive controls with **Noto Sans Devanagari** for sharp, legible Hindi and regional Devanagari script rendering. **JetBrains Mono** is used sparingly for tabular helpline numbers, scheme codes, temperature readouts, and AWS architecture identifiers.

```yaml
typography:
  display-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 48px
    letterSpacing: -0.8px
  display-lg-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.4px
  headline-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.2px
  title-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.1px
  body-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.3px
  hindi-md:
    fontFamily: "Noto Sans Devanagari"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 22px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "JetBrains Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

The application uses a centered max-width container (`1200px`) on desktop with generous `24px` page margins (`16px` on mobile) and a strict `4px`/`8px` spacing scale. Primary sections breathe with `32px` to `48px` vertical rhythm so stressed citizens can scan one focal point at a time without visual crowding.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section-sm: 32px
  section-md: 48px
  page-margin: 24px
```

## Elevation & Depth

Depth is achieved primarily through surface-to-canvas tonal contrast (`#FFFFFF` cards sitting on `#F2F6FB` frost-slate) reinforced by crisp `1px` hairline icy borders (`#DCE6F2`) and ultra-subtle cool-tinted ambient shadows. Heavy drop shadows and nested multi-level borders are avoided. The sticky navigation bar uses subtle frost translucency over the hero and canvas.

## Shapes

Corners are crisp and approachable: `8px` for buttons, chips, and compact controls; `12px` for nested fact strips and dropzones; `16px` for primary cards and the citizen workbench; and `9999px` pill radii for status badges, urgency pills, and profile chips.

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Interactions are immediate and calm. Button and chip state transitions resolve in `120ms`, tab and panel switches in `200ms`, and the voice microphone pulse uses a gentle, slow `2000ms` breathing ring strictly to signify active listening readiness. All animations respect `prefers-reduced-motion` and animate only `transform`, `opacity`, and color.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

Copy is calm, plain-spoken, and action-oriented, written at an accessible reading level for citizens in distress. Avoid bureaucratic jargon where a clear phrase works ("Last Date: 15 Jan 2027" instead of "Validity Tenure Expiration"). Use sentence case for headings and labels, verb-led primary actions ("Apply on Official Portal", "Listen in Hindi", "Speak Your Problem"), and tabular numbers for all currency (`₹1,500/month`), temperatures (`4.2°C`), and toll-free helplines (`1967` / `1070`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
