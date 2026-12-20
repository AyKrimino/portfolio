# Immersive Mode v2 Plan

Branch: `feat/immersive-v2` (from `feat/immersive-mode` @ `cc0bed4`). Never touch `main`.
Push every commit to `origin/feat/immersive-v2`. Normal mode stays untouched.
Content freeze still holds: same copy, links, data files, routes. Only new text is
short UI microcopy listed in DECISIONS.md.

Status: **Phase 0 (audit + plan). Awaiting user approval before feature code.**

## 0. Audit of immersive v1 (as a user)

Screenshots (default viewport 500x659, could not resize the cloud browser):
- `docs/ai/screenshots/v2-audit/immersive-viewport-default.png` (home station)
- `docs/ai/screenshots/v2-audit/immersive-scrolled-panel.png` (Education station, panel open)

### What the v1 panels do on scroll
- Desktop (>=640 px): when a station becomes active, its panel auto-opens on the
  right (21-23 rem wide, top 6 rem, bottom 2.75-4.5 rem). Focus moves into the
  panel. The panel stays open while the station is active and closes on the next
  station. This is a non-modal `role="dialog"`, but it feels like a modal because
  it opens on every station change.
- Mobile (<640 px): the panel does not auto-open. The scene stays visible. Station
  action buttons open a bottom sheet (max 58 svh) on demand.
- Panel body scrolls inside (`overscroll-contain`). Page scroll still works, but
  the panel covers part of the scene and steals focus.

### What they cover
- Desktop: right third of the viewport. The camera is shifted left for Projects so
  the island stays visible, but for other stations the set sits behind/right of the
  panel and competes with it.
- Mobile: up to 58 svh of the viewport, covering most of the 3D view. The sheet
  sits above the HUD.

### What steals focus or blocks scrolling
- Opening a panel moves focus to `Close`. Esc closes and returns focus to the
  station action button. This is correct for a dialog, but because panels open on
  every scroll stop, focus jumps away from the page on each station. Keyboard
  users get pulled into a dialog repeatedly.
- The canvas wrapper is `fixed inset-0 z-0` with `touch-action: pan-y`, so wheel
  and touch scroll stay native. No scroll hijack. Good.
- The bottom sheet caps height, but on short phones the sheet plus header and HUD
  leave little scene visible.

### What feels repetitive
- All 8 stations use the same panel slide-in animation and the same layout. The
  only variation is the content.
- Panels auto-open on every station, so scrolling feels like opening 8 modals in a
  row.
- The gopher is brown (see screenshot), not the real Go gopher.
- The look is dark graphite / warm paper with amber signal. It reads as a
  dashboard, not a playful toy world.
- Navigation is scroll-only. There is no free movement, no click-to-move, no
  joystick, no mini-map jump beyond the station list.
- Interactions are limited to diorama hover/click, gopher clicks, and 3 easter
  eggs. No drawing, no routing game, no draggable skills.

### v1 strengths to keep
- Content is complete and reachable in the DOM (outline + panels).
- Quality tiers, reduced motion, no-WebGL, context loss all work.
- `/` bundle is unchanged.
- Deep links and station anchors exist.
- Procedural geometry and instancing are in place.

## 1. Art direction options

### Option 1 - "Toy Diorama Daylight" (recommended)
Bright and playful, like a stylized toy diorama. Soft gradient sky, gentle fog,
rounded chunky shapes, soft shadows. One strong Go-blue family plus warm accents.
Day/night variant tied to the theme toggle. Strong contrast between interactive
objects and background.

Palette (hex):
- Sky top: `#BFE9FF`
- Sky bottom: `#F2FAFF`
- Ground: `#DCEFF7`
- Fog: `#E8F5FB`
- Ink (text/edges): `#1F2A37`
- Go-blue family: `#5DC9E1` (light), `#00ACD7` (mid), `#007EA7` (deep)
- Warm accent: `#F59E0B`
- Success/green: `#2DBCAF`
- Card/surface: `#FFFFFF`
- Shadow: `#1F2A37` at 18% alpha

Lighting: hemisphere sky/ground + one soft directional key light with a large
penumbra. Emissive accents on interactive objects. No hard shadows on low tier.
Materials: matte plastic with a slight sheen, rounded bevels, soft ambient
occlusion baked into vertex colors. Cartoon outline via inverted hull or drei
Outlines on interactive objects only.

### Option 2 - "Neon Arcade Night"
Dark sky with neon cyan/magenta accents, glossy materials, strong bloom. Feels like
an arcade cabinet. High contrast. Risk: weakens the light theme and can tire the
eyes. Bloom cost is high on low tiers.

Palette (hex):
- Sky top: `#0B1026`
- Sky bottom: `#1A1033`
- Ground: `#0F172A`
- Ink: `#E2E8F0`
- Neon cyan: `#22D3EE`
- Neon magenta: `#F472B6`
- Warm accent: `#FBBF24`
- Surface: `#1E293B`

### Option 3 - "Paper Craft Storybook"
Warm paper tones, hand-cut shapes, soft drop shadows, muted palette. Calm and
readable. Less "game" feel, more editorial. Good for recruiters, but less playful.

Palette (hex):
- Sky top: `#FFF7ED`
- Sky bottom: `#FEF3C7`
- Ground: `#FDE68A`
- Ink: `#431407`
- Primary blue: `#0EA5E9`
- Warm accent: `#EA580C`
- Surface: `#FFFBEB`
- Shadow: `#431407` at 12% alpha

### Recommendation
Option 1 "Toy Diorama Daylight". It matches the user's request (bright, playful,
toy diorama), keeps strong contrast, supports both themes via the day/night
variant, and reuses the Go-blue family already present in the gopher SVGs.

### Gopher preview (recommended look, before wiring)
![Gopher preview](docs/ai/screenshots/v2-audit/gopher-preview.png)

Source image: `BLUE_GOPHER.png` from
`ashleymcnamara/gophers` (GitHub), saved locally as the preview. Colors still
sampled from `public/standing.svg` and the other gopher SVGs in this repo.

## 2. Gopher design spec (build as one reusable `Gopher` component)

Gopher images should come from `ashleymcnamara/gophers` (GitHub) where a 2D
image is enough (guide sprites, NPC billboards, bubbles). Selected files:
`BLUE_GOPHER.png` (base guide), `GOPHER_LAPTOP.png` (About),
`TEACHING_GOPHER.png` (Education master's), plus others that fit the data.
These are PNGs with transparent backgrounds and should be self-hosted under
`public/gophers/` (basePath-aware, WebP where size matters). The Go gopher
3D mascot itself stays procedural (see `MODEL_MANIFEST.md`) so it can animate;
use the PNGs as reference and, if needed, as billboard sprites for NPC variants.

License note: `ashleymcnamara/gophers` is CC BY-NC-SA 4.0 (non-commercial,
share-alike, attribution). This portfolio is treated as non-commercial. If
commercial use is later needed, keep the procedural gopher and drop the PNGs.

Colors (sampled from `public/standing.svg` and related gopher SVGs):
- Body: `#96D6FF` (light cyan-blue)
- Muzzle/face patch: `#E1D6B9` (cream/tan)
- Nose: `#2E3436` (near-black)
- Eyes: white `#FFFFFF` with pupil `#394455` and highlight `#FFFFFF`
- Teeth: `#FFFFFF`
- Ears: `#96D6FF` with inner `#BCE8FF`
- Arms/legs: `#96D6FF`
- Tail: `#96D6FF`
- Shadow: `#000000` at 6% alpha

Shape (procedural, rounded geometry, smooth shading):
- Tubby pear-shaped body: two stacked spheres (lower larger) or a capsule.
- Cream muzzle: small sphere on the front of the head.
- Large round white eyes with black pupils and a highlight dot.
- Two prominent white buck teeth: two small boxes/capsules.
- Small round ears: two spheres on top of the head.
- Stubby arms: two short capsules.
- Tiny tail: one small capsule.
- Optional cartoon outline via inverted hull or drei Outlines on the body group.

Props: `accessory` (`none` | `hardhat` | `laptop` | `headset` | `hood` | `padlock`
and more), `pose` (`idle` | `wave` | `jump` | `walk` | `sit`), `reactOnClick`
(boolean), `label` (optional microcopy bubble).

Animations (procedural, no rig):
- Idle breathing: scale Y 1.0 -> 1.03 on a 2.4 s sine.
- Blink: eyes scale Y to 0.1 for 120 ms every 3-6 s (random).
- Ear wiggle: small rotation on the ear spheres every few seconds.
- Head looks at pointer: yaw/pitch clamped to +/-30 deg, damped.
- Wave: arm rotation keyframes 0.8 s.
- Jump: vertical offset + squash/stretch 0.4 s.
- Squash on click: scale Y 0.85, X/Z 1.1 for 180 ms.
- Walk cycle: leg swing +/-15 deg, arm counter-swing, body bob 0.6 s per step.

Variants (guides/NPCs at stations):
- Builder with hard hat: POSIFY and backend stations.
- Laptop gopher: About station.
- Gamer with headset: game dev station (if any project fits) or Projects.
- Hooded hacker with padlock: cybersecurity station (Education master's).
- Plus any that fit the data (e.g. a reader gopher at AyatAlHaqq).

Clicking a gopher gives a squash, a short microcopy bubble, and an amber spark
burst. Bubbles are visual only and never make claims about the user.

## 3. Navigation model

Evaluate and recommend a hybrid:

- Tour: keep the existing scroll-driven camera path as the quick way to see
  everything. Scroll is only movement. No panel opens on scroll.
- Explore: the user controls the gopher through the world. Click or tap to move.
  WASD or arrow keys. Virtual joystick on touch. Proximity to a station triggers
  a gentle arrival cue (in-world label + "tap to read"), not a popup.
- Persistent toggle between Tour and Explore, always visible. Inputs never
  conflict. Scrolling never hijacked in a surprising way.

In Explore mode:
- Click/tap on the ground moves the gopher along a simple path (raycast to floor,
  lerp position, face direction).
- WASD/arrows move relative to camera. Shift runs.
- Virtual joystick (bottom-left on touch) drives movement.
- Proximity (distance < threshold) shows an anchored label and a "tap to read"
  cue. Enter/Space opens the dock for that station.
- Mini-map (top or bottom) shows stations and the gopher; clicking a station
  teleports the gopher near it (with a short hop animation).
- Collisions are simple: keep the gopher on the walkable area (island + paths).
  No physics engine.

Arrival cue is a small in-world label, not a panel. The dock updates only on
explicit open or on station change in Tour mode (and then only the heading, not
full content).

## 4. Interaction inventory (propose, build what is approved)

- Drawing: light-painting wall or air-canvas. Draw glowing strokes with mouse or
  finger. Strokes fade into particles over 6-10 s. Clear and undo controls. Touch
  support. Optional: drawn paths become a route the gopher walks along.
- Packet routing mini-game (skills area): connect nodes by dragging to route a
  message through a service network. Simple rules, quick, satisfying animation.
  No scoring pressure. Ties to the distributed-systems theme.
- Project dioramas you can manipulate: drag to rotate, click parts to trigger
  small toy-like animations (POSIFY barrier opens, a car drives through). These
  are decorative toys. All real info stays in the content panels.
- Skills as draggable nodes with spring physics (custom springs, no physics
  engine). Highlight related items only where existing data supports it (skill
  name matches a project techStack entry).
- Global pointer effects: particle brush, ripples, magnet effect on nearby
  particles.
- Discoveries: small collectible/easter-egg system with a subtle counter,
  persisted in localStorage (try/catch). Never block content behind it.
- Ambient life: small critters or gophers wandering, floating props, reactive
  environment. Respect quality tiers.

## 5. Content display system (replace the modal behavior)

Principles:
- Scrolling or moving never opens anything on its own. Scroll is only movement.
- Content never blocks the scene, scrolling, or navigation. No focus trap unless
  it is a true modal (only Credits and Settings are true modals).
- Docked, non-modal info dock:
  - Desktop: side panel (right), `role="complementary"`, labeled region.
  - Mobile: bottom sheet with three snap states: peek, half, full.
  - Shows the current station's heading and the existing short summary. Full
    existing text on expand (never reworded). Move the camera so the focused
    object stays visible next to the dock.
- Object-level detail on demand: clicking a project, role, or skill expands its
  details in the dock. Clear close button and Escape. Camera focuses the object.
- On arrival at a station: show a subtle in-world label (anchored label) and a
  small "tap to read" cue, not a panel.
- Readable typography: good line length, solid or well-contrasted backing,
  scrollable inside the dock, no walls of text over busy 3D.
- Deep links: each station and project has a hash route so a link opens that
  exact state. "Open this section in normal mode" link to the matching
  normal-mode section anchor.
- Accessibility: non-modal dock uses `role="complementary"` or a labeled region.
  Announces station changes politely (`aria-live="polite"`, short messages).
  Visible focus. Escape closes. Reduced motion shows no camera swoops.
- Remove the old popup-on-scroll logic completely, not just hide it.

Dock states:
- Collapsed: only a small handle/tab with the station name and a "tap to read"
  cue.
- Peek: heading + one-line summary + "Read more".
- Half: heading + summary + first part of content.
- Full: all existing content, scrollable.

The dock is non-modal. It never traps focus. Tab order stays normal. Escape
collapses it to peek (or closes object detail), not to nothing.

## 6. Deep links and normal-mode links
- Hash routes: `#home`, `#about`, `#experience`, `#education`, `#projects`,
  `#projects/<slug>`, `#skills`, `#resume`, `#contact`.
- Each dock view includes "Open this section in normal mode" linking to
  `/#<section-id>` (or `/projects/<slug>` for projects).

## 7. Microcopy (new text, all listed here and in DECISIONS.md)
Allowed short UI microcopy. None of these make claims about the user.
- Mode/navigation: `Tour`, `Explore`, `Mini-map`, `Jump to station`.
- Dock: `Read more`, `Collapse`, `Close`, `Open this section in normal mode`,
  `Tap to read`.
- Drawing: `Draw`, `Clear`, `Undo`, `Fade`.
- Packet routing: `Route`, `Send`, `Reset`, `Connected`.
- Discoveries: `Found`, `Collected`.
- Gopher reactions: `Hi!`, `Nice!`, `Boop!`, `Oops!`, `Yay!`.
- Hints: `Click me`, `Drag to rotate`, `Tap to read`, `Move with WASD`.
- Arrival cues: `Arrived`, `Tap to read`.
- HUD: `Station N of 8`, `Open station menu`, `Exit to normal mode`, `Credits`.

## 8. Slices (after approval)

### Slice H - Art direction tokens + new gopher
- Immersive-only tokens (scoped to `/immersive`, not `/`).
- New palette, lighting, materials, sky, fog, ground.
- Build `Gopher` component with colors, shape, animations, variants.
- Replace the brown gopher stand-in with the new Gopher at Home and About.
- Checks, screenshots, docs, commit, push.

### Slice I - Content display system
- Info dock (desktop side panel, mobile bottom sheet with peek/half/full).
- Anchored labels + "tap to read" cues.
- Deep links.
- Remove old popup-on-scroll logic completely.
- Camera focus next to dock.
- Checks, screenshots, docs, commit, push.

### Slice J - Navigation (Tour + Explore)
- Persistent toggle.
- Click/tap to move, WASD/arrows, virtual joystick.
- Proximity arrival cues.
- Mini-map with jump-to.
- Checks, screenshots, docs, commit, push.

### Slice K - Interactions
- Drawing canvas.
- Packet routing mini-game.
- Manipulable project dioramas.
- Draggable skills with springs.
- Pointer effects.
- Discoveries with localStorage.
- Ambient life.
- Checks, screenshots, docs, commit, push.

### Slice L - World dressing + polish
- Sky, ground, props, bloom on high tier.
- Performance pass, a11y pass, mobile pass.
- QA checklist, Credits.
- Checks, screenshots, docs, commit, push.

## 9. Budgets
- `/` first-load JS unchanged (no immersive tokens or code on `/`).
- `/immersive` first-load JS must not grow by more than about 15 kB vs v1.
- Lazy 3D chunk stays under about 300 kB gzip. Report actuals and justify any
  overage.
- Quality tiers (low/medium/high) still work. New effects degrade on low.
- Pause rendering offscreen/hidden. Dispose resources. No per-frame allocations.
- 60 fps target on a mid-range phone.

## 10. QA plan
- Lint, typecheck, build pass each slice.
- Screenshots at 375, 768, 1440 in both light and dark where relevant.
- Every content string from data files reachable in immersive DOM.
- `/` bundle unchanged.
- Test 375/768, reduced motion, no-WebGL, keyboard-only. Write untestable items
  into `docs/ai/QA_CHECKLIST.md` as concrete manual steps with expected results.

## 11. Approval requested
Please approve or adjust:
- Art direction (Option 1 recommended).
- Gopher design and variants.
- Navigation model (hybrid Tour + Explore).
- Interaction inventory.
- Content display system (docked non-modal dock).
- Slice order H-L.
- Budgets.

After approval, I will start Slice H.
