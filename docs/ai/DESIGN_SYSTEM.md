# Design System

Source of truth for the redesign (Option A, "Living Topology / Signal Mesh").
**Implemented in slice 1:** tokens, type scale, base styles (grid background,
focus ring, selection, reduced-motion), page shell, StickyNav, ThemeToggle.
**Implemented in slice 2:** hero restyle (display type, signal status dot, flat
buttons, 45 s / 38 s marquees) and the hero 3D topology scene (§8).
Section content restyles (panels, headings, timelines, tilt, skills) are planned
for slices 3–5 and are marked *(planned)* below.

## 1. Identity

- **Idea**: a living system topology. Nodes are services, edges are message
  subjects, amber pulses are events. Calm and precise, not neon.
- **Typographic voice**: Fira Code everywhere (`next/font/google`, class on
  `body`). No secondary font. Tight tracking on display sizes, normal tracking
  on body. Tabular numerals (`tabular-nums`) for dates and metrics.
- **Palette**: graphite (dark) and warm paper (light), **one accent**: signal
  amber. No purple/blue gradients, no multicolor status colors, no heavy blur.

## 2. Color tokens (implemented in `src/app/globals.css`)

Defined in `:root` (light) and `.dark`; exposed to Tailwind through the
`@theme inline` color map (`bg-background`, `text-signal-ink`, `bg-signal`, …).
shadcn variable names are kept; `--accent` is the shadcn hover tint, not the
brand accent. `--chart-*` and `--sidebar-*` are remapped to the same palette.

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
| `--muted-foreground` | `oklch(0.74 0.012 150)` | `oklch(0.42 0.012 150)` | secondary text |
| `--accent` | `oklch(1 0 0 / 6%)` | `oklch(0.19 0.01 150 / 5%)` | hover tint |
| `--accent-foreground` | `var(--foreground)` | `var(--foreground)` | text on hover tint |
| `--border` | `oklch(1 0 0 / 11%)` | `oklch(0.19 0.01 150 / 13%)` | decorative hairlines, panel separators |
| `--input` | `oklch(1 0 0 / 40%)` | `oklch(0.19 0.01 150 / 50%)` | control/input boundaries (≥ 3:1) |
| `--ring` | `oklch(0.82 0.15 78)` | `oklch(0.50 0.125 62)` | focus ring (≥ 3:1) |
| `--signal` | `oklch(0.82 0.15 78)` | `oklch(0.64 0.155 73)` | accent fills/graphics (≥ 3:1 on bg/card) |
| `--signal-ink` | `oklch(0.82 0.15 78)` | `oklch(0.50 0.125 62)` | accent as text/icon (≥ 4.5:1) |
| `--signal-foreground` | `oklch(0.18 0.02 78)` | `oklch(0.16 0.015 75)` | text on solid signal fill |
| `--destructive` | `oklch(0.70 0.19 25)` | `oklch(0.55 0.20 27)` | errors only |
| `--grid-line` | `oklch(1 0 0 / 4%)` | `oklch(0.19 0.01 150 / 5%)` | background hairline grid |

Rules:
- Text and icons that carry meaning use `--foreground`, `--muted-foreground`
  or `--signal-ink` (never `--signal` as small text).
- Status ("Available for opportunities", "Current", "In Progress", level ticks,
  active nav, pulses) uses the signal accent. The hero status dot is signal in
  slice 2; other section status marks follow in slices 3–5.
- `--border` is a decorative hairline and is exempt from WCAG 1.4.11. Anything
  that is a UI boundary (inputs, focus, level ticks, status dots, controls)
  uses `--input`, `--ring`, or `--signal`, all ≥ 3:1.
- Background: flat `--background` + a hairline grid (`--grid-line`, 64 px cells)
  drawn with two CSS gradients on `body`, `background-attachment: fixed`. The
  old circuit-board SVG background is removed. No gradients on headings.

### Contrast (verified with OKLCH → sRGB, WCAG 2.x)

| Pair | Dark | Light |
| --- | --- | --- |
| `--foreground` on `--background` / `--card` | 17.30 / 16.38 | 17.15 / 18.17 |
| `--muted-foreground` on `--background` / `--card` | 8.71 / 8.25 | 7.83 / 8.29 |
| `--signal-ink` on `--background` / `--card` | 11.26 / 10.67 | 5.78 / 6.13 |
| `--signal` (graphics) on `--background` / `--card` | 11.26 / 10.67 | 3.21 / 3.40 |
| `--signal-foreground` on `--signal` | 10.60 | 7.65 |
| `--primary-foreground` on `--primary` | 16.76 | 17.40 |
| `--secondary-foreground` on `--secondary` | 14.06 | 13.35 |
| `--destructive` on `--background` | 6.87 | 5.00 |
| `--input` boundary on `--background` / `--card` | 3.39 / 3.47 | 3.42 / 3.47 |
| `--ring` on `--background` | 11.26 | 5.78 |
| `--border` hairline on `--background` (decorative) | 1.25 | 1.31 |

Changes from the first draft: light `--signal` darkened from `0.72 0.16 75`
(2.36:1) to `0.64 0.155 73`; `--input` raised from 16–18 % to 40–50 %; level
ticks use `--signal` / `--muted-foreground` / `--foreground/50` (≥ 3:1 both
themes).

## 3. Typography (implemented)

Single family: Fira Code. Utilities come from `@theme` (`--text-*` keys), so
`text-display-xl`, `text-display-lg`, `text-heading`, `text-subheading`,
`text-label`, `text-micro` set size, leading, tracking and weight together.

| Role | Utility | Size | Weight | Tracking | Leading |
| --- | --- | --- | --- | --- | --- |
| Display XL (hero `h1`) | `text-display-xl` | `clamp(2.75rem, 7vw, 5.5rem)` | 700 | `-0.04em` | 0.95 |
| Display L (section `h2`) | `text-display-lg` | `clamp(1.875rem, 3.4vw, 2.75rem)` | 700 | `-0.03em` | 1.05 |
| Heading (card `h3`) | `text-heading` | `clamp(1.0625rem, 1.2vw, 1.25rem)` | 600 | `-0.015em` | 1.3 |
| Subheading / case-study `h2` | `text-subheading` | `1.25rem` | 600 | `-0.01em` | 1.35 |
| Body | base | `1rem` | 400 | 0 | 1.65 |
| Small | `text-sm` | `0.875rem` | 400 | 0 | 1.6 |
| Label | `text-label` | `0.75rem` | 500 | `0.08em` | 1.4 |
| Micro | `text-micro` | `0.6875rem` | 500 | `0.02em` | 1.4 |

The hero uses `text-display-xl` (slice 2). Section headings still use their old
classes until slices 3–5; new markup uses the utilities above. No decorative
labels are added.

## 4. Spacing and layout (shell implemented)

- Base grid: 4 px; Tailwind spacing scale.
- Page shell (`src/app/(home)/page.tsx`): `<main className="relative mx-auto
  w-full max-w-6xl px-4 sm:px-6 lg:px-8">`.
- Section wrappers: prose sections use `w-full max-w-3xl mx-auto` inside the
  shell (48 rem); Skills uses full shell width. All home sections keep
  `min-h-screen` and use `py-[clamp(5rem,10vh,7.5rem)]`.
- `section[id] { scroll-margin-top: 4.5rem; }` in the base layer.
- StickyNav: 52 px mobile (`h-[52px]`), 56 px from `md` (`md:h-14`).
- Gaps, breakpoints, hero/section internal layout: unchanged so far; restyled
  per section in later slices. Breakpoints: Tailwind defaults (`sm 640`,
  `md 768`, `lg 1024`, `xl 1280`). Verify at 360, 375, 768, 1440, 1920.

## 5. Radii, borders, elevation

- `--radius: 0.25rem` (4 px). Tailwind radius map: `rounded-sm` 2 px,
  `rounded-md` 2 px, `rounded-lg` 4 px, `rounded-xl` 6 px. New nav/toggle
  controls use `rounded-[4px]`.
- Borders: 1 px `--border`; hover raises to `color-mix(in oklch, var(--signal)
  45%, var(--border))` (planned for panels).
- Pills (`rounded-full`): only status badges, chips, level dots/ticks and the
  availability indicator. Not for buttons or cards *(planned; old markup
  converts in slices 2–5)*.
- Elevation: flat; no glassmorphism except the scrolled nav
  (`bg-background/85 backdrop-blur-md`) and dialog overlays. Old panels still
  carry shadows until their slice.

## 6. Motion (tokens implemented)

| Token | Value | Use |
| --- | --- | --- |
| `ease-standard` (`--ease-standard`) | `cubic-bezier(0.22, 0.61, 0.24, 1)` | hovers, toggles |
| `ease-out` (`--ease-out`) | `cubic-bezier(0.16, 1, 0.3, 1)` | entrances, reveals |
| `ease-in` (`--ease-in`) | `cubic-bezier(0.4, 0, 1, 1)` | exits |
| `--duration-instant` | 90 ms | color/opacity hovers |
| `--duration-fast` | 150 ms | buttons, chips, focus |
| `--duration-base` | 240 ms | panels, nav background, tilt response |
| `--duration-slow` | 420 ms | section reveals |
| `--duration-scene` | 800 ms | camera/theme transitions in 3D |
| `animate-pulse-signal` | 2.8 s loop, opacity 1 → 0.35 | signal pulses |
| marquee | 45 s / 38 s linear | hero rows (`animate-marquee` / `animate-marquee-reverse` in `@theme`, pause on hover, slice 2) |

Use `duration-[var(--duration-fast)] ease-standard` in Tailwind classes
(Tailwind v4 has no `--duration-*` utility namespace; durations are plain CSS
variables). Base CSS has a global `prefers-reduced-motion: reduce` rule that
sets animation/transition durations to 0.01 ms and `scroll-behavior: auto`.
Later slices add JS reduced-motion checks (`useReducedMotion`).

### v4 motion tokens (immersive, D42)

3D motion uses frame-rate-independent damping or critically damped springs
(see `src/components/immersive/scene/motion.ts`). No per-frame increments;
reuse vectors. Pause when hidden/offscreen; respect `prefers-reduced-motion`.

| Token | Value | Use |
| --- | --- | --- |
| `MOTION.instant` | 0.09 s | color/opacity hovers |
| `MOTION.fast` | 0.15 s | buttons, chips, focus |
| `MOTION.base` | 0.24 s | panels, nav background, tilt response |
| `MOTION.slow` | 0.42 s | section reveals |
| `MOTION.scene` | 0.80 s | camera/theme transitions in 3D |
| `MOTION.flyTo` | 1.20 s | fly-to station/object |
| `EASE.standard` | cubic-bezier(0.22, 0.61, 0.24, 1) | hovers, toggles |
| `EASE.out` | cubic-bezier(0.16, 1, 0.3, 1) | entrances, reveals |
| `EASE.in` | cubic-bezier(0.4, 0, 1, 1) | exits |
| `EASE.spring` | cubic-bezier(0.34, 1.56, 0.64, 1) | overshoot pop-ins |
| `SPRING.camera` | omega 10, zeta 1 | camera pan/zoom (critically damped) |
| `SPRING.ui` | omega 12, zeta 0.9 | dock/sheet transitions |
| `SPRING.object` | omega 18, zeta 0.85 | hover/press micro-interactions |
| `SPRING.idle` | omega 2, zeta 0.6 | idle bob/sway |

Entrance pop-ins scale 0 → 1 with ~0.12 overshoot (`popInScale`).
Idle loops use per-object phase offsets (`idlePhase`) so they read as alive.
Wind sway applies to trees/clouds (when present). Reduced motion: instant
moves, no inertia, no swoops, no idle loops.

## 7. Component patterns

Implemented in slice 1:
- **Nav** (`StickyNav`): fixed top, container `max-w-6xl px-4 sm:px-6 lg:px-8`,
  nav bar `h-[52px] md:h-14`, transparent over hero; after 20 px scroll
  `bg-background/85 border-b border-border backdrop-blur-md`. Desktop links
  14 px medium; active `text-foreground` with a 2 px `bg-signal` underline
  (`aria-current="true"`); inactive `text-muted-foreground`. Mobile:
  40 × 40 menu button (`aria-label="Open navigation"`), left `Sheet` with
  `bg-background border-r border-border`, active item `bg-accent` plus a 2 px
  left signal bar. Active-section tracking (`IntersectionObserver`,
  `rootMargin: -40% 0px -40% 0px`) unchanged; scroll state is also set on mount.
- **ThemeToggle**: 40 × 40, `rounded-[4px]`, muted icon, `hover:bg-accent`,
  `aria-label="Toggle dark mode"`; 40 × 40 placeholder until mounted.
- **Focus**: base `:focus-visible { outline: 2px solid var(--ring);
  outline-offset: 2px; }`. Verified on hero CTA (2 px solid ring, 2 px offset).
- **Selection**: `::selection` = signal fill, signal-foreground text.

- **Hero** (slice 2, implemented): copy unchanged; `h1` `text-display-xl` (no
  gradient); status pill with signal dot + `animate-pulse-signal` halo; buttons
  44 px high, `rounded-[4px]`, primary solid / secondary bordered; gopher and
  tech marquees 45 s / 38 s, same images and alt; scroll cue with slow pulse.

*(planned, slices 3–5)*:
- **Panel** replaces the shadcn `Card` look: `bg-card border border-border
  rounded-[4px]`, optional 1 px signal rule scaling in on hover, no shadow,
  padding `p-5 sm:p-6`.
- **SectionHeading**: `h2` `text-display-lg`, 4 × 24 px signal tick, 1 px
  hairline rule; existing text unchanged.
- **Buttons**: radius 4 px, height 40–44 px, 14 px medium. Primary = solid
  `--primary`; secondary = 1 px border + transparent, hover `--accent`.
- **Chips / badges**: `rounded-full border border-border bg-transparent px-2.5
  py-1 text-xs`; Featured = signal ink; Deep Dive/Current/In Progress = signal
  ink on `bg-signal/10`.
- **Timeline** (Experience, Education): 1 px rail, 28 px nodes; current =
  signal dot with `animate-pulse-signal` ring; others = 16 px icon.
- **Project card**: Panel + pointer CSS 3D tilt (`perspective: 1000px`,
  rotate ≤ 4°, `motion` spring), off for touch/coarse/reduced motion.
- **Skills**: category Panels (1/2/3/4 cols); rows with logos, name, three
  ticks (advanced `--signal`, intermediate `--muted-foreground`, beginner
  `--foreground/50`), same aria-label; optional aria-hidden constellation SVG.
- **Resume / Contact / Case study**: framed panel, endpoint cards, badges,
  lightbox, tabs and CTA keept as-is in behavior; restyled per DESIGN_BRIEF.

## 8. 3D scene conventions (hero topology, slice 2)

- **Location**: `src/components/three/TopologyScene.tsx` (client, `"use client"`),
  loaded with `next/dynamic(() => import(...), { ssr: false, loading: TopologyPlaceholder })`
  from a client hero shell. Placeholder = static SVG (same box, same palette,
  `aria-hidden`), so first paint/LCP is the copy.
- **One Canvas** for the whole site. Decorative: wrapper `aria-hidden="true"`,
  `pointer-events: none`; input read from `window` (fine pointer only); no
  focusable elements; nothing in the canvas is required to read content.
- **Scene**: procedural only, no textures/models, no postprocessing, no drei.
  - Nodes: instanced low-poly icosahedrons or points, 3–5 hubs + leaves, seeded.
  - Edges: `LineSegments` in one `BufferGeometry`, border-ish color, opacity
    0.35–0.55.
  - Pulses: one `Points` with custom `ShaderMaterial`, travelling edge A→B,
    color `--signal`, additive blending, size attenuation.
  - Max: desktop 64 nodes / 140 edges / 24 pulses / ≤ 6 draw calls; mobile 28 /
    60 / 10. Geometry created once and disposed on unmount.
- **Quality tiers**: high (desktop, dpr ≤ 2, antialias on), medium (dpr ≤ 1.5,
  fewer pulses), low (dpr ≤ 1, mobile or `deviceMemory ≤ 4` or
  `hardwareConcurrency ≤ 4`, antialias off, half the pulses). Chosen once on
  mount.
- **Pause**: `IntersectionObserver` on the canvas wrapper + `visibilitychange`;
  no timers offscreen.
- **Scroll/pointer**: hero-only scroll drift (clamped ±6°, no state per frame);
  fine-pointer parallax ±0.15 rad, lerped.
- **Theme**: colors read from CSS custom properties (`getComputedStyle`) and
  refreshed when `next-themes` resolved theme changes; transparent canvas.
- **Fallbacks**: reduced motion → one static frame; no WebGL /
  `webglcontextlost` → placeholder SVG remains.
- **Perf**: mount after hero copy (idle or `requestIdleCallback` with 300 ms
  timeout); target 60 fps on mid-range phone; report bundle sizes in
  `PROGRESS.md`.

Implemented (slice 2): `src/components/three/{HeroTopology,TopologyScene,
TopologyPlaceholder,topology-data}.ts(x)`; overlay masked with a radial gradient
that keeps copy clear, `opacity-70` light / `opacity-80` dark; 3 draw calls
(edges, instanced nodes, pulse points); colors resolved from CSS vars through a
1×1 canvas; pause via `IntersectionObserver` + `visibilitychange` changing R3F
`frameloop` to `"never"`; reduced motion uses `frameloop="demand"` (one static
frame); no-WebGL and `webglcontextlost` keep the placeholder. Tier counts:
high 64/140/24, medium 48/110/16, low 28/60/10. Lazy 3D payload: 251.6 kB gzip
/ 209.1 kB brotli (scene 8.2, R3F 52.0, three core 103.1, three WebGL 88.3 gz).
