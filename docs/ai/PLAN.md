# Plan

Branches: `redesign/3d-ui` (normal-mode restyle; base `main` @ `a1c8bfa`),
`feat/immersive-mode` (v1 immersive mode, slices A–G accepted), and
`feat/immersive-v2` (current; immersive mode v2, from `feat/immersive-mode`).
Never commit, push or merge to `main`.
Status: `[x]` done, `[~]` in progress, `[ ]` todo, `[paused]` paused.
History: slice 1 `870fc1d`, slice 2 `72ee4cd`.

**Current state:**
- **Normal mode** = the site after slice 2. **Paused.** Slices 3–6 below do
  not run now. Only minimal real-bug fixes (contrast, broken layout), logged in
  `DECISIONS.md`.
- **Immersive mode** = **in progress** (slice F done, slice G next).
  See `IMMERSIVE_PLAN.md` for the full plan; slice list copied below.

## Phase 1 decision gate — concept options

### Option A — "Living Topology / Signal Mesh" (recommended)

The page reads like a live system map. Identity comes from one idea: an event-driven
topology (nodes = services, edges = NATS subjects, amber pulses = events).

- **Hero**: one procedural WebGL scene (no models, no textures): a sparse 3D node
  network with pulses travelling along edges. It sits behind and to the side of the
  real copy (LCP = the `<h1>`). Subtle pointer parallax on fine pointers and a small
  scroll-linked camera drift while the hero is in view. Static SVG placeholder first.
- **Nav / shell**: terminal-quiet top bar, thin signal underline on the active item,
  hairline grid rules that tie sections together. No glass everywhere.
- **About / Experience / Education**: flat panels on a vertical "trace" rail; the
  current role and in-progress degree get a slow signal pulse. Primeagen GIF stays,
  restyled as a small framed still.
- **Projects**: cards with real depth via CSS 3D tilt (pointer-driven, ≤ 4°) and a
  signal corner rule; POSIFY gets the "deep dive" treatment. The case-study page
  keeps the prose width and adds a topology-strip ornament.
- **Skills**: grouped "constellation" panels — category hubs with skill rows, each
  row a small node with three signal ticks for level. Logos stay.
- **Resume / Contact**: PDF viewer in a crisp terminal frame; contact cards as
  endpoints with a pulse dot; existing demo GIF stays framed (see asset proposals).
- Palette: graphite + warm paper light theme, single amber signal accent, Fira Code.
- 60fps target is realistic: one small canvas, ≤ 6 draw calls, paused offscreen.

### Option B — "Cluster Console"

The whole page looks like a TUI / cluster dashboard: pane borders, status bars,
monospaced key hints, one small WebGL "cluster view" panel in the hero or a corner.
- Pros: very on-brand for backend engineers, cheap on GPU, fast.
- Cons: risks feeling like a gimmick to non-technical recruiters; dense chrome can
  hurt skimmability; less memorable "wow" than A.

### Option C — "Packet Journey"

A single scroll-driven WebGL camera that travels along a packet through services,
one scene per section.
- Pros: most cinematic.
- Cons: heavy on mobile, hard to keep copy readable and accessible, scroll-linked
  WebGL fights with reduced-motion and low-end devices, high risk for LCP/CLS and
  for the "3D must never block reading" rule. Not recommended.

### Recommendation

**Option A**, borrowing the calm console details from B (rules, ticks, flat panels)
and avoiding C's scroll-hijack risk. It keeps 3D in one place where it adds value
(the hero first impression), and uses cheap CSS depth for projects and skills.

### Proposed dependencies (3 new — needs approval)

| Package | Why |
| --- | --- |
| `three` | WebGL renderer for the hero topology scene (procedural geometry + shaders). |
| `@react-three/fiber` (^9) | React 19 renderer for three; keeps scene as a client component with declarative lifecycle/dispose. |
| `motion` (Framer Motion) | Scroll-linked reveals and spring hover for DOM sections; respects `useReducedMotion`. |

No `@react-three/drei` at first (the scene needs no helpers; saves kB). No GSAP.
Asking before adding a 4th. If you prefer fewer deps, drop `motion` and use CSS +
IntersectionObserver (2 deps).

### Asset proposals (default: keep everything; needs your decision)

1. `demo.gif` (248 KB, Contact) — redundant with the live site; **proposed removal**,
   or keep framed. No deletion without your OK.
2. `theprimeagen.gif` (536 KB, About) — **keep**, restyle smaller and lazy-load.
3. `gotham.svg` (268 KB) and `zustand-logo.svg` (194 KB) are heavy SVGs; they stay
   as is and load lazily (optimising them would be a separate, approved asset task).

## Checklist

### Phase 0 — Recon (done)
- [x] Read the whole repo, verify stack and live site.
- [x] Baseline checks, bundle sizes, asset sizes, live screenshots and visible text.
- [x] Confirm deploy workflow only runs on pushes to `main`.

### Phase 1 — Docs + plan (done, approved)
- [x] Branch `redesign/3d-ui`.
- [x] `docs/ai/*`, rewrite `AGENTS.md`, add `knowledge.md`.
- [x] User approved: Option A, deps (`three`, `@react-three/fiber`, `motion` + dev
      `@types/three`), keep both GIFs.

### Tooling — npm switch, workflow, lint fix
- [x] Switch Bun → npm (`package-lock.json` only, remove `bun.lock`, `typecheck` script).
- [x] CI workflow `ci: switch deploy workflow from bun to npm` (separate commit).
- [x] Ignore `public/**` in ESLint.

### Phase 2, slice 1 — Tokens, type, theme, shell, nav (done)
- [x] Install approved deps with `npm install` (pinned).
- [x] Add `public/**` to ESLint ignores (fixes baseline lint failure).
- [x] Tokens in `globals.css` per `DESIGN_SYSTEM.md` (light + dark), remove tatty
      circuit-board background, add quiet hairline grid.
- [x] Type scale, section shell, StickyNav restyle (same ids, labels, behavior).
- [x] Checks + 375/768/1440 screenshots + text diff + commit.
- Results: lint 0 errors; text identical (desktop + mobile); `/` 10.5 kB /
  140 kB first load (0 kB growth); screenshots in `docs/ai/screenshots/slice-1`.

### Phase 2, slice 2 — Hero + 3D scene (done)
- [x] `TopologyScene` client component, dynamic `ssr:false`, static SVG placeholder.
- [x] Pause offscreen/hidden, DPR cap, quality tiers, reduced-motion static frame,
      no-WebGL fallback, dispose, `aria-hidden`.
- [x] Hero copy unchanged; gopher + tech marquee restyled (same images, same alt).
- [x] Checks + screenshots + text diff + bundle report + commit.
- Results: lint/typecheck/build pass; text identical (sha256 matches baseline);
  `/` 11.5 kB / 141 kB (+1 kB first load); lazy 3D 251.6 kB gz / 209.1 kB br
  (1.6 kB over the ~250 kB guide); screenshots in `docs/ai/screenshots/slice-2`.
  Commit `72ee4cd`.

### Phase 2, slice 3 — About, Experience, Education [paused]
- [ ] Panels + trace rail restyle, current/in-progress signal pulse.
- [ ] Primeagen GIF framed (lazy).
- [ ] Checks + screenshots + text diff + commit.

### Phase 2, slice 4 — Projects + `/projects/posify` [paused]
- [ ] Tilt cards, badges, Show All toggle preserved; case-study page reskin.
- [ ] Checks + screenshots (incl. case study) + text diff + commit.

### Phase 2, slice 5 — Skills, Resume, Contact [paused]
- [ ] Constellation-style skill groups with level ticks.
- [ ] PDF viewer frame; download button unchanged; contact endpoint cards.
- [ ] Checks + screenshots + text diff + commit.

### Phase 2, slice 6 — Polish [paused]
- [ ] Motion pass, perf pass (60fps on mid-range phone; measure), a11y pass
      (AA contrast both themes, keyboard, focus), mobile pass 360–1920.
- [ ] Before/after bundle size table; final text diff; final docs update; commit.

## Immersive mode (`feat/immersive-mode`, in progress)

Full plan: `IMMERSIVE_PLAN.md`. Models: `MODEL_MANIFEST.md`. Assets:
`CREDITS.md`. Push every commit to `origin/feat/immersive-mode` (D24).

### Docs stage (done, approved 2026-12-19)
- [x] `IMMERSIVE_PLAN.md` (variants, stations, camera, interactions, HUD, a11y,
      perf, slices), `MODEL_MANIFEST.md`, `CREDITS.md`.
- [x] Update `PLAN.md`, `PROGRESS.md`, `DECISIONS.md`, `AGENTS.md`.
- [x] User approval of the direction (Variant A approved 2026-12-19).

### Slice A — Mode switch and scaffold [done]
- [x] `/immersive` route + metadata + canonical to `/`; code-split shell.
- [x] `Normal | 3D` toggle in both navs; hero CTA; dismissible first-visit card;
      localStorage in try/catch; no forced redirects; exit control.
- [x] Eligibility checks (WebGL, reduced motion, save-data, low-end) + notices
      with override except missing WebGL; loading screen with progress and
      switch escape; fallbacks.
- [x] Static DOM outline of all content, skip link; `ModelOrFallback` + config
      map; `/` bundle check (no immersive chunks).

### Slice B — Scene foundation [done]
- [x] Canvas, quality tiers, procedural lighting, theme colors, pause/dispose,
      context loss (`26b36d3`).
- [x] Scroll-driven camera path on a tall native container; keyboard stepping;
      HUD (station, progress, clickable mini-map).
- [x] Home station + procedural gopher stand-in (arch, glyph, mesh sea,
      station beacons).

### Slice C — About, Experience, Education [done]
- [x] Stations + DOM panels; rack corridor lights up on approach, expands on
      click; in-progress degree pulse; case-study link.

### Slice D — Projects [done]
- [x] 7 procedural dioramas; hover/tap, click-to-focus camera, panels from
      `projects.ts`; Show All toggle; POSIFY case-study link.

### Slice E — Skills, Resume, Contact
- [ ] Constellation from `skills.ts` with derived-only cross-links; lectern +
      `PDFViewer` + download; contact pedestal + links + demo GIF panel.

### Slice F — Interaction polish
- [ ] Tap ripples, hover feedback, particle bursts, cursor parallax, gopher
      behaviors, 3 unobtrusive easter eggs.

### Slice G — Perf, a11y, mobile, assets — done
- [x] Lowest-tier check, 375/768/1440 both themes, reduced motion, no-WebGL,
      keyboard-only, screen-reader outline, content reachability, normal `/`
      bundle check, model size report.
- [x] Credits panel (heading-only while register empty); no user GLBs to
      integrate.

## Gate after every slice

Immersive slices: `npm run lint`, `npm run typecheck`, `npm run build` all pass →
visual check at 375, 768, 1440 + lowest tier (if browser available) → every
content string from data files and baseline reachable in the immersive DOM →
normal-mode `/` bundle not grown beyond the slice A allowance → report bundle
and model sizes → update `PROGRESS.md` and `DECISIONS.md` → small focused
commits → push `feat/immersive-mode` to origin → ≤ 5-line summary → wait for
"continue".

Normal-mode slices (paused): `npm run lint`, `npm run typecheck`, `npm run build`
all pass → visual check at 375, 768, 1440 → visible text identical to baseline →
update `PROGRESS.md` → commit → push `redesign/3d-ui` to origin → ≤ 5-line
summary → wait for "continue".

## Immersive v3 (`feat/immersive-v3`, in progress)

Full plan: `IMMERSIVE_V3_PLAN.md`. Interaction map: `INTERACTION_MAP.md`.
QA checklist: `QA_CHECKLIST.md`. Push every commit to `origin/feat/immersive-v3`.

### Phase 0 — Audit and plan (done, awaiting approval)
- [x] Audit of current immersive mode (coverage table of all objects/areas).
- [x] `IMMERSIVE_V3_PLAN.md` (interaction design, character/prop plan, budgets,
      slice plan M–R, QA plan).
- [x] `INTERACTION_MAP.md` (registry spec, content entity mapping, coverage check).
- [x] `QA_CHECKLIST.md` (manual QA steps with expected results).
- [x] Updated `CREDITS.md`, `AGENTS.md`, `PROGRESS.md`, `DECISIONS.md`, `PLAN.md`.
- [ ] User approval of the v3 plan.

### Slice M — Interaction foundation
- [ ] Interactable registry (`src/lib/immersive-interactables.ts`).
- [ ] Gesture arbitration (tap vs drag, ~250 ms / ~8 px).
- [ ] Hit proxies (min 44 px effective).
- [ ] Hover + tap feedback (highlight, squash, particle burst).
- [ ] Keyboard mirror list (DOM, visually hidden or compact panel).
- [ ] Coachmark ("Tap objects to explore").
- [ ] "Show interactive objects" button.
- [ ] Idle shimmer on content objects.
- [ ] Wire existing models (stations, projects, roles, education).

### Slice N — Content wiring
- [ ] Station zones (large invisible hit zones per station).
- [ ] Object taps open correct description in dock/sheet.
- [ ] Camera focus on tap.
- [ ] Mobile: sheet opens in peek state.
- [ ] Coverage check script passes.

### Slice O — Prop library + world layout
- [ ] Reusable prop library (trees, rocks, crates, cables, etc.).
- [ ] Layout system (seeded Poisson-disc, vignettes).
- [ ] First dressing pass on every station.
- [ ] Decoration interaction (wobble, puff, pop).

### Slice P — Characters
- [ ] More gopher variants (builder, laptop, gamer, hacker, astronaut, chef,
      DJ, firefighter, book, sleeping, waving).
- [ ] Tux (Linux penguin, procedural).
- [ ] Ferris (Rust crab, procedural).
- [ ] Character behaviors (wander, sit, wave, look-at, react, carry packets).
- [ ] Speech bubbles (~30 lines, no repeats back to back).
- [ ] LOD and instancing per tier.

### Slice Q — Playground toys, secrets, discoveries
- [ ] Fling/kick toys (simple physics, pooled).
- [ ] Hidden gophers, golden gopher.
- [ ] Discoveries counter.
- [ ] Secret discovery messages.

### Slice R — Perf, a11y, mobile pass
- [ ] QA checklist completion.
- [ ] Credits panel updated (mascots).
- [ ] Final perf report (draw calls, triangles per tier).
- [ ] Final bundle report.
- [ ] Update PROGRESS.md and DECISIONS.md.

### Gate after every slice
Same as v1/v2: lint, typecheck, build pass; screenshots at 375/768/1440;
coverage check passes; content strings reachable; `/` bundle unchanged;
report draw calls and triangles; update docs; commit and push; ≤ 5-line
summary; wait for "continue".

## Immersive v4 (`feat/immersive-v4`, Phase 0 — awaiting approval)

Full plan: `IMMERSIVE_V4_PLAN.md`.

### Phase 0 — Audit and plan (done, awaiting approval)
- [x] Audit of current immersive mode (scroll nav feel, skills balls, animation
      quality, flat/empty edges).
- [x] `IMMERSIVE_V4_PLAN.md` (navigation model, world layout, skills redesign
      options + recommendation, motion system, curved world and space look,
      raycasting strategy, performance budgets, slices S–X).
- [x] Updated `AGENTS.md`, `PROGRESS.md`, `DECISIONS.md`, `PLAN.md`, `README.md`.
- [ ] User approval of the v4 plan.

### Slice S — Navigation core
- [ ] Pan, zoom, momentum, fly-to camera controller; remove scroll logic.
- [ ] Gesture arbitration; keyboard; minimap and fit-all; archipelago re-layout.

### Slice T — Motion system
- [ ] Tokens, springs, damping, entrance/idle animations, camera polish, dock
      transitions.

### Slice U — Skills solar system
- [ ] Planets, instanced logo tokens, semantic zoom, dock integration, a11y
      outline.

### Slice V — Curved world and sky
- [ ] Bend shader + raycast strategy, atmosphere, world edge, sky gradient,
      clouds with parallax.

### Slice W — Space dressing
- [ ] Stars, planets, moons, comets, satellites, space-themed characters and
      discoveries, optional intro fly-in.

### Slice X — Performance, a11y, mobile, QA, docs
- [ ] Dynamic resolution, tiers, culling; accessibility; mobile pass; QA
      checklist; README and docs cleanup.
