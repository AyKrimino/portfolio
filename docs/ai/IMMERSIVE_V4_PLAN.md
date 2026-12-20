# Immersive Mode v4 Plan

Fourth iteration of the immersive mode (`/immersive`). Branch `feat/immersive-v4`,
created from `main` (which contains the merged immersive mode v3, credits and
mascot update). Never touch `main`.

Status: **Phase 0 (audit + plan) — awaiting user approval.**

## 0. Summary

v3 made the world touchable: interactable registry, hit targets, characters,
props, secrets, and a QA pass. The user now wants a bigger step: replace the
guided scroll rail with **open-world drag navigation** (like an infinite
canvas, but in 3D), **redo the skills area** (the current spheres read as
"empty balls"), raise **animation quality**, and give the world a **curved
earth + space** look. Keep what works (info dock, bottom sheet, registry,
keyboard mirror, gesture rules, quality tiers, fallbacks, credits). Update
those for the new navigation instead of rebuilding them.

## 1. Audit of the current immersive mode

Audit done on the live route at desktop width (~1440) in dark theme; the
structure is the same at 768/375. Source: `ImmersiveShell.tsx`,
`scene/ImmersiveScene.tsx`, `scene/path.ts`, `scene/SkillsStation.tsx`,
`panels/SkillsPanel.tsx`, `quality.ts`.

### 1.1 Scroll navigation (what it feels like today)

- The page is a tall native spacer (`1100svh` mobile, `1000svh` md+). Scroll
  progress 0..1 maps to 8 stations along one `CatmullRomCurve3`
  (`path.ts`). The camera is sampled from that curve into reused vectors.
- Feel: a **guided rail ride**. The user scrolls, the camera glides along a
  fixed path from Home to Contact. There is no free look, no pan, no zoom.
  Station jumps happen through the mini-map, keyboard, or deep links
  (`#section-id`), and they animate along the same curve.
- Pros: predictable, accessible, no disorientation, works with reduced motion
  (snap), cheap on GPU.
- Cons: the world reads as a corridor; the user cannot explore; on mobile the
  tall spacer means long thumb scrolling and pull-to-refresh risk; the
  "infinite canvas" feel the user wants is impossible on a rail.
- Conclusion: remove the scroll driver entirely. The canvas fills the
  viewport and the camera is driven by drag/zoom/fly-to.

### 1.2 Skills area (empty-looking balls)

- `SkillsStation.tsx`: 4 category hubs on pedestals, skill nodes as one
  instanced sphere mesh coloured and sized by level (advanced = signal/large,
  intermediate = warm/mid, beginner = paper/small), connecting lines on
  medium/high, slow orbit.
- Problems:
  - The logos live only in the DOM `SkillsPanel`, not in 3D. In 3D the
    user sees coloured spheres with no label, so they read as "balls with
    nothing on them".
  - Sizing by level implies a proficiency ranking. The new rule forbids
    encoding proficiency, size-by-skill-level, or ordering that implies
    ranking.
  - 35 separate nodes as one instanced mesh is cheap, but at overview they
    are tiny and unreadable; there is no semantic zoom.
  - No per-node interaction in 3D (tapping a node does nothing; only the
    station action button opens the panel).
- Conclusion: replace with the solar-system design (section 3): 4 planets at
  overview, skills appear as orbiting logo tokens on zoom/tap.

### 1.3 Animation quality problems

- Motion exists but is light: idle bob/sway, glyph rotation and pulse, LED
  rows lighting up on approach, dust motes, steam puffs, gopher head-turn and
  squash.
- Issues:
  - Camera motion is a damped progress value (`~6/s`), not critically
    damped; no momentum, no spring. Panel slide-in uses CSS keyframes, not
    springs.
  - Idle loops are subtle and mostly in phase; nothing has strong secondary
    motion (ears, tails, arms, antennas, flags).
  - Hover/press micro-interactions are limited (pad glow on projects, squash
    on gopher). No squash-and-stretch, anticipation or follow-through on most
    objects.
  - No wind sway (no trees/clouds yet), no entrance pop-ins with overshoot,
    no phase offsets that read as alive.
  - Character reactions to nearby characters are minimal.
- Conclusion: define a motion-token system and use springs/damping everywhere
  (section 4).

### 1.4 Edges look flat or empty

- The world is a linear path over a flat `MeshSea` shader plane (grid +
  amber pulses). Fog fades 22..82. Beyond the last station there is nothing;
  the horizon is a flat fog line.
- No curvature, no cloud layers, no stars, no planets, no parallax layers,
  no world-edge dissolve. The ground plane is flat and ends in fog.
- Empty space around the path has only a few props from the v3 dressing pass;
  vignettes are sparse.
- Conclusion: curved-earth bend, cloud layers, space dressing, world-edge
  dissolve, parallax (section 5).

### 1.5 What works and must be kept

- Info dock / bottom sheet (`StationPanel`, `StationActions`), auto-open on
  arrival, focus restore, Esc.
- Interactable registry + coverage check (`scripts/check-interaction-coverage.mjs`).
- Keyboard mirror (DOM outline + station action buttons).
- Gesture rules (tap threshold ~250 ms / ~8 px).
- Quality tiers, fallbacks (WebGL missing, reduced motion, low-end notice,
  context loss).
- Credits (no Ferris; gopher + Tux only; verified entries).
- Content freeze and `/` bundle budget.

These stay. They are updated for drag navigation (e.g. the mini-map becomes
"tap to fly", the progress bar becomes a zoom/position indicator or is
replaced).

## 2. Navigation: open world, drag to move

### 2.1 Core model

- The immersive page does not scroll. The canvas fills the viewport:
  `100dvh`, safe-area insets, `overflow: hidden`, `overscroll-behavior: none`,
  `touch-action: none` on the canvas.
- Remove the tall spacer and the scroll-driven camera logic completely
  (`path.ts` curve sampling for scroll progress goes away; the curve may
  remain as a suggested tour path).
- Drag on empty space pans the camera across the world with momentum and
  smooth damping (frame-rate independent). One finger on touch.
- Zoom: mouse wheel, pinch on touch, +/- keys, with min/max limits and
  eased changes. Trackpad two-finger scroll pans; Ctrl/Cmd+wheel and pinch
  zoom. Optional limited rotation (right-drag or two-finger twist) only if
  it feels good; polar angle constrained so the user never feels lost.
- Soft elastic world bounds; the world edge is handled visually (section 5).
- Semantic zoom: zoomed out shows the whole archipelago with big simple
  landmarks; zooming in reveals labels, details and small props; closer still
  enables object-level interaction. LOD per zoom level so far-away detail is
  skipped.
- Tap an object or station: smooth fly-to (ease with a slight arc: pull
  out then in) and open its description in the info dock. Double-tap or
  double-click zooms to the object.
- Orientation aids: minimap (tap to fly), "fit all / home" button,
  compass-style hint toward off-screen stations (edge arrows or signposts),
  clear cursor states (grab, grabbing, pointer).
- Optional "Guided tour" button auto-flies through the stations in order
  (replaces the old scroll tour).
- Keyboard: arrows or WASD pan, +/- zoom, Home to fit all, Tab walks the
  interactables in station order. Reduced motion: no inertia, no swoops,
  short crossfades or instant moves.
- Gesture arbitration (extend existing rules): drag on empty space = pan,
  drag on a draggable object = move it, active tool owns the drag, a tap is
  short and nearly still. The page must never zoom or pull-to-refresh by
  accident on mobile.

### 2.2 World layout (2D archipelago on the ground plane)

Stations become islands on a flat ground plane, not a line. Proposed layout
(tunable; distances in world units, y = 0 ground):

| Station | Position (x, z) | Notes |
|---|---|---|
| Home (hero) | (0, 0) | Large central island; starting point; arch + glyph |
| About | (28, -12) | Workbench island, east of hero |
| Experience | (-24, -26) | Server-rack island, north-west |
| Education | (14, -40) | Desk + blackboard island |
| Projects | (-30, -58) | Long island with dioramas |
| Skills | (32, -52) | Planet cluster (solar system) |
| Resume | (-8, -78) | Lectern island |
| Contact | (12, -92) | Post-box island, far south |

- Islands connected by glowing paths / bridges / signposts so the route reads
  as a designed archipelago, not a scatter.
- Hero island is the largest and sits at the center; other islands shrink with
  distance for depth.
- Soft elastic bounds: a large radius (e.g. 120 units) beyond which the
  camera eases back; the edge dissolves into cloud + space (section 5).
- Minimap shows all 8 islands as dots; tapping a dot flies there.

### 2.3 Intro (optional)

- Short, skippable fly-in from space down through the clouds to the hero
  island. Skipped automatically with reduced motion and remembered after the
  first visit (localStorage, try/catch). New microcopy: "Skip intro".

## 3. Skills redesign

Problem: ~33 skills in 4 categories, too many to show as separate objects at
once; current spheres read as empty balls; level sizing implies ranking.

### Option A — Solar system (recommended)

- Each category is a planet (4 planets): Languages, Frameworks & Libraries,
  Databases & Message Brokers, Tools. Each planet has its own look (colour,
  surface pattern, rings) and a station-like label.
- Overview shows just the 4 planets.
- Zooming in or tapping a planet flies in and reveals its skills as small
  orbiting tokens (badge, coin or hex tile) carrying that skill's existing
  logo from `public/` (the same SVG/PNG normal mode uses). Do not redraw or
  alter the logos.
- Name labels appear only on hover, focus, or when zoomed in close.
- Performance: rasterize the logos into a texture atlas and render all tokens
  of a category (or all skills) with an `InstancedMesh`, so it is one or a few
  draw calls. Billboard or camera-facing where it helps readability.
- Tapping a token highlights it, plays a small animation, and shows its name
  in the dock; tapping a planet shows the category description from the
  existing content. If a skill has no description in the data, show only its
  name and category.
- Neutral: no proficiency, no size-by-level, no ordering that implies
  ranking. Visible order and sizes are neutral (alphabetical or data order,
  equal token size).
- DOM outline and keyboard mirror list every skill by name (already required).

Pros: clear hierarchy, neutral, scalable, performant via instancing, reuses
existing logos. Cons: orbiting tokens can be hard to tap on mobile at small
zoom; needs semantic zoom + generous hit proxies (min 44 px effective).

### Option B — Graph / constellation

- Skills as nodes (logos) with edges showing relations (shared projects,
  category).
- Pros: shows relationships.
- Cons: cluttered on mobile, implies hierarchy through layout, harder to read
  33 items, more draw calls, edges need meaning we do not have in the data.

### Option C — Tech tree panel

- A DOM panel listing skills grouped by category with logos, no 3D tokens.
- Pros: accessible, simple, zero 3D cost, perfect for keyboard/screen reader.
- Cons: less immersive; breaks the 3D feel if used alone.

### Recommendation

Option A for the 3D view, with Option C as the accessibility/keyboard mirror
(the DOM outline already lists every skill by name, and the `SkillsPanel`
already shows logos + levels). This keeps the 3D view immersive while the
DOM stays the source of truth for a11y.

## 4. Motion system

Define tokens in `DESIGN_SYSTEM.md` and use them everywhere:

- Tokens: easing curves (ease-out cubic, spring), durations (fast ~120 ms,
  base ~240 ms, slow ~480 ms), spring parameters (stiffness/damping).
- All camera, UI and object motion uses frame-rate-independent damping or
  springs (no hard-coded per-frame increments).
- Camera: critically damped pan and zoom, momentum, eased fly-to with a
  slight arc, subtle parallax with pointer on desktop.
- Objects: staggered entrance pop-ins as areas come into view (scale with
  slight overshoot), hover and press micro-interactions (squash and stretch,
  anticipation, follow-through), idle loops with phase offsets so nothing
  moves in unison (floating bob, rotating rings, antennas, flags), wind sway
  for trees and clouds.
- Characters: secondary motion (ears, tails, arms), look-at, blinking, and
  reactions to nearby characters.
- UI: spring transitions for the dock and bottom sheet.
- Technical: no per-frame allocations, reuse vectors and quaternions,
  `useFrame` budgets, pause when hidden or offscreen, everything respects
  `prefers-reduced-motion`.

## 5. World look: curved earth, clouds, planets, stars

### 5.1 Curved horizon

Preferred technique: a shared "curved world" bend applied through
`onBeforeCompile` (or a custom shader) to the ground, islands, clouds and
props, driven by one uniform, with atmospheric haze, a fresnel rim glow at the
limb, and a gradient sky that deepens to space with altitude and distance.

Raycasting strategy: **keep the interactive play area flat**. Curvature
starts beyond an interaction radius (e.g. 60 units), so all stations, hit
proxies and object interaction live on flat geometry. Raycasts use unbent
geometry and need no compensation. Only far geometry (ground beyond the
radius, clouds, sky) is bent. This is the simplest and safest choice;
document and test taps near the curve.

The world edge: where bounds end, the ground rolls off the horizon and
dissolves into cloud and space instead of a hard edge.

### 5.2 Clouds

Many more, in layers at different depths with parallax: low puffy clouds
around islands, high streaky ones, a sea-of-clouds floor. Use instanced
billboards or low-poly puffs, slow drifting, soft fake shadows on the
ground, limited overdraw (`depthWrite: false`, capped layers). Scale count
by quality tier.

### 5.3 Space

Twinkling starfield (instanced points or shader, tiered counts), subtle
nebula gradient, several distant planets (ringed, banded, cratered, glowing)
and moons with slow orbits, asteroid belts, an occasional shooting star or
comet, satellites and a space station relaying the amber "signal" pulses to
ground stations, aurora at the horizon. Far layers move less than near ones
when panning (parallax).

### 5.4 Theme and contrast

- Everything is original design (no franchise or branded objects). Strong
  contrast between interactive content objects and decoration; decoration is
  tappable only for a light reaction, as before.
- Day and night tied to the existing theme toggle: night shows more stars
  and glow, day shows more clouds and warm light.
- Characters fit the theme: astronaut gopher on a floating pad, a gopher
  with a rocket, Tux in a space suit, the duck, robot and beetle as space
  explorers, a little UFO. Add a few new secret discoveries.

## 6. Technical rules and budgets

- No new dependencies without asking first. No physics engine. No runtime
  CDN fetches. Self-host assets with basePath-aware paths.
- Budgets: `/` unchanged; `/immersive` first-load JS grows by about 10 kB at
  most; lazy 3D chunks stay under about 400 kB gzip in total (report
  actuals and justify any overage).
- Per tier, report draw calls and triangles at three representative camera
  positions (overview, station, closeup). Targets: about 200 draw calls or
  less high, 120 or less medium, 60 or less low.
- Star, cloud and character counts scale by tier. Add dynamic resolution
  scaling (lower DPR when frame time is high, recover when it is low).
- Frustum culling, LOD by zoom, instancing, shared geometries and materials,
  dispose on unmount, pause when hidden. Keep WebGL-unavailable,
  reduced-motion and low-end fallbacks working. Mobile target is 60 fps on a
  mid-range phone, with a clear notice if the device cannot keep up and an
  easy switch to normal mode.
- Credits: keep `CREDITS.md` and the Credits panel accurate. Logos in skills
  are existing project assets used as-is.

## 7. Slices (after approval)

- **S. Navigation core**: pan, zoom, momentum and fly-to camera controller;
  remove scroll logic; gesture arbitration; keyboard; minimap and fit-all;
  archipelago re-layout.
- **T. Motion system**: tokens, springs and damping, entrance and idle
  animations, camera polish, dock transitions.
- **U. Skills solar system**: planets, instanced logo tokens, semantic zoom,
  dock integration, a11y outline.
- **V. Curved world and sky**: bend shader and raycast strategy,
  atmosphere, world edge, sky gradient, clouds with parallax.
- **W. Space dressing**: stars, planets, moons, comets, satellites,
  space-themed characters and discoveries, optional intro fly-in.
- **X. Performance** (dynamic resolution, tiers, culling), accessibility,
  mobile pass, QA checklist, README and docs cleanup.

### Gate after every slice

- `npm run lint`, `npm run typecheck`, `npm run build` pass.
- Screenshots at 375, 768 and 1440 (or a clear note of what could not be
  captured).
- Interactable coverage check passes and every content string is still
  reachable.
- `/` bundle unchanged.
- Report draw calls, triangles and frame time per tier.
- Update `PROGRESS.md` and `DECISIONS.md`.
- Commit in small focused commits; push the branch.
- Summary of at most 5 lines; wait for "continue".

## 8. New microcopy (to be listed in DECISIONS.md before implementation)

- "Skip intro" (intro fly-in).
- "Fit all" / "Home" (fit-all button).
- "Guided tour" (auto-fly button).
- Possibly "Grab"/"Grabbing" cursor hints are CSS only, no text.
- All other strings reuse the existing pool (speech lines unchanged).

No new speech lines; reuse the shared 30-line pool. No invented facts,
including no invented skill levels or ratings.

## 9. Open questions for approval

1. Curved-world raycast choice (flat play area) — recommended; confirm.
2. Solar system token shape (badge / coin / hex tile) — recommend hex tile
   for a tech feel; confirm.
3. Limited rotation: include or drop? Recommend: include but constrained
   (polar angle 30..80 deg) and only on desktop; drop on touch unless
   two-finger twist feels good.
4. Intro fly-in: include in slice W or defer? Recommend include, skippable.
5. Go gopher license note (CC BY 3.0 vs source's CC BY 4.0) still flagged
   from v3; no change requested here.
