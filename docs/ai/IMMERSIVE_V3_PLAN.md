# Immersive Mode v3 Plan

Third iteration of the immersive mode (`/immersive`). Branch `feat/immersive-v3`,
created from `feat/immersive-v2` (accepted). Never touch `main`.

Status: **Phase 0 (audit + plan) — awaiting user approval.**

## 0. Summary

v2 shipped a working world with stations, panels, and a small amount of
interaction. v3 makes the world **touchable everywhere** and **alive**: every
content entity has a touchable object, characters and mascots populate the
world, and decorative props fill empty space. The info dock / bottom sheet
system from v2 is reused; no second panel system is built.

## 1. Audit of the current immersive mode

### 1.1 Files and structure

The immersive route lives in `src/components/immersive/`. Key files:

- `ImmersiveShell.tsx` — state, scroll driver, panels, station actions.
- `scene/ImmersiveScene.tsx` — R3F Canvas, camera rig, all stations.
- `scene/*Station.tsx` — 8 station sets (Home, About, Experience, Education,
  Projects, Skills, Resume, Contact).
- `scene/Gopher.tsx` — procedural gopher with 6 accessories and 5 poses.
- `scene/InteractionLayer.tsx` — global tap ripple + particle burst.
- `panels/StationPanel.tsx` — non-modal dock / bottom sheet (always expanded).
- `panels/*Panel.tsx` — 8 content panels.
- `ImmersiveOutline.tsx` — sr-only canonical copy.
- `StationActions.tsx` — DOM buttons mirroring canvas objects.
- `stations.ts`, `credits.ts`, `model-config.ts`, `useEligibility.ts`.

### 1.2 Coverage table: every object and area

| # | Object / area | Interactive? | What it does today | Content entity | Notes |
|---|---|---|---|---|---|
| 1 | Home arch / doorway | No | Decorative only | Station (Home) | Not wired to open panel |
| 2 | Home gopher mascot | Yes (click) | Squash + wave | Decoration (mascot) | No content; speech bubble missing |
| 3 | Home mesh sea | No | Decorative | Pure decoration | Tap ripple only |
| 4 | About workbench | Yes (action button) | Opens About panel | Station (About) | Canvas click not wired; only DOM button |
| 5 | About gopher copy | No | Decorative | Decoration | Small gopher, no interaction |
| 6 | Experience rack 1 | Yes (action button) | Opens Experience panel, role 1 expanded | Role (asteroidea-freelance) | Canvas click not wired |
| 7 | Experience rack 2 | Yes (action button) | Opens Experience panel, role 2 expanded | Role (asteroidea-internship) | Canvas click not wired |
| 8 | Education desk | Yes (action button) | Opens Education panel | Station (Education) | Canvas click not wired |
| 9 | Projects diorama 0 (POSIFY) | Yes (click + action) | Focus camera + open panel | Project (posify) | Full interaction |
| 10 | Projects diorama 1 (SysAct) | Yes (click + action) | Focus camera + open panel | Project (sysact) | Full interaction |
| 11 | Projects diorama 2 (AyatAlHaqq) | Yes (click + action) | Focus camera + open panel | Project (ayat-al-haqq) | Full interaction |
| 12 | Projects diorama 3 (Classroom LMS) | Yes (click + action) | Focus camera + open panel | Project (classroom-lms) | Full interaction |
| 13 | Projects diorama 4 (ResumeGen) | Yes (click + action, with Show all) | Focus camera + open panel | Project (resume-generator) | Only visible with Show all |
| 14 | Projects diorama 5 (ClassicPhp Store) | Yes (click + action, with Show all) | Focus camera + open panel | Project (classic-php-store) | Only visible with Show all |
| 15 | Projects diorama 6 (Donation System) | Yes (click + action, with Show all) | Focus camera + open panel | Project (donation-system) | Only visible with Show all |
| 16 | Skills station button | Yes (action button) | Opens Skills panel | Station (Skills) | No individual skill node interaction |
| 17 | Skills constellation nodes | No | Decorative only | Skill (35 items) | No tap to filter or highlight |
| 18 | Resume station button | Yes (action button) | Opens Resume panel | Station (Resume) | No lectern click |
| 19 | Contact email beacon | Yes (action button) | Opens Contact panel | Contact (email) | No beacon click |
| 20 | Contact github beacon | Yes (action button) | Opens Contact panel | Contact (github) | No beacon click |
| 21 | Contact linkedin beacon | Yes (action button) | Opens Contact panel | Contact (linkedin) | No beacon click |
| 22 | Station zones (floor + background) | No | Nothing | Station (all 8) | No large hit zones |
| 23 | Empty edge space | No | Nothing | Pure decoration | Not filled |
| 24 | Mesh sea | No | Decorative | Pure decoration | Tap ripple only |

### 1.3 Gaps identified

1. **No station zones**: Tapping empty floor/background in a station does nothing.
   There is no large invisible hit zone per station.

2. **No individual skill node interaction**: The 35 skill nodes in the constellation
   are decorative. Tapping one does not highlight or filter.

3. **No individual contact beacon interaction**: The beacons are only reachable via
   DOM action buttons, not by tapping them in 3D.

4. **No Home station panel trigger**: The arch and gopher do not open a Home panel
   (Home has no panel today; it shows hero text in the outline).

5. **No character speech bubbles**: Gophers react visually but have no speech bubble.

6. **No decorative prop interactions**: Empty space has no props to tap.

7. **No discoverability aids**: No coachmark, no "show interactive objects" button,
   no idle shimmer.

8. **No gesture arbitration**: Tap vs drag is not formally defined; the canvas uses
   `touch-action: pan-y` but there is no tap detection with movement threshold.

9. **No keyboard mirror list**: The DOM mirror list of interactables does not exist
   as a visible or hidden compact panel; only station action buttons exist.

10. **No secrets / discoveries**: The discoveries counter does not exist yet.

### 1.4 What works well and must be kept

- The info dock / bottom sheet system (`StationPanel`, `StationActions`).
- Quality tiers, fallbacks, reduced motion, no-WebGL path.
- The content freeze (same copy, data, routes).
- The scroll-driven camera path and keyboard stepping.
- The sr-only outline as canonical copy.
- The panel open/close/focus-restore flow.

## 2. Interaction design

### 2.1 Interactable registry

A single source of truth: `src/lib/immersive-interactables.ts` (or a module
inside `src/components/immersive/`). Each entry maps:

- `id`: stable string (e.g. `project-posify`, `station-about`, `skill-go`).
- `entityType`: `station | project | role | education | skill | resume | contact | decoration`.
- `entityId`: the id in `src/data/*` (or null for decoration).
- `descriptionSource`: a key pointing to the data or copy that feeds the panel
  (e.g. `projects[0]`, `EXPERIENCE[0]`, `ABOUT_PARAGRAPHS`).
- `tapBehavior`: `open-panel | focus-camera | filter-skill | open-link | react-only | react-and-bubble`.
- `cameraFocus`: optional focus shot (position + target) for camera tween.
- `animation`: name of the reaction animation (`squash`, `wobble`, `pulse`, `spin`).
- `feedback`: particle burst, ripple, highlight, speech bubble.
- `hitProxy`: size and shape of the invisible hit target (min 44 px effective).
- `keyboardOrder`: index in the DOM mirror list.

The full registry is documented in `docs/ai/INTERACTION_MAP.md`.

### 2.2 Behavior spec

**Tapping a content object:**
1. Camera tweens to the object's focus shot (if defined), 800 ms, instant under
   reduced motion.
2. The object plays its reaction animation (squash, wobble, pulse).
3. A particle burst fires at the tap point.
4. The description opens in the info dock (desktop) or bottom sheet (mobile).
   On mobile the sheet opens in peek state so the object stays visible.
5. Tapping another object updates the dock smoothly (no close/reopen flicker).

**Station zones:**
- Each station has a large invisible hit zone covering its floor and background.
- Tapping the zone (not on top of another object) opens that station's section
  description in the dock.
- Objects inside the zone take priority over the zone (raycast order).

**Decorative objects and characters:**
- React only: animation, particles, short speech bubble from a pool of ~30 lines.
- No description is shown. No invented content.
- Speech bubbles use light dev humor only. No claims about the user.

**Hit targets:**
- Invisible hit proxies with generous size (min 44 px effective on screen).
- Desktop: pointer cursor + hover highlight (emissive/outline).
- Touch: brief pulse on tap down.

**Discoverability:**
- One-time dismissible coachmark: "Tap objects to explore" (stored in localStorage).
- Persistent "Show interactive objects" button: pulses all touchable things for 3 s.
- Subtle idle shimmer on important objects (content objects, not decoration).

**Gesture arbitration:**
- A tap = short press with little movement (~250 ms, ~8 px threshold).
- Tour mode (default): drags scroll the page; only taps interact.
- Explore mode: drags move/look around (camera orbit within station).
- When a tool (Draw, Fling) is active: drags belong to the tool.
- Active tool is visually obvious (highlighted button, cursor change).
- Native page scroll on touch must never break because of the canvas
  (`touch-action: pan-y` on canvas, tap detection in JS).

**Keyboard and screen readers:**
- Every interactable reachable by keyboard in station order.
- DOM mirror list: visually hidden or in a compact "Interactive objects" panel.
- Enter/Space activates with the same result as a tap.
- Focused objects get a visible 3D highlight (emissive ring).
- No keyboard trap.

**Tapping empty space:**
- No panel opens. Subtle ripple only (existing InteractionLayer).

### 2.3 Coverage check

A script (`scripts/check-interaction-coverage.mjs` or similar) that:
1. Reads all content entities from `src/data/*` (projects, experience, education,
   skills, resume, contact, home, about).
2. Reads the interactable registry.
3. Fails if any content entity has no touchable object.
4. Fails if a touchable object claiming a content entity has no description source.
5. Decoration entries may map to no entity (no failure).

Run as `npm run check:interactions` (added to package.json scripts).

## 3. Character and prop plan

### 3.1 Gopher variants

Extend the `Gopher` component with more accessories and poses:

**Accessories (new):**
- `builder` (tool belt + hardhat, already have hardhat)
- `laptop` (already have)
- `headset` (already have, rename to `dj` with headphones)
- `hood` (already have, rename to `hacker`)
- `padlock` (already have)
- `astronaut` (helmet + suit)
- `chef` (hat + apron)
- `firefighter` (helmet + hose)
- `book` (holding a book)
- `sleeping` (zzz particles, closed eyes)
- `waving` (pose, not accessory)

**Poses (new):**
- `sit` (already have)
- `wave` (already have)
- `jump` (already have)
- `walk` (already have)
- `idle` (already have)
- `run` (new: faster walk with arm swing)
- `carry` (new: holding something, walking)
- `highfive` (new: arm raised, palm out)

**Colors:** Real Go-gopher colors sampled from `public/standing.svg` and other
gopher SVGs. The current procedural colors (`#96d6ff` body) match the SVG
reference. Keep them.

### 3.2 Tux (Linux penguin)

Build procedurally in the same chunky toy style:
- Black body, white belly, orange feet and beak.
- Chunky rounded forms, big eyes.
- Poses: idle, waddle, slide (on ice patch), wave.
- Behaviors: waddles, slides on ice patch, looks at cursor.

### 3.3 Ferris (Rust crab)

Friendly cameo:
- Orange/red crab body, googly eyes on stalks.
- Scuttles sideways, waves a claw.
- Small, appears near the Rust skill node or as a secret.

### 3.4 Character behaviors

- Wandering: characters move along predefined paths within their station zone.
- Sitting: characters sit on props (crates, rocks).
- Waving at pointer: head/eyes track cursor on fine pointers.
- Looking at cursor: procedural look-at (no bones, rotate head group).
- Reacting to nearby characters: gophers high-five, Tux slides, Ferris scuttles.
- Carrying packets: characters carry small packet cubes along network edges
  (Experience station trace rail).
- Tapping a character: jump or squash + speech bubble from ~30-line pool.
- No repeats back to back (track last index).
- No claims about the user in speech lines.

### 3.5 Performance

- Share geometries and materials (module-level constants).
- Animate fully only characters near the camera (distance check in useFrame).
- Simplified or instanced versions for far characters.
- Scale character count per quality tier:
  - High: full count, full animation.
  - Medium: half count, reduced animation (no wander, idle only).
  - Low: quarter count, static poses only (no animation).

### 3.6 Speech bubble pool (~30 lines)

Light dev humor, no claims about the user. Examples:
- "I compile, therefore I am."
- "Have you tried turning it off and on again?"
- "It works on my machine."
- "Merge conflict? Not on my watch."
- "Segfaults are just unexpected features."
- etc.

Full list to be finalized in implementation. All lines listed in DECISIONS.md.

## 4. Prop library and world layout

### 4.1 Reusable props (procedural, instanced where possible)

Trees, rocks, crates, cables, server racks, monitors, keyboards, coffee mugs,
rubber ducks, lamps, signposts, satellites and antennas, floating islands,
clouds, flowers, paper planes, envelopes and packets drifting along paths,
small tents and workstations, ice patch for Tux.

### 4.2 Layout system

- Per station: define edge dressing zones along the camera path and world
  perimeter.
- Scatter props with seeded Poisson-disc sampling (deterministic layout).
- Keep clear of camera path, focus areas, and content hit zones.
- Group into themed vignettes: "gopher campfire", "Tux's ice rink",
  "server graveyard", etc.
- Vignettes read as designed, not random.

### 4.3 Decoration interaction

- Everything dressing the edges can be touched for a reaction (wobble, puff
  of particles, pop).
- Must stay visually secondary to content objects (lower contrast, smaller,
  no idle shimmer).
- Strong contrast between interactive content objects and decoration.

### 4.4 Secrets

- Hidden gophers, a golden gopher, etc.
- Feed the existing discoveries counter (to be created).
- Small visual reward on discovery (sparkle, particle burst).

### 4.5 Optional toys (if budget allows)

- Small props the user can fling or kick.
- Simple custom physics (gravity, ground, damping), pooled.
- No physics engine.

## 5. Technical rules and budgets

### 5.1 Dependencies

- No new dependencies unless asked first.
- `zustand` is approved if in use (not currently; may use for interaction state).
- No physics engine. No runtime CDN fetches.
- Self-host assets with basePath-aware paths.

### 5.2 Performance targets

Measure with `renderer.info`. Report draw calls and triangle counts per tier
at each station.

| Tier | Draw calls | Triangles | Frame time |
|------|-----------|-----------|------------|
| High | <= 200 | <= 150k | stable 60 fps |
| Medium | <= 120 | <= 80k | stable 60 fps |
| Low | <= 60 | <= 40k | stable 30+ fps |

### 5.3 Bundle budgets

- `/immersive` first-load JS may grow by ~10 kB at most.
- Lazy 3D chunk should stay under ~350 kB gzip.
- Report actuals and justify any overage.
- Lazy-load heavy prop and character code per station if needed.

### 5.4 Other rules

- No per-frame allocations (preallocate vectors/matrices).
- Dispose everything on unmount.
- Pause when offscreen or hidden.
- Reduced motion: calm static versions of characters (no wandering), no camera
  swoops.
- No-WebGL and low-end fallbacks keep working.
- Credits: Go gopher by Renee French (CC BY 3.0); Tux by Larry Ewing;
  Ferris by Karen Rustad Tolva (CC0). Record as "to verify" if licenses
  cannot be confirmed online.

## 6. Slice plan (after approval)

| Slice | Name | Scope |
|-------|------|-------|
| M | Interaction foundation | Interactable registry, gesture arbitration, hit proxies, hover/tap feedback, keyboard mirror, coachmark, "show interactive objects", wiring existing models |
| N | Content wiring | Station zones, object taps open descriptions, camera focus, coverage check passes |
| O | Prop library + world layout | Reusable props, layout system, first dressing pass on every station |
| P | Characters | More gopher variants, Tux, Ferris, behaviors, speech bubbles, LOD and instancing |
| Q | Playground toys, secrets, discoveries | Fling/kick toys, hidden gophers, golden gopher, discoveries counter |
| R | Perf, a11y, mobile pass | QA checklist, credits, final report |

### After each slice:
- `npm run lint`, `npm run typecheck`, `npm run build` pass.
- Screenshots at 375, 768, 1440 (or note what could not be captured).
- Coverage check passes.
- Every content string from data files still reachable.
- `/` bundle unchanged.
- Report draw calls and triangles per tier.
- Update PROGRESS.md and DECISIONS.md.
- Small focused commits, push branch.
- Summary of at most 5 lines.
- Wait for "continue".

## 7. QA plan

- Viewport resize / device emulation (375, 768, 1440).
- Forced reduced motion (verify calm static characters, no camera swoops).
- Disabled WebGL (verify fallback, no canvas, content reachable).
- Touch interaction (tap, drag, long press).
- Keyboard-only navigation (Tab, Enter, Space, Escape, arrows).
- Screen reader (outline, panel, focus management).
- Performance (draw calls, triangles, frame time per tier).
- Content reachability (all data strings in DOM).
- Bundle size check (`/` unchanged, `/immersive` within budget).

Items that cannot be tested are listed in `docs/ai/QA_CHECKLIST.md` as concrete
manual steps with expected results.

## 8. License verification needed

The following credits need online verification. If verification is not possible,
record as "to verify" in CREDITS.md:

- Go gopher design: Renee French (CC BY 3.0) — to verify.
- Tux: Larry Ewing (created with GIMP) — to verify.
- Ferris the crab: Karen Rustad Tolva (CC0) — to verify.

## 9. New microcopy (to be listed in DECISIONS.md)

- Coachmark: "Tap objects to explore"
- "Show interactive objects" (button label)
- Speech bubble lines (~30, light dev humor, no claims about the user)
- Discovery messages (e.g. "You found a hidden gopher!")
- Mode/tool labels if needed

All new strings will be listed in DECISIONS.md before implementation.
