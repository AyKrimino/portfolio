# Design System

Source of truth for the redesign. Code must follow these tokens and patterns.
Written for recommended Option A ("Living Topology / Signal Mesh"); tokens and
patterns are reused if the user picks another direction.

## 1. Identity

- **Idea**: a living system topology. Nodes are services, edges are message
  subjects, amber pulses are events. Calm and precise, not neon.
- **Typographic voice**: Fira Code everywhere. Tight tracking on display sizes,
  normal tracking on body, uppercase micro-labels only where text already exists.
- **Palette**: graphite (dark, default feel) and warm paper (light), **one accent**:
  signal amber. No purple/blue gradients, no multicolor status colors, no heavy blur.

## 2. Color tokens (OKLCH)

Defined in `src/app/globals.css` under `:root` (light) and `.dark`. Keep shadcn
variable names; add the `--signal*` tokens. `--accent` stays the shadcn hover surface
(ink tint), **not** the brand accent.

| Token | Dark (`.dark`) | Light (`:root`) | Use |
| --- | --- | --- | --- |
| `--background` | `oklch(0.135 0.006 150)` | `oklch(0.975 0.006 95)` | page base (graphite / warm paper) |
| `--foreground` | `oklch(0.95 0.01 95)` | `oklch(0.19 0.01 150)` | body text, headings, solid buttons |
| `--card` | `oklch(0.175 0.007 150)` | `oklch(0.995 0.003 95)` | panels |
| `--card-foreground` | `var(--foreground)` | `var(--foreground)` | panel text |
| `--popover` / `-foreground` | `oklch(0.19 0.007 150)` / fg | `oklch(1 0 0)` / fg | dialogs, sheets, menus |
| `--primary` | `oklch(0.95 0.01 95)` | `oklch(0.19 0.01 150)` | solid button fill |
| `--primary-foreground` | `oklch(0.16 0.008 150)` | `oklch(0.98 0.005 95)` | text on primary |
| `--secondary` | `oklch(0.22 0.008 150)` | `oklch(0.93 0.008 95)` | chips, toolbars |
| `--secondary-foreground` | `oklch(0.93 0.008 95)` | `oklch(0.24 0.01 150)` | text on secondary |
| `--muted` | `oklch(0.21 0.008 150)` | `oklch(0.945 0.007 95)` | quiet fills |
| `--muted-foreground` | `oklch(0.74 0.012 150)` | `oklch(0.42 0.012 150)` | secondary text (AA on bg/card) |
| `--accent` | `oklch(1 0 0 / 6%)` | `oklch(0.19 0.01 150 / 5%)` | hover tint |
| `--accent-foreground` | `var(--foreground)` | `var(--foreground)` | text on hover tint |
| `--border` | `oklch(1 0 0 / 11%)` | `oklch(0.19 0.01 150 / 13%)` | hairlines, panel borders |
| `--input` | `oklch(1 0 0 / 16%)` | `oklch(0.19 0.01 150 / 18%)` | input borders |
| `--ring` | `oklch(0.82 0.15 78)` | `oklch(0.50 0.125 62)` | focus ring (≥ 3:1 on bg) |
| `--signal` | `oklch(0.82 0.15 78)` | `oklch(0.72 0.16 75)` | accent **fills/graphics** (pulses, rules, canvas) |
| `--signal-ink` | `oklch(0.82 0.15 78)` | `oklch(0.50 0.125 62)` | accent **as text/icon** on background (AA) |
| `--signal-foreground` | `oklch(0.18 0.02 78)` | `oklch(0.16 0.015 75)` | text on solid signal fill |
| `--destructive` | `oklch(0.70 0.19 25)` | `oklch(0.55 0.20 27)` | errors only |
| `--grid-line` | `oklch(1 0 0 / 4%)` | `oklch(0.19 0.01 150 / 5%)` | background hairline grid |

Rules:
- Text and icons that carry meaning use `--foreground`, `--muted-foreground`, or
  `--signal-ink` (never `--signal` as small text on light).
- Status ("Available for opportunities", "Current", "In Progress", level dots,
  active nav, pulse) uses the signal accent — no green/yellow/gray status palette.
- Contrast target: body text ≥ 7:1, muted ≥ 4.5:1, large display ≥ 3:1, UI borders
  and focus ring ≥ 3:1, both themes. Verify before each slice commit.
- Background: flat `--background` + a faint hairline grid (`--grid-line`, 64px cells)
  drawn with CSS gradients. Remove the current circuit-board SVG background.
  No gradients on headings; headings are solid `--foreground`.

## 3. Typography

Single family: Fira Code (`--font-fira-code` via `next/font/google`, class on body).
Use tabular numerals for dates and metrics (`font-variant-numeric: tabular-nums`).

| Role | Class/token | Size | Weight | Tracking | Leading |
| --- | --- | --- | --- | --- | --- |
| Display XL (hero `h1`) | `text-display-xl` | `clamp(2.75rem, 7vw, 5.5rem)` | 700 | `-0.04em` | 0.95 |
| Display L (section `h2`) | `text-display-lg` | `clamp(1.875rem, 3.4vw, 2.75rem)` | 700 | `-0.03em` | 1.05 |
| Heading (card `h3`) | `text-heading` | `clamp(1.0625rem, 1.2vw, 1.25rem)` | 600 | `-0.015em` | 1.3 |
| Subheading / case-study `h2` | `text-subheading` | `1.25rem` | 600 | `-0.01em` | 1.35 |
| Body | base | `1rem` (hero lead `clamp(1rem, 1.4vw, 1.125rem)`) | 400 | 0 | 1.65 |
| Small | `text-sm` | `0.875rem` | 400 | 0 | 1.6 |
| Label (existing uppercase/status) | `text-label` | `0.75rem` | 500 | `0.08em` | 1.4 |
| Micro (dates, meta) | `text-micro` | `0.6875rem` | 500 | `0.02em` | 1.4 |

Rules: no added decorative labels; long prose stays in `max-w-prose` (~48rem) for
readability; headings never clip at 360 px.

## 4. Spacing and layout

- Base grid: 4 px. Use Tailwind's spacing scale.
- Page container: `max-w-6xl` (72rem) with `px-4 sm:px-6 lg:px-8`.
- Prose sections (About, Experience, Education, Projects, Resume, Contact):
  content column `max-w-3xl` (48rem) inside the container; Skills and the case-study
  grid may use the wider container.
- Section rhythm: `min-h-screen` preserved for home sections; vertical padding
  `clamp(5rem, 10vh, 7.5rem)` top/bottom; heading block margin-bottom `clamp(2.5rem, 6vh, 4rem)`.
- Gaps: panel grids `gap-4 sm:gap-5`; stacked panels `space-y-4 sm:space-y-5`;
  inline chip rows `gap-1.5`; button rows `gap-3`.
- StickyNav height: 56 px desktop, 52 px mobile; fixed offset for anchor scrolling
  uses `scroll-margin-top: 4.5rem` on sections (no scroll hijacking).
- Breakpoints: default Tailwind `sm 640`, `md 768`, `lg 1024`, `xl 1280`.
  Verify at 360, 375, 768, 1440, 1920.

## 5. Radii, borders, elevation

- `--radius: 0.25rem` (4 px). Panels and media frames: 4 px. Buttons/inputs: 4 px.
- Pills (`rounded-full`): only status badges, chips, level dots and the availability
  indicator. Not for buttons or cards.
- Borders: 1 px `--border`; hover raises to `color-mix(in oklch, var(--signal) 45%, var(--border))`.
- Elevation: flat by default. No drop shadows on panels (only overlays/dialogs use a
  shadow). No glassmorphism except a light `backdrop-blur` on the sticky nav and
  dialog overlays. No large background blurs.

## 6. Motion

| Token | Value | Use |
| --- | --- | --- |
| `--ease-standard` | `cubic-bezier(0.22, 0.61, 0.24, 1)` | hovers, toggles |
| `--ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` | entrances, reveals |
| `--ease-in` | `cubic-bezier(0.4, 0, 1, 1)` | exits |
| duration `instant` | 90 ms | color/opacity hovers |
| duration `fast` | 150 ms | buttons, chips, focus |
| duration `base` | 240 ms | panels, tilt response |
| duration `slow` | 420 ms | section reveals |
| duration `scene` | 800 ms | camera/theme transitions in 3D |
| pulse loop | 2.4 s – 3.2 s | signal pulses (data dots, current markers) |
| marquee | 45 s / 38 s linear | hero gopher and tech rows (as today) |

Rules:
- Animate `transform`, `opacity`, `filter`; avoid animating layout properties.
- Entrances: one reveal per element when it first enters the viewport: `opacity 0→1`,
  `translateY(12px→0)`, `slow` duration, stagger 60 ms, capped at 6 items. Content
  is visible by default in the static HTML (no hidden-until-JS text: reveal classes
  are added by JS, or start visible if JS/reduced-motion).
- Hover feedback ≤ 150 ms; no movement larger than 4 px; no text under the cursor moves.
- Scroll-linked effects: only inside the hero (subtle camera drift) and only while
  the hero is in view. Never hijack or smooth-scroll the page.
- `prefers-reduced-motion: reduce`: zero entrance transforms, no marquee animation
  (rows stay visible, wrap or static overflow), no tilt, no 3D animation (static
  frame). Use CSS media query + `useReducedMotion`.

## 7. Component patterns

- **Panel** (replaces shadcn `Card` look): `bg-card border border-border rounded-[4px]`,
  optional 1 px signal rule at the top that scales in on hover (`::before`,
  `origin-left scale-x-0 → 100`, 200 ms), no shadow. Padding `p-5 sm:p-6`.
- **SectionHeading**: `h2` with `text-display-lg`; preceded by a 4 px × 24 px signal
  tick and followed by a 1 px hairline rule spanning the column (CSS pseudo-elements,
  no text). Keep text exactly as today ("About", "Experience", ...). Centered only if
  the layout justifies it; default left-aligned for skimmability.
- **Buttons**: radius 4 px, height 40–44 px, monospace 14 px medium. Primary = solid
  `--primary`; secondary = 1 px border + transparent, hover `--accent` tint.
  Exception: the hero's two CTAs keep their existing text and may be visually
  primary/secondary variants. No pill buttons.
- **Chips / badges**: `rounded-full border border-border bg-transparent px-2.5 py-1
  text-xs`, optional 14 px logo; "Featured" uses signal ink; "Deep Dive"/"Current"/
  "In Progress" use signal ink on signal/10 tint. No colored fills beyond accent.
- **Timeline (Experience, Education)**: 1 px rail (`--border`), 28 px node markers on
  the rail; current/in-progress = signal dot with slow pulse ring; others = 16 px
  icon. Cards are Panels; dates right-aligned, tabular.
- **Project card**: Panel + pointer-driven CSS 3D tilt (`perspective: 1000px`,
  `rotateX/rotateY ≤ 4deg`, spring via `motion`), disabled for touch, reduced motion
  and coarse pointers. Corner tick in signal ink; case-study link emphasized.
  "Show All Projects" button stays an outline button with ▾/▴ glyph as today.
- **Skills**: category Panels in a responsive grid (`1 / 2 / 3 / 4` cols); each row
  shows logos, name, and three level ticks (advanced: all 3 `--signal`; intermediate:
  2 `--foreground/55`; beginner: 1 `--foreground/30`), with the same aria-label.
  A small "constellation" ornament (dots + connecting hairlines, CSS/SVG, aria-hidden)
  can sit in the category header.
- **Resume**: PDFViewer inside a Panel with a flat toolbar; keep every control and
  aria-label; primary "Download PDF" button unchanged in text and target.
- **Contact**: three endpoint cards (`Panel`, centered or left-aligned) with icon,
  label, detail; hover shows a signal pulse dot + arrow; `demo.gif` framed and lazy.
- **Case study**: single column `max-w-3xl`; sticky top bar (same border/blur budget as
  nav); badges as chips; requirement blocks as Panels; screenshots grid
  2/3 cols with 4 px frame; `Dialog` lightbox; tabs for documents; footer CTA same
  buttons. Optional decorative SVG "topology strip" (aria-hidden, no text).
- **Nav**: fixed top; transparent over hero, after 20 px scroll `bg-background/85
  backdrop-blur-md border-b border-border`; links 14 px, active = `text-foreground`
  with a 2 px signal underline; inactive = `text-muted-foreground`. Theme toggle is
  40×40 px with focus ring.

## 8. 3D scene conventions (hero topology)

- **Location**: `src/components/three/TopologyScene.tsx` (client, `"use client"`),
  loaded with `next/dynamic(() => import(...), { ssr: false, loading: TopologyPlaceholder })`
  from a client hero shell. Placeholder = static SVG (same box, same palette,
  `aria-hidden`), so first paint/LCP is the copy.
- **One Canvas** for the whole site. Decorative: wrapper `aria-hidden="true"`,
  `pointer-events: none`; input is read from `window` (fine pointer only); no
  focusable elements; nothing in the canvas is required to read content.
- **Scene**: procedural only, no textures/models, no postprocessing, no drei helpers.
  - Nodes: instanced low-poly icosahedrons or points, 3–5 hubs + leaves, layout
    generated once (seeded positions).
  - Edges: `LineSegments` in a single `BufferGeometry`, `--border`-ish color,
    transparent, opacity 0.35–0.55.
  - Pulses: one `Points` object with a custom `ShaderMaterial`; each pulse travels
    edge A→B with an ease and wraps to a new edge; color `--signal`; additive
    blending; size attenuation on.
  - Max: desktop 64 nodes / 140 edges / 24 pulses / ≤ 6 draw calls; mobile 28 / 60 /
    10. Geometry created once and disposed on unmount.
- **Quality tiers**: high (desktop, dpr ≤ 2, antialias on), medium (dpr ≤ 1.5,
  fewer pulses), low (dpr ≤ 1, mobile or `deviceMemory ≤ 4` or
  `hardwareConcurrency ≤ 4`, antialias off, half the pulses). Tier chosen once on
  mount from `window.innerWidth`, `navigator.deviceMemory`, `hardwareConcurrency`.
- **Pause**: `IntersectionObserver` on the canvas wrapper (threshold 0) and
  `document.visibilitychange`; when hidden or offscreen stop the loop (set
  `frameloop="never"` or equivalent) and resume on return. No timers running offscreen.
- **Scroll/pointer**: scroll drift reads `getBoundingClientRect()` of the hero in a
  passive scroll listener or rAF; clamp rotation ±6°, no React state per frame.
  Pointer parallax: max ±0.15 rad, lerped, fine pointers only.
- **Theme**: colors read from CSS custom properties (`getComputedStyle(document.documentElement)`)
  and refreshed when `next-themes` resolved theme changes; canvas background is
  transparent so the page background shows through.
- **Fallbacks**: `prefers-reduced-motion: reduce` → render a single static frame and
  stop (or the SVG placeholder if WebGL context creation fails, plus `webglcontextlost`
  handling). No WebGL → placeholder SVG remains.
- **Performance checks**: target 60 fps on mid-range phone; no long tasks at load
  (mount scene after hero copy, idle or `requestIdleCallback` with a 300 ms timeout);
  report bundle sizes in `PROGRESS.md`.
