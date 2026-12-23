# Decisions

Short log: decision, alternatives, why.

## D1 — Work only on `redesign/3d-ui`

- **Decision**: branch `redesign/3d-ui` from up-to-date `main` (`a1c8bfa`); commit in
  small conventional commits; never touch `main` or `deploy.yml`.
- **Alternatives**: work on `freebuff/...` default branch; commit directly to main.
- **Why**: user reviews and merges; deploy workflow runs only on `main`.

## D2 — Handoff docs split, one source per topic

- **Decision**: `PROGRESS.md` = resume point; `PROJECT_CONTEXT.md` = repo facts;
  `DESIGN_BRIEF.md` = goal + freeze; `DESIGN_SYSTEM.md` = tokens and patterns;
  `PLAN.md` = concepts + checklist; `DECISIONS.md` = this log. Root `AGENTS.md` is
  a short entry point; `knowledge.md` points to it.
- **Alternatives**: one big README; duplicate info in `AGENTS.md`.
- **Why**: fresh agents can resume from `PROGRESS.md` only; avoids drift.

## D3 — Lint fix deferred to slice 1

- **Decision**: baseline lint failure stays as recorded in Phase 0; in slice 1 add
  `public/**` to ESLint ignores.
- **Alternatives**: lint only `src` in the npm script; disable individual rules.
- **Why**: `public/pdf.worker.min.mjs` is a vendored artifact, not source; ignoring
  `public/` is the smallest honest fix and does not weaken source linting.

## D4 — Install deps with `npm ci` in the sandbox for baseline (superseded by D11)

- **Decision**: do not update lockfiles in Phase 0; `bun` was the package manager
  at that time.
- **Alternatives**: run plain `bun install` (rewrites `bun.lock` due to missing
  `overrides` block).
- **Why**: keep the baseline diff clean. Flagged the lockfile drift to the user.
- **Status**: superseded — the project now uses npm (D11).

## D5 — Concept: Option A "Living Topology / Signal Mesh" (approved)

- **Decision**: A, with console details borrowed from B. **Approved by the user.**
- **Alternatives**: B "Cluster Console" (TUI dashboard), C "Packet Journey"
  (scroll-driven WebGL camera through all sections).
- **Why**: A is memorable and on-brand, keeps 3D where it adds value (hero) without
  risking readability, mobile performance, or scroll hijacking.

## D6 — Dependencies: `three`, `@react-three/fiber`, `motion` + dev `@types/three` (approved)

- **Decision**: exactly three new runtime dependencies; no `@react-three/drei`, no GSAP.
  **Approved by the user**, plus `@types/three` as a devDependency. Ask before adding more.
  Pinned exact versions (D12).
- **Alternatives**: `three` + r3f + drei (drei unused for a small procedural scene;
  extra kB); CSS + IntersectionObserver only (no `motion`, 2 deps, less smooth
  scroll-linked polish).
- **Why**:
  - `three`: the WebGL engine for the procedural hero topology.
  - `@react-three/fiber` (^9, React 19): declarative scene lifecycle, easy
    pause/dispose, no manual renderer plumbing.
  - `motion`: scroll-linked reveal and spring tilt for DOM cards with built-in
    reduced-motion support (`useReducedMotion`).
- **Why not drei/GSAP**: nothing in the planned scene needs drei helpers; `motion`
  covers DOM animation alone.

## D7 — No new visible text

- **Decision**: do not add any visible copy (section numbers, terminal prompts,
  labels, "scroll" hints, placeholders). Ornaments are CSS/SVG and `aria-hidden`.
- **Alternatives**: adding `01 / about`-style labels for terminal flavor.
- **Why**: content freeze requires visible text identical to baseline.

## D8 — 3D only in the hero; depth in DOM via CSS 3D

- **Decision**: one Canvas (hero scene). Projects use CSS 3D tilt instead of per-card
  WebGL; skills use CSS/SVG constellation ornament.
- **Alternatives**: multiple canvases per section; scroll-driven single scene (C).
- **Why**: one canvas keeps the 60 fps target and bundle budget realistic; DOM depth
  costs almost nothing and stays accessible.

## D9 — Keep assets; both GIFs stay

- **Decision**: keep both GIFs (approved). `theprimeagen.gif` is restyled and
  lazy-loaded; `demo.gif` stays in place, framed and lazy. Revisit after the redesign.
  No deletion without explicit approval.

- **Why**: user asked to be consulted before deleting assets.

## D10 — Palette: graphite + warm paper, single amber signal accent

- **Decision**: dark base graphite, light theme warm paper, one accent (signal amber,
  `--signal` for fills, `--signal-ink` for text/focus).
- **Alternatives**: phosphor green/teal terminal, rust/vermillion, blue/cyan (NATS/Go).
- **Why**: amber reads as "signal/trace" without the default blue-purple developer
  look; a darker amber ink keeps AA on paper.

## D11 — Package manager: npm only (approved)

- **Decision**: switch from Bun to npm. `package-lock.json` is the only lockfile;
  `bun.lock` removed. New script `typecheck` (`tsc --noEmit`). CI uses
  `actions/setup-node` with npm cache, `npm ci`, `npm run build`. Workflow edit is
  limited to that switch; triggers/permissions/Pages steps unchanged (still
  main-only push). Takes effect on `main` when this branch is merged.
- **Alternatives**: keep Bun (user no longer uses it); yarn/pnpm (not requested).
- **Why**: user's toolchain is npm; a single lockfile avoids drift.

## D12 — Pinned dependency versions (slice 1)

- `three` `0.187.0` (runtime)
- `@react-three/fiber` `9.8.2` (runtime; peer React `>=19 <19.4`, three `>=0.156`)
- `motion` `15.0.3` (runtime; peer React `^18 || ^19`)
- `@types/three` `0.187.0` (dev, matches three)
- **Why**: exact versions from the npm registry at install time, mutually compatible
  and compatible with React 19.1.0 in `package.json`. No `^` range so installs are
  reproducible.

## D13 — Slice 1 contrast corrections to the token draft

- **Decision**: light `--signal` darkened to `oklch(0.64 0.155 73)` (was
  `0.72 0.16 75`), `--input` raised to 40 % (dark) / 50 % (light) alpha (was
  16 % / 18 %), and skill level ticks use `--signal`, `--muted-foreground`,
  `--foreground/50` (was `/55` and `/30`). Decorative `--border` hairlines stay
  at 11 % / 13 % and are documented as exempt from WCAG 1.4.11.
- **Why**: first draft failed 3:1 for light `--signal` graphics (2.36:1) and
  control/input borders (1.45–1.47:1), and the beginner tick was 1.96:1. New
  values: light `--signal` 3.21:1 on bg, `--input` 3.39–3.47:1, ticks ≥ 3:1.
  Full table in `DESIGN_SYSTEM.md`.
- **Alternatives**: keep tokens and mark failures; use text contrast for
  everything (too heavy).

## D14 — CI workflow change is live only after merge to `main`

- **Decision**: commit `ci: switch deploy workflow from bun to npm` is on
  `redesign/3d-ui` only. It does not deploy from this branch (trigger is still
  `push: branches: [main]`). Review that commit before merging: once merged,
  Pages deploys will use Node 24 + `npm ci` + `npm run build`.
- **Why**: user asked to be told clearly and to review the workflow commit.

## D15 — Layout shell in slice 1

- **Decision**: the home page wraps all sections in
  `<main class="relative mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">`;
  prose sections drop their own padding and use `w-full max-w-3xl mx-auto` with
  `py-[clamp(5rem,10vh,7.5rem)]`. Prose content width is therefore unchanged
  (~48 rem); section interiors are restyled in slices 3–5.
- **Why**: one container owns page width and gutters; avoids double padding on
  mobile.

## D16 — Hero 3D scene implementation (slice 2)

- **Decision**: `TopologyScene` (R3F `Canvas`) mounts lazily from `HeroTopology`
  after `requestIdleCallback` (300 ms timeout) or a 150 ms timeout, with a static
  SVG `TopologyPlaceholder` as loading and fallback view. Exactly one hero canvas,
  inside an `aria-hidden`, `pointer-events: none` overlay. The overlay is masked
  with a radial gradient (clear at the center behind the copy) at `opacity-70`
  light / `opacity-80` dark.
- **Scene**: seeded topology (mulberry32, 4 hubs, max 64 nodes / 140 edges);
  3 draw calls (`LineSegments` edges, `InstancedMesh` icosahedron nodes, `Points`
  pulses with a custom additive `ShaderMaterial`). No textures, models,
  postprocessing or drei. Geometry created once and disposed on unmount.
- **Tiers** (chosen once on mount): high 64/140/24, dpr ≤ 2, antialias on; medium
  48/110/16, dpr ≤ 1.5; low 28/60/10, dpr ≤ 1, antialias off. Low when width <
  768, coarse pointer, `deviceMemory <= 4` or `hardwareConcurrency <= 4`; medium
  when width < 1200 or memory/cores <= 8.
- **Pause / motion**: `IntersectionObserver` (rootMargin 64 px) and
  `visibilitychange` switch R3F `frameloop` between `"always"` and `"never"`, so
  no rAF runs offscreen or on a hidden tab. Reduced motion uses `frameloop="demand"`
  and one static frame. No WebGL (detected before mounting) or
  `webglcontextlost` → placeholder. Pointer parallax ±0.15 rad (fine pointer only,
  lerped) and hero scroll drift clamped to 6°, via refs only.
- **Colors**: read from CSS vars (`--signal`, `--muted-foreground`, `--foreground`)
  and resolved to sRGB through a 1×1 2D canvas (works with `oklch()`); refreshed
  when `next-themes` `resolvedTheme` changes.
- **Why not motion in the hero**: removed the old mount fade state so the `<h1>`
  paints immediately (LCP) and kept `motion` out of the first-load bundle;
  first-load growth stays +1 kB. `motion` is planned for slices 3–4.
- **Cost**: lazy 3D chunks total 251.6 kB gzip / 209.1 kB brotli (scene 8.2,
  R3F 52.0, three core 103.1, three WebGL 88.3 gzip). 1.6 kB over the ~250 kB gz
  guide; flagged in `PROGRESS.md`.

## D17 — Always push to the remote branch (user rule)

- **Decision**: after every commit, push `redesign/3d-ui` to `origin`
  (`git push origin redesign/3d-ui`). This applies to docs commits too. Never
  push to `main` or another branch, and never force-push.
- **Why**: the user asked to always keep the remote branch up to date.
  Recorded in `AGENTS.md`, `PROGRESS.md`, `PLAN.md` and here.
- **Update (D19)**: on `feat/immersive-mode` the user pushes the branch
  themselves; do **not** push that branch. **Superseded by D24**.

## D18 — Slice 2 accepted, including the 251.6 kB gzip lazy 3D chunk

- **Decision**: the user accepted slice 2 (`72ee4cd`, `3ea1c91`) as the final
  normal-mode hero state, including the lazy 3D chunk at 251.6 kB gzip /
  209.1 kB brotli (1.6 kB over the ~250 kB guide). No rewrite on raw `three`
  is needed for the hero.
- **Why**: user review accepted the size. Removes the open flag in
  `PROGRESS.md`. Normal mode is frozen after slice 2 (D19).

## D19 — Branch `feat/immersive-mode`; normal mode paused; push rule change

- **Decision**: create `feat/immersive-mode` from `redesign/3d-ui` @ `3a7359b`.
  All immersive work happens on this branch. Never touch `main`.
  **Do not push** this branch — the user pushes it. D17 (always push) stays
  in force for `redesign/3d-ui` only. **Push rule superseded by D24.**
- **Normal mode**: the site as it is after slice 2. Slices 3–6 of the
  normal-mode restyle are **paused**. No further restyle of normal-mode
  sections, except minimal fixes to real bugs (contrast, broken layout), each
  logged here.
- **Why**: user wants a second, opt-in 3D mode alongside the accepted normal
  site.

## D20 — Immersive dependencies (approved, pinned)

- **Decision**: add `@react-three/drei` `10.7.9`,
  `@react-three/postprocessing` `3.2.2`, and `postprocessing` `6.39.6` (the peer
  required by `@react-three/postprocessing`) as exact-pinned runtime deps,
  installed in slice A. `maath` `0.10.8` is optional and not installed unless
  needed; `@gltf-transform/cli` `4.5.1` is a dev tool run with `npx`, never a
  dependency.
- **Why**: drei gives GLTF loading (`useGLTF`), loading progress
  (`useProgress`) and a few helpers; `@react-three/postprocessing` gives
  high-tier-only selective bloom. Peer checks at pin time: drei needs
  `react ^19`, `three >=0.159`, `@react-three/fiber ^9`; postprocessing needs
  `react ^19`, `three >=0.156`, `@react-three/fiber >=9.7`, `postprocessing
  ^6.36` — all satisfied by the installed `three 0.187.0`, `@react-three/fiber
  9.8.2`, `react 19.1.0`. No physics engine, no GSAP. Ask before adding
  anything else.
- **Constraint**: no library may fetch from a CDN at runtime (no drei
  `Environment` presets, no font loaders, no remote Draco/meshopt). Use
  procedural lights, self-host any decoder under `public/`, prefer meshopt over
  Draco.

## D21 — New visible text allowed in immersive mode (UI chrome)

- **Decision**: the content freeze still holds for all real content (identical
  to `src/data/*` and `docs/ai/baseline/`). Immersive mode adds only UI chrome,
  listed in `IMMERSIVE_PLAN.md` §8: mode toggle `Normal` / `3D`, hero CTA
  `Explore in 3D`, first-visit card `Continue in 3D mode` / `Not now`,
  loading screen text and `Switch to normal mode`, eligibility notice and
  `Continue anyway` / `Exit to normal mode`, HUD labels (`Exit to normal mode`,
  `Credits`, `Close`, `Skip to content`, station names, progress label,
  `Open station menu`), accessible names for canvas objects, and the Credits
  panel entries.
- **Why**: the user allowed HUD labels and UI chrome in immersive mode but
  asked for the list. Normal mode gains only the toggle and the entry CTA /
  card, which do not change the canonical baseline text check for `/` beyond
  those additions (the baseline diff needs a documented exception for them).

## D22 — 3D asset policy for immersive mode

- **Decision**: procedural geometry first. External assets only from
  clearly licensed sources with a direct file URL, verified license, recorded
  in `CREDITS.md`. User GLBs go in `public/models/<id>.glb` and are picked up by
  `ModelOrFallback` with no code change; every entry in `MODEL_MANIFEST.md` has
  a procedural stand-in. Blocked or awkward sources are logged in `CREDITS.md`
  once and skipped. Payload limits: ≤ 5 MB total, ≤ 500 KB per model (mascot
  ≤ 1 MB), ≤ 50k triangles, WebP textures ≤ 1024 px.
- **Why**: user's asset policy. Keeps the route fast and license-clean.

## D23 — World look: Variant A "Signal Archipelago" (approved)

- **Decision**: propose Variant A (floating islands over the signal mesh) over
  Variant B (night data-center corridor), with a rack corridor as set dressing
  for the Experience station only. Details and comparison in
  `IMMERSIVE_PLAN.md` §4. **Approved by the user on 2026-12-19** together with
  the overall immersive plan (slices A–G).
- **Why**: reuses the hero topology language, gives each station a distinct
  silhouette, supports both themes and better camera shots.

## D24 — Push every commit on the active working branch (user rule)

- **Decision**: after every commit, push the active working branch to `origin`:
  `git push origin feat/immersive-mode` while on the immersive work, and
  `git push origin redesign/3d-ui` for any normal-mode work. This includes docs
  commits. Supersedes the "do not push `feat/immersive-mode`" parts of D19 and
  D17's update note. Never push to `main` or another branch, never force-push.
- **Why**: the user asked to push every change to the remote repository, on our
  branches. Recorded in `AGENTS.md`, `PROGRESS.md`, `PLAN.md`,
  `IMMERSIVE_PLAN.md` and here.

## D25 — Immersive slice A implementation notes

- **Deps installed** (exact, per D20): `@react-three/drei` 10.7.9,
  `@react-three/postprocessing` 3.2.2, `postprocessing` 6.39.6 in
  `package.json` + `package-lock.json`. No other dependency added.
- **Route**: `src/app/immersive/page.tsx` (server, own metadata: title
  `Ayoub Krimi — Immersive 3D Mode`, description, OG, canonical
  `https://aykrimino.github.io/portfolio/`) renders client `ImmersiveEntry`,
  which uses `next/dynamic(..., { ssr: false })` for `ImmersiveShell` with the
  static loading view as fallback (static export keeps the loading markup in
  `out/immersive.html`).
- **Normal-mode edits (minimal, copy untouched)**:
  - `StickyNav`: `ModeToggle` in the desktop right cluster (full `Normal | 3D`
    at `lg+`, compact single-link `3D`/`Normal` at `md–<lg`) and in the mobile
    bar (compact) + mobile Sheet (full). Nav link padding changed from `px-3`
    to `px-2 lg:px-3` so the compact toggle fits at 768 px (layout fix; right
    edge 729 px in a 720 px content box, no overflow).
  - `HeroSection`: third button `Explore in 3D` (secondary style, links to
    `/immersive`, stores `portfolio:mode=3d`).
  - `ModeReturnCard` rendered after `<main>` on `/` (new small client
    component; bottom-left; `Continue in 3D mode` + `Not now`; renders nothing
    before mount; no redirects).
  - `AboutSection` exports `ABOUT_PARAGRAPHS`; `ContactSection` exports
    `CONTACT_INTRO` + `LINK_ITEMS` so the immersive outline reuses the same
    copy without duplication. Rendered normal-mode text unchanged.
  - `ThemeToggle` gets an optional `className` prop (default classes
    unchanged); the immersive HUD passes `h-11 w-11` for a 44 px touch target.
- **Text baseline exception on `/`**: the approved chrome adds desktop
  `Normal 3D`, `Explore in 3D`, `Continue in 3D mode Not now` (and mobile `3D`
  instead of `Normal 3D`). Removing those additions reproduces the baseline
  text hash exactly; recorded in `PROGRESS.md`.
- **Scaffold**: `ImmersiveShell` owns the tall native scroll spacer
  (`1100svh` mobile, `1000svh` md+), progress/station state (8 stations at
  `i/7`), mini-map select, keyboard stepping (only when focus is on body or
  the `#immersive-content` outline; inputs never intercepted), Esc, deep links
  (re-applied on `load`/`hashchange` because the native fragment jump targets
  the sr-only outline at the top), and the eligibility notice. `ImmersiveHud`
  is presentational. `ImmersiveOutline` is the always-in-DOM `sr-only` copy
  (all 7 projects; station ids `#hero-section`…`#contact-section` are on the
  outline sections; `#immersive-content` is the skip target with
  `tabIndex=-1`).
- **Eligibility**: WebGL probe (test canvas, context released with
  `WEBGL_lose_context`) = hard fallback (notice without override, DOM content
  + exit stay); reduced motion (follows `change`), save-data
  (`navigator.connection.saveData`), low-end (`deviceMemory<=2` or
  `hardwareConcurrency<=2`, or coarse + <768 px + `deviceMemory<=4`) = soft
  notice with `Continue anyway` (component state only) and `Exit to normal
  mode`. Reduced motion disables smooth station jumps; hover/camera motion
  comes with the scene in later slices.
- **Loading**: static fallback (no progress) while the shell chunk loads;
  in-shell overlay uses drei `useProgress` for tracked assets and a 2-rAF boot
  phase while `assetTotal === 0` (no assets in slice A). Percentage shown,
  `role="progressbar"` labelled by `Loading 3D experience…`, escape `Switch
  to normal mode` always present.
- **HUD labels used** (all in D21): `Normal`, `3D`, `Credits`, `Close`,
  `Exit to normal mode`, `Open station menu`, station names, `Station N of 8`,
  `Skip to content`, `Model credits`, `Continue anyway`, `Switch to normal
  mode`, `Loading 3D experience…`, eligibility notice sentence. Progressbar
  and station nav are labelled by the `Station N of 8` text (no extra
  strings); compact toggle uses the visible text as its accessible name.
- **Models**: `ModelOrFallback` + `model-config.ts` (4 manifest ids,
  `available: false`, no network request, error boundary → stand-in; three is
  tree-shaken out of the shell chunk until a consumer imports it). No
  `public/models/` files yet; payload 0 B.
- **Why**: slice A must be a safe, accessible scaffold: every route works
  without WebGL, normal mode stays one click away, and no immersive code
  reaches `/` beyond the small toggle/CTA/card. Verified bundle: `/` 13.3 kB /
  143 kB (+1.8/+2 kB vs slice 2, within the ~+2 kB target).

## D26 — Immersive slice B implementation notes

- **Scene module**: `src/components/immersive/scene/` — `ImmersiveScene.tsx`
  (one R3F `Canvas` + lights + fog + background, camera rig, redraw helper,
  context watcher, station beacons), `HomeStation.tsx`, `MeshSea.tsx`,
  `Effects.tsx`, `palette.ts`, `quality.ts`, `path.ts`. Mounted by
  `ImmersiveShell` only when eligibility is checked, WebGL exists and the
  context is not lost; the slice A CSS glow backdrop stays as the fallback.
  No dependency added; drei is used only through `ModelOrFallback`
  (`useGLTF`), postprocessing only through the lazy `Effects` chunk.
- **World layout** (`path.ts`): station centres at Home (0, 0, 0), About
  (8, 0.4, -16), Experience (-7, -0.2, -32), Education (7, 0.5, -48), Projects
  (-8, 0, -66), Skills (8, 1.2, -84), Resume (-6, 0.3, -100), Contact
  (0, 0, -118). Camera anchors + 2 guide points (Home→About, Resume→Contact)
  form one `CatmullRomCurve3`; station i maps to scroll progress i/7 exactly.
  Home: camera (0, 3.0, 10.5) looking at (0, 2.0, 0).
- **Scroll driver**: the tall native spacer and scroll/state/keyboard/mini-map
  logic from slice A are unchanged; the shell now also writes `progressRef`
  (read per frame by `CameraRig`, damped ~6/s). Under reduced motion the rig
  snaps and the canvas uses `frameloop="demand"`, redrawn on progress/theme
  changes. Pause when the tab is hidden (`frameloop="never"`).
- **Portrait framing**: `CameraRig` multiplies the camera-target offset when
  aspect < 0.75 (`clamp(0.75 / aspect, 1, 1.9)`), so the 375 px portrait view
  fits island, arch and gopher without changing the anchor data. Low-tier fov
  62, medium 54, high 50.
- **Quality tiers** (`quality.ts`): high = dpr 2, antialias, shadow map 1024
  (directional, Home only), ambient, sea pulses, detail ring, bloom, fov 50;
  medium = dpr 1.5, antialias, no shadow/ambient/bloom, fov 54; low = dpr 1,
  no antialias/shadow/ambient/bloom/pulses, fewer radial/torus segments and
  no inner island ring, fov 62. Detection: low if width < 768 or coarse
  pointer or memory/cores ≤ 4; high if width ≥ 1200 and memory/cores > 8;
  else medium. The low-end eligibility notice forces low (`lowEnd` prop).
- **Bloom**: `Effects.tsx` (`EffectComposer` + `Bloom`, threshold 1,
  intensity 0.55, mipmap blur) is loaded through `next/dynamic` inside the
  scene and rendered only on high. Postprocessing chunk ≈ 21.0 kB gzip, not
  downloaded on medium/low.
- **Palette**: `readPalette(isDark)` reads CSS custom properties through the
  same 1×1 canvas color resolver as the hero scene (`--background` sky, `--card`
  / `--foreground` body, `--secondary`/`--muted-foreground` panels,
  `--muted-foreground` hairline, `--signal` accent, `--chart-4` mascot tan,
  `--foreground`/`--card` paper, fixed near-black ink). Opaque scene
  background = sky (per plan: fog matches page background); no transparent
  canvas needed. At most 3 lights: hemisphere + directional (+ ambient on
  high).
- **Home station**: procedural island, arch, floating octahedron glyph (no
  text/font in 3D), light pool, gopher stand-in via `ModelOrFallback
  id="gopher"` (still `available: false`, so no GLB request). Instanced gopher
  parts: spheres, capsules, teeth = 3 draw calls. Future stations get one
  instanced ring beacon each (7 rings, 1 draw call) so the camera path has
  visible markers; their sets arrive in slices C–E.
- **Context loss chrome (D21 addendum, planned in IMMERSIVE_PLAN §3)**: on
  `webglcontextlost` the scene unmounts, the CSS backdrop returns, and the
  notice reads `The 3D scene stopped responding. Reload the scene or use
  normal mode.` with buttons `Reload scene` (`location.reload()`) and `Exit to
  normal mode`. No `Continue anyway` on this notice.
- **Why**: slice B proves the world, camera path and performance tiers on the
  real scroll driver before stations C–E add set pieces. Normal mode is not
  changed (`/` 13.2 kB / 143 kB; same chunks, no immersive requests).
  Immersive shell dynamic total 292.1 kB gzip / 244.8 kB brotli: under the
  ~450 kB 3D-scene guide, 42 kB over the shell+HUD guide because three WebGL
  and R3F now load with the shell; GLTFLoader 21.4 kB is deferred-worthy until
  a GLB exists (flag 14).


## D27 — Immersive slice C implementation notes

- **Scene modules**: `src/components/immersive/scene/{AboutStation,
  ExperienceStation,EducationStation}.tsx`; shared `instancing.tsx`
  (`InstancedParts`, `StationIsland`, `ISLAND_TOP`; `HomeStation` now imports
  `InstancedParts` and exports `GopherStandin`), `approach.ts`
  (`approachAt`, `stationApproach`: smooth 0..1 factor around a station's
  scroll progress). `ImmersiveScene` mounts stations 2–4; `StationBeacons`
  now marks only stations 5–8. No new dependency, no new light (still
  hemisphere + directional + ambient on high).
- **About set**: island, desk, backboard with 8 instanced notes, monitor frame
  + emissive screen (flicker), instanced keys (3×6; 2×5 low), mug + 5 steam
  puffs (medium/high, off low/reduced), bench lamp glow disc + desk pool that
  switch on with `stationApproach`, small gopher copy via `ModelOrFallback
  id="gopher"` (stand-in, no request).
- **Experience set**: island radius 5, two server racks (instanced bodies),
  instanced LED rows (7×3 per rack high/medium, 4×3 low) that light up amber
  with approach, staggered ±0.015 progress between rack 1 and rack 2; trace
  rail with approach-driven emissive and a sliding pulse (medium/high). Low
  keeps the rail, no pulse.
- **Education set**: island, desk, blackboard with frame, lamp glow + desk
  pool, two instanced book stacks (master's 3, bachelor's 4), pulsing signal
  ring around the master's stack (static under reduced motion), 8 dust motes
  (medium/high, off low/reduced).
- **DOM panels**: `src/components/immersive/panels/StationPanel.tsx`
  (non-modal `role="dialog"`, heading + `Close` 44 px; right panel from `sm`
  with `top-24`, `bottom-44 lg:bottom-28`, 21–23 rem wide; phones: bottom sheet
  above the HUD capped at `min(58svh, 100svh - 13rem)`), `AboutPanel.tsx`
  (`ABOUT_PARAGRAPHS` + framed `theprimeagen.gif` DOM `<img loading="lazy">`
  via `withBasePath`), `ExperiencePanel.tsx` (both roles, per-role
  expand button with `aria-expanded`/`aria-controls`, highlights + tech chips,
  one open at a time), `EducationPanel.tsx` (both entries, `In Progress`
  badge with `animate-pulse-signal` dot, skills, `View POSIFY Case Study` link
  to `/projects/posify`). Reveal/expand uses the native `hidden` attribute;
  all copy stays in the DOM and the sr-only outline remains canonical.
- **Behaviour** (`ImmersiveShell`): `PANEL_BY_STATION` maps stations 2–4 to
  their panel. Panels open when the station becomes active from 640 px up,
  and close on the next station. Under 640 px the panel does not auto-open
  (the 3D set stays visible); the station action buttons open it on demand.
  `Close` or Esc closes; opening from a button focuses `Close`, and focus
  returns to the invoking station action on close (also when Esc closes a
  panel whose focused element was inside). `StationActions` shows DOM buttons
  for the current station while its panel is closed: `About workbench`,
  `Server rack 1`, `Server rack 2` (opens Experience with that role
  expanded), `Education desk`. Canvas click/hover on these objects is not
  wired yet (slices D/F).
- **Chrome addendum to D21**: `About workbench` and `Education desk`
  (accessible names / visible labels of the station action buttons). `Server
  rack 1`, `Server rack 2` and `Close` were already in D21. Logged in
  `IMMERSIVE_PLAN.md` §8.
- **Why**: slice C brings the first three content stations and the reusable
  panel shell; phones keep the 3D view first, desktop shows the panel beside
  the set. Verified `/` unchanged (13.2 kB / 143 kB, no immersive chunk
  requests, 10079 text chars); immersive shell dynamic total 303.2 kB gzip /
  254.0 kB brotli (+11.1 kB gzip vs slice B). High-tier-only postprocessing is
  108.4 kB gzip (library chunk `f6211eb1` 87.0 kB was missed in slice B's
  21.0 kB figure) — flag 18.

## D28 — Immersive slice D implementation notes

- **Files**: new `scene/ProjectsStation.tsx`, `scene/projects-layout.ts`
  (7 diorama slots in `projects.ts` order, `DIORAMA_FLOOR_Y`,
  `PROJECTS_ISLAND_RADIUS = 5.8`, `dioramaFocus`), `panels/ProjectPanel.tsx`;
  modified `scene/ImmersiveScene.tsx`, `scene/path.ts`, `ImmersiveShell.tsx`.
- **3D set**: long island at `[-8, 0, -66]`. Featured front arc (z = 1.0;
  x = -3.9, -1.3, 1.3, 3.9): POSIFY, SysAct, AyatAlHaqq, Classroom LMS. Back
  row (z = -2.6; x = -3.0, 0, 3.0) only with Show all projects: ResumeGen,
  ClassicPhp Store, Donation System. All static bodies share one
  `InstancedParts` mesh; one moving part group per diorama (barrier arm with
  signal tip, kiosk screen + ticket; terminal cursor; book page; chalk; press
  head; cart wheel; coin). Wake factor = max(station approach, hover, focus);
  idle motion off under reduced motion. `ModelOrFallback` for
  `parking-barrier`, `ticket-kiosk`, `retro-terminal` (stand-ins, no request).
  Amber pad glow strip per diorama (one instanced mesh) brightens on approach,
  hover and focus. No new lights (light count unchanged: hemisphere +
  directional, plus ambient on high).
- **Camera**: Projects path anchor moved closer and left-shifted so the island
  sits left of the desktop panel: camera point 5 `[-6.6, 4.2, -55.6]`, target
  `[-6.4, 1.8, -66]`. Focus shot per diorama from `dioramaFocus` (camera 6
  units in front, +3.3 up; target slightly right of the diorama so it sits
  left of the panel). Translates with a damped blend (5/s) toward and away
  from the focus shot; under reduced motion the blend snaps and the demand-
  rendered frame is redrawn on focus change. Focus lasts while a project is
  focused; `Close`, Esc and station changes clear it.
- **Pointer events on the canvas**: the scene wrapper changed from
  `-z-10 pointer-events-none` to `fixed inset-0 z-0`; wrapper and canvas
  (`gl.domElement.style.touchAction`) use `touch-action: pan-y`, so wheel and
  touch scroll stay native (HUD/panels are z-30+ above the canvas). One
  invisible `InstancedMesh` of hit boxes over the visible dioramas handles
  `onPointerOver` / `onPointerOut` / `onClick` with `instanceId` → diorama
  index. Hover sets the canvas cursor to `pointer`; click opens the panel (or
  highlights the card when already open), sets the focused card and moves
  panel focus to `Close` only when the panel was closed.
- **Panel** (`ProjectPanel`): reuses `StationPanel` (`id="immersive-panel-
  projects"`, title `Projects`, `Close`). 4 featured cards by default, 7 after
  `Show all projects`; `Show less` hides the 3 extra dioramas and cards again
  and clears a focus on a hidden project. Card content mirrors normal mode
  from `projects.ts` / `CASE_STUDIES`: shortTitle, full title line, Featured /
  Deep Dive / Closed Source badges, date, description, tech chips, Source /
  Live Demo, `View Case Study` → `/projects/posify`. Focused card gets a
  signal border and `scrollIntoView({ block: "nearest" })` inside the panel.
- **Shell**: `PanelKind` gains `projects`; `PANEL_BY_STATION[4] = "projects"`
  (auto-open ≥ 640 px as in slice C; phones open the sheet on demand). New
  state `showAllProjects` (false) and `focusedProject` (null). Projects station
  actions: `${shortTitle} diorama` for the visible dioramas, ids
  `immersive-action-project-<slug>`; `handleSelectProject` is shared by the
  canvas click and the action buttons. Focus restore on close targets the
  focused project's action when the panel held focus, else
  `PANEL_ACTION_ID.projects` (= POSIFY diorama). Beacons now only for stations
  6–8 (`STATION_CENTERS.slice(5)`).
- **Chrome**: no new visible strings; uses D21 entries `Show all projects` /
  `Show less` and the 7 diorama labels. Normal mode's toggle shows `Show All
  Projects` / `Show Less` (existing copy) — casing differs from D21's list,
  kept as written in D21 and flagged (PROGRESS flag 20).
- **Why**: slice D adds the Projects station with procedural dioramas, real
  pointer hover/click, a camera focus shot and the DOM project panel, reusing
  the slice C panel/action/auto-open pattern. Verified `/` unchanged (13.2 kB
  / 143 kB, 7 JS requests, no immersive DOM, 10079 text chars); immersive
  shell dynamic total 307.1 kB gzip / 257.2 kB brotli (+3.9 kB gzip vs slice
  C); post chunks unchanged 108.4 kB gzip (high tier only); models 0 B.
  Flags 19 (draw calls ~68/66/57, estimated), 20 and 21 (mobile action list).

## D29 — Immersive slice E implementation notes

- **Files**: new `scene/SkillsStation.tsx`, `scene/ResumeStation.tsx`,
  `scene/ContactStation.tsx`, `panels/SkillsPanel.tsx`,
  `panels/ResumePanel.tsx`, `panels/ContactPanel.tsx`; modified
  `scene/ImmersiveScene.tsx` (mounts stations 6–8; removes the last station
  beacons), `ImmersiveShell.tsx` (`PanelKind` gains `skills` / `resume` /
  `contact`; `PANEL_BY_STATION[5..7]` set; station action buttons for
  stations 5, 6 and 7).
- **3D sets** (procedural, palette-driven, no new lights):
  - **Skills** (station 6, center `[8, 1.2, -84]`): 4 category hubs on
    pedestals with glow discs, skill nodes as one instanced sphere mesh
    (node scale/colour by level: advanced signal/large, intermediate
    warm/mid, beginner paper/small), connecting lines on medium/high, slow
    orbit under non-reduced motion. Hub glow brightens with station approach.
  - **Resume** (station 7, center `[-6, 0.3, -100]`): lectern body,
    glowing document frame with a paper inner plane and a glow disc, plus 6
    floating page sheets that flutter under non-reduced motion. Frame
    emissive ramps with station approach.
  - **Contact** (station 8, center `[0, 0, -118]`): post-box pedestal with
    a slot lip and flag, three signal beacons (email, GitHub, LinkedIn) on
    stalks with pulsing spheres and glow discs, and a demo screen plane.
    Beacons blink in sequence; screen glow ramps with approach.
- **Beacons removed**: `StationBeacons` (the `STATION_CENTERS.slice(5)` dim
  rings for stations 6–8) deleted along with its import of `STATION_CENTERS`;
  all 8 stations are now built.
- **Panels**:
  - `SkillsPanel`: 4 categories; every skill with its logos as DOM `<img>`
    (`withBasePath`), level text via the three-tick indicator with
    `aria-label={level}` (same colours as normal mode), and derived
    cross-links ("Used in:") only where the skill name literally matches a
    project's `techStack` (case-insensitive exact match), linking to
    `/projects/<slug>`.
  - `ResumePanel`: reuses `PDFViewer` (dynamic, ssr:false) with
    `resume.pdf` / `Ayoub_Krimi_Resume.pdf` and a `Download PDF` button
    (basePath-aware href).
  - `ContactPanel`: reuses `CONTACT_INTRO` and `LINK_ITEMS` from
    `ContactSection` (mailto/GitHub/LinkedIn with icons and details) plus the
    existing `demo.gif` as a DOM `<img loading="lazy">`.
- **Shell**: `PanelKind` gains `skills` / `resume` / `contact`;
  `PANEL_BY_STATION[5..7]` set so panels auto-open on arrival from 640 px
  up (phones open the sheet on demand via station actions). Station actions:
  `Skills` (id `immersive-action-skills`), `Resume`
  (`immersive-action-resume`) and `Email` / `GitHub` / `LinkedIn`
  (`immersive-action-email` / `-github` / `-linkedin`) that open the Contact
  panel and restore focus to the clicked button. `PANEL_ACTION_ID` extended
  accordingly (contact defaults to `immersive-action-email`).
- **Chrome addendum to D21**: `Skills`, `Resume`, `Email`, `GitHub`,
  `LinkedIn` (the last three already listed in D21) used as station-action
  button labels; `Skills` and `Resume` are new and logged here. Panel
  headings are the station names and the close button is `Close` (already
  listed).
- **Why**: slice E completes the last three stations so every station now has
  a real 3D set and a DOM panel; beacons are gone. Verified `/` unchanged
  (13.3 kB / 144 kB), `/immersive` 964 B / 108 kB, build pass, no console
  errors (only WebGL perf warnings), all outline strings present including
  Skills/Resume/Contact; panels open on station arrival and show real data
  (cross-links, PDF viewer, demo GIF).

## D30 — Immersive slice F implementation notes

- **Files**: new `scene/InteractionLayer.tsx` (global tap ripple + particle
  burst); modified `scene/ImmersiveScene.tsx` (mounts `InteractionLayer`,
  cursor parallax in `CameraRig`); `scene/HomeStation.tsx` (gopher head-turn,
  squash on click, spin + footprints easter egg, run-across-path easter egg);
  `scene/ExperienceStation.tsx` (rack-click easter egg lights the trace rail
  for 10 s); `panels/StationPanel.tsx` + `src/app/globals.css` (panel
  slide-in transitions).
- **Global tap ripple + particle burst**: `InteractionLayer` (inside the
  canvas) raycasts each pointer down to the floor plane (y = 0) and drives a
  pooled amber ring (600 ms, scale 0.4 → 3.6, opacity 0.55 → 0) plus a
  14-point amber burst (700 ms, gravity-ish falloff). No new lights; single
  meshes/points, pooled and reused.
- **Cursor parallax**: `CameraRig.useFrame` now takes the R3F state and, on
  fine pointers and non-reduced motion, lerps a damped offset (x ≤ 0.35, y ≤
  0.2) onto the camera position. Off under reduced motion.
- **Panel slide transitions**: `StationPanel` gains
  `motion-safe:animate-[immersive-sheet-in_...]` on mobile and
  `sm:motion-safe:animate-[immersive-panel-in_...]` on desktop, backed by two
  new keyframes in `globals.css` (opacity + translate). Honours
  `prefers-reduced-motion` via `motion-safe`.
- **Gopher behaviors**: the gopher group now turns its yaw toward the cursor
  (fine pointer), squashes on click (220 ms), keeps the idle bob, and the
  glyph keeps pulsing. Clicks are counted; 5 clicks spin it for 1.2 s and
  reveal 4 footprint meshes on the island (session only).
- **Easter eggs**: (1) gopher 5 clicks → spin + footprints; (2) clicking
  both server racks lights the trace rail fully for 10 s (invisible hit boxes
  over each rack, cursor pointer on hover); (3) typing `go` with no panel open
  and focus not in an input dispatches `immersive:gopher-run`, which makes
  the gopher run across the path once (2.2 s). Visual only, no new copy, no
  audio.
- **Hover**: Projects dioramas already highlight/glow on hover; gopher and
  Experience racks now show a pointer cursor on hover.
- **Chrome**: no new visible strings (D21 unchanged).
- **Why**: slice F adds the interaction polish layer (ripple, burst, parallax,
  panel transitions, gopher behaviors, 3 easter eggs) without changing
  content or the `/` bundle. Verified lint/typecheck/build pass; `/` 13.3 kB /
  144 kB, `/immersive` 963 B / 108 kB; dev server 200 on `/immersive`. In-
  browser visual verification is pending (preview browser tool unavailable).


## D31 — Slice G (perf, a11y, mobile, assets) complete

- **What**: lowest-tier verification, 375/768/1440 screenshots both themes,
  reduced-motion and no-WebGL paths retained, keyboard-only pass, screen-reader
  outline check, content-string reachability, final bundle/model report. No user
  GLBs were provided, so no model integration; Credits panel stays heading-only
  while the register is empty.
- **Bundles**: `/` 13.3 kB / 144 kB (unchanged); `/immersive` 963 B / 108 kB;
  shell total ~407 kB gzip; post chunk 108.4 kB gz (high tier only). Model
  payload 0 B.
- **Chrome**: no new visible strings (D21 unchanged).
- **Why**: closes the immersive slice list (A-G). All gates pass.

## D32 — Immersive mode v2 branch and Phase 0

- **Decision**: create `feat/immersive-v2` from `feat/immersive-mode` @ `cc0bed4`.
  All v2 work happens on this branch. Push every commit to
  `origin/feat/immersive-v2`. Never touch `main`. v1 (`feat/immersive-mode`)
  stays available for comparison.
- **Phase 0**: audit + plan only, no feature code. Findings and plan in
  `docs/ai/IMMERSIVE_V2_PLAN.md`. Audit screenshots in
  `docs/ai/screenshots/v2-audit/`.
- **New allowed dependency**: `zustand` (small, for interaction state) if needed.
  No other dependency without approval. No physics engine. No CDN.
- **Microcopy**: only the short UI strings listed in `IMMERSIVE_V2_PLAN.md` §7.
  None make claims about the user.
- **QA**: untestable items (375/768, reduced motion, no-WebGL, keyboard-only)
  go into `docs/ai/QA_CHECKLIST.md` as concrete manual steps.
- **Status**: awaiting user approval before Slice H.

## D33 — Gopher images from ashleymcnamara/gophers

- **Decision**: use images from `ashleymcnamara/gophers` for gopher artwork in
  v2 (preview and planned guide/NPC sprites), instead of the generated gopher
  preview. The 3D mascot stays procedural.
- **License**: CC BY-NC-SA 4.0 (non-commercial, share-alike, attribution).
  Portfolio is treated as non-commercial. If commercial use is needed later,
  keep the procedural gopher and drop the PNGs.
- **Status**: preview replaced; downloads recorded as planned in
  `docs/ai/CREDITS.md`. No runtime assets added yet.

## D34 — Slice H tokens and Gopher component

- **Decision**: implement Toy Diorama Daylight tokens scoped to `.immersive`
  (light) and `.dark .immersive` (night), and add a procedural `Gopher`
  component with idle breathing, blink, squash, and pose props.
- **Scope**: no normal-mode changes; `/` bundle unchanged.
- **Status**: slice H code complete; checks pass. Awaiting user review before
  slice I.

## D29 — Immersive v3 branch and plan

- **Decision**: create `feat/immersive-v3` from `feat/immersive-v2`. All v3 work
  (touchable world, characters, props) happens on this branch. Never touch `main`.
- **Push rule**: push every commit to `origin/feat/immersive-v3` (D24 applies).
- **Plan**: `docs/ai/IMMERSIVE_V3_PLAN.md`. Interaction map:
  `docs/ai/INTERACTION_MAP.md`. QA checklist: `docs/ai/QA_CHECKLIST.md`.
- **Why**: v2 is accepted; v3 is a new iteration with a larger scope.

## D30 — v3 content freeze (same as v1/v2)

- **Decision**: same copy, links, data files, routes as v1/v2. New text may only
  be UI microcopy and short character lines. Every new string must be listed in
  DECISIONS.md. Microcopy must never make claims about the user.
- **Allowed new strings**: coachmark "Tap objects to explore", "Show interactive
  objects", "Interactive objects" (panel heading), ~30 speech bubble lines
  (light dev humor), discovery messages (e.g. "You found a hidden gopher!"),
  mode/tool labels if needed.
- **Why**: content freeze from v1/v2 still applies.

## D31 — Reuse v2 panel system, no second panel

- **Decision**: keep the info dock / bottom sheet system from v2
  (`StationPanel`, `StationActions`). v3 adds interaction on top; it does not
  build a new panel system.
- **Why**: user explicitly said to reuse them and not build a second one.

## D32 — Character and mascot licenses (to verify)

- **Decision**: Go gopher design by Renee French (CC BY 3.0), Tux by Larry Ewing,
  Ferris by Karen Rustad Tolva (CC0). All marked "to verify" in CREDITS.md
  because online verification was not performed in Phase 0.
- **Why**: user asked to record as "to verify" if licenses cannot be confirmed.
- **If verification fails**: adjust designs to avoid trademark issues.

## D33 — Mascots are procedural, design references only

- **Decision**: Tux, Ferris, and gopher variants are built as procedural geometry
  in the same chunky toy style. No GLB files for mascots in v3. Design
  references only (colors, shapes), not downloaded assets.
- **Why**: procedural first policy (D22). No new dependencies or asset downloads.

## D34 — Coverage check as a build gate

- **Decision**: a script checks that every content entity has a touchable object
  and every content-claiming object has a description source. Decoration may map
  to no entity. The check runs as part of `npm run build` or as a separate
  `npm run check:interactions`.
- **Why**: user asked for a check that fails if coverage is incomplete.

## D35 — Gesture arbitration spec

- **Decision**: a tap is a short press with little movement (~250 ms, ~8 px).
  Tour mode (default): drags scroll, taps interact. Explore mode: drags
  move/look. When a tool is active: drags belong to the tool. Active tool is
  visually obvious. Native scroll never breaks.
- **Why**: user specified this behavior in section 3.

## D36 — Speech bubble pool rules

- **Decision**: ~30 lines of light dev humor. No repeats back to back (track
  last index). No claims about the user. Decorative characters only (no content
  description).
- **Why**: user specified these rules in section 4.

## D37 — Slice N content wiring

- **Decision**: populate `cameraFocus` for every registry entry (station camera
  shot for most; diorama focus shot for projects); add a generic `focusShot`
  state in the shell that locks the camera while a panel is open and clears on
  close/station change; add per-node hit targets in the Skills constellation so
  each skill node is individually tappable; station zones already open their
  station panel.
- **Why**: slice N scope (content wiring, per-object camera focus, individual
  skill node interaction).

## D38 — Slice O prop library and dressing

- **Decision**: added `src/components/immersive/scene/props.tsx` with reusable
  procedural props (Rock, Crate, Tree, Cloud, Mug, RubberDuck, Lamp, Antenna,
  Flower, Signpost) and a first dressing pass on all 8 stations.
- **Why**: slice O scope (prop library + world layout first pass).

## D39 — Slice P characters and speech

- **Decision**: added procedural Tux and Ferris characters, wired to Experience
  and Skills stations; decoration taps now show a short speech bubble from a
  30-line pool (no repeats back to back).
- **Why**: slice P scope (characters, speech bubbles).

## D40 — Slice Q secrets and toys

- **Decision**: added hidden gopher and golden gopher secrets on the Home
  station, a kickable ToyCrate, a discoveries counter in the HUD, and a
  discovery message on secret find.
- **Why**: slice Q scope (secrets, discoveries, toys).

## D41 — Slice R perf, a11y, mobile pass

- **Decision**: updated credits panel and CREDITS.md with procedural mascots;
  removed discoveries counter and discovery message per user request; ran
  lint, typecheck, build, interaction coverage checks.
- **Why**: slice R scope (QA checklist, credits, final reports).

## D42 — Replace Ferris with original characters; credits verified

- **Decision**: remove the Ferris crab character (design by Karen Rustad Tolva)
  everywhere and replace it with three original procedural characters: a rubber
  debugging duck, a small packet-courier robot, and a cartoon bug beetle. All
  three live at the Skills station (registry ids `char-duck-skills`,
  `char-robot-skills`, `char-beetle-skills`), reuse the shared 30-line speech
  pool (no new speech lines), and keep the same toy style and behaviors
  (wandering, tap squash, speech bubble). `Ferris.tsx` deleted; `Duck.tsx`,
  `Robot.tsx`, `Beetle.tsx` added. INTERACTION_MAP.md updated.
- **Credits**: verified and updated. Go gopher: Renee French, CC BY 3.0,
  source https://go.dev/blog/gopher. Tux: Larry Ewing using The GIMP; primary
  source https://isc.tamu.edu/~lewing/linux/index.html returns 404, so the
  working mirror https://github.com/garrett/Tux is used (confirms the same
  credit). No other external design is used; everything else is original
  procedural work. Removed all "to verify" markers. Credit links tested:
  go.dev/blog/gopher 200, github.com/garrett/Tux 200,
  creativecommons.org/licenses/by/3.0 200; isc.tamu.edu/~lewing/linux/index.html
  404 (reported, not replaced with a guess).
- **Note**: the Go gopher page states the images are CC BY 4.0; the entry
  keeps the user-specified CC BY 3.0 text. Flagged for user decision.
- **Credits panel**: short friendly one line per entry with a Source link.
- **Why**: user requested the mascot replacement and verified credit entries.

## D39 — Immersive v4 branch and Phase 0

- **Decision**: create `feat/immersive-v4` from `main` (which contains the merged
  immersive mode v3, credits and mascot update). All v4 work happens on this
  branch. Push every commit to `origin/feat/immersive-v4`. Never touch `main`.
- **Phase 0**: audit + plan only, no feature code. Findings and plan in
  `docs/ai/IMMERSIVE_V4_PLAN.md`. Audit screenshot in
  `docs/ai/screenshots/v4-audit/`.
- **New allowed dependency**: none at Phase 0. Any new dependency needs approval
  first (no physics engine, no CDN, no GSAP). `zustand` already approved if
  needed.
- **Microcopy**: only the short UI strings listed in `IMMERSIVE_V4_PLAN.md` §8
  (Skip intro, Fit all/Home, Guided tour). No new speech lines; reuse the shared
  30-line pool. No invented facts, including no invented skill levels or ratings.
- **QA**: untestable items go into `docs/ai/QA_CHECKLIST.md` as concrete manual
  steps.
- **Status**: awaiting user approval before slice S.

## D40 — v4 navigation model (open world, drag to move)

- **Decision**: replace the scroll-driven camera rail with open-world drag
  navigation. Canvas fills viewport (`100dvh`, safe-area, `overflow: hidden`,
  `overscroll-behavior: none`, `touch-action: none` on canvas). Drag empty space
  pans with momentum + frame-rate-independent damping. Zoom via wheel, pinch, +/-
  keys (min/max, eased). Optional constrained rotation (polar angle 30..80 deg)
  on desktop only. Soft elastic bounds; world edge handled visually.
- **Semantic zoom**: zoomed out = whole archipelago with big landmarks; zoom in =
  labels/details/props; closer = object interaction. LOD per zoom level.
- **Tap object/station**: smooth fly-to (ease with slight arc: pull out then in)
  + open description in dock. Double-tap/double-click zooms to object.
- **Orientation aids**: minimap (tap to fly), fit-all/home button, compass-style
  hint toward off-screen stations, cursor states (grab, grabbing, pointer).
- **Guided tour**: optional button auto-flies through stations in order
  (replaces scroll tour).
- **Keyboard**: arrows/WASD pan, +/- zoom, Home fit all, Tab walks interactables
  in station order. Reduced motion: no inertia, no swoops, short crossfades or
  instant moves.
- **Gesture arbitration**: drag empty = pan; drag draggable object = move it;
  active tool owns drag; tap = short and nearly still. Page never zooms or
  pull-to-refresh on mobile.
- **Why**: user asked for an infinite-canvas feel in 3D, like Excalidraw.

## D41 — v4 skills redesign (solar system, recommended)

- **Decision**: replace the sphere constellation with a solar system. 4 planets
  (one per category) at overview; zoom/tap a planet reveals its skills as
  orbiting tokens carrying the existing logo from `public/` (same SVG/PNG, no
  redraw). Name labels only on hover/focus/close zoom. Rasterize logos into a
  texture atlas; render all tokens of a category (or all skills) with an
  `InstancedMesh` (one or few draw calls). Billboard/camera-facing where it helps.
- **Neutral**: no proficiency, no size-by-level, no ordering that implies
  ranking. Equal token size; alphabetical or data order.
- **Tap token**: highlight + small animation + name in dock. Tap planet: category
  description from existing content; if no description, name + category only.
- **Alternatives considered**: graph/constellation (cluttered on mobile, implies
  hierarchy) and tech tree panel (accessible but less immersive). Recommendation:
  solar system for 3D, tech tree panel as the a11y/keyboard mirror (DOM outline
  already lists every skill by name).
- **Why**: user sees empty-looking balls today; solar system gives clear
  hierarchy, neutrality, and performance via instancing.

## D42 — v4 motion system

- **Decision**: define motion tokens in `DESIGN_SYSTEM.md`: easing curves, durations
  (fast ~120 ms, base ~240 ms, slow ~480 ms), spring parameters. All camera, UI
  and object motion uses frame-rate-independent damping or springs (no per-frame
  increments). Camera: critically damped pan/zoom, momentum, eased fly-to with
  slight arc, subtle parallax on desktop. Objects: staggered entrance pop-ins
  (scale with overshoot), hover/press micro-interactions (squash/stretch,
  anticipation, follow-through), idle loops with phase offsets (bob, rotating
  rings, antennas, flags), wind sway for trees/clouds. Characters: secondary
  motion, look-at, blinking, reactions. UI: spring transitions for dock/sheet.
  Technical: no per-frame allocations, reuse vectors/quaternions, useFrame
  budgets, pause when hidden/offscreen, respect prefers-reduced-motion.
- **Why**: user asked for higher animation quality and a documented motion system.

## D43 — v4 curved world and space look

- **Decision**: curved horizon via a shared "curved world" bend applied through
  `onBeforeCompile` (or custom shader) to ground, islands, clouds and props,
  driven by one uniform, with atmospheric haze, fresnel rim glow at the limb, and
  a gradient sky deepening to space with altitude/distance.
- **Raycast strategy**: keep the interactive play area flat. Curvature starts
  beyond an interaction radius (e.g. 60 units), so all stations, hit proxies and
  interaction live on flat geometry; raycasts use unbent geometry with no
  compensation. Only far geometry (ground beyond radius, clouds, sky) is bent.
  Document and test taps near the curve.
- **World edge**: ground rolls off the horizon and dissolves into cloud + space
  instead of a hard edge.
- **Clouds**: many more, layered depths with parallax (low puffy around islands,
  high streaky, sea-of-clouds floor). Instanced billboards or low-poly puffs,
  slow drift, soft fake shadows, limited overdraw (depthWrite false, capped
  layers). Scale count by tier.
- **Space**: twinkling starfield (instanced points/shader, tiered counts),
  nebula gradient, distant planets (ringed, banded, cratered, glowing) and moons
  with slow orbits, asteroid belts, occasional comet/shooting star, satellites
  and a space station relaying amber "signal" pulses to ground stations, aurora at
  horizon. Far layers move less than near ones when panning (parallax).
- **Theme**: day/night tied to theme toggle (night = more stars/glow, day = more
  clouds/warm light). Original designs only; strong contrast between interactive
  content and decoration; decoration tappable only for light reaction.
- **Characters**: astronaut gopher on floating pad, gopher with rocket, Tux in
  space suit, duck/robot/beetle as space explorers, little UFO. Add a few new
  secret discoveries.
- **Why**: user asked for curved earth, clouds, planets, stars and a space look.

## D44 — v4 performance budgets

- **Decision**: `/` unchanged; `/immersive` first-load JS +~10 kB max; lazy 3D
  chunks under ~400 kB gzip total (report actuals, justify overage). Per tier,
  report draw calls and triangles at three camera positions (overview, station,
  closeup): ~200 draw calls or less high, ~120 or less medium, ~60 or less low.
  Star, cloud and character counts scale by tier. Dynamic resolution scaling
  (lower DPR when frame time high, recover when low). Frustum culling, LOD by
  zoom, instancing, shared geometries/materials, dispose on unmount, pause when
  hidden. Keep WebGL-unavailable, reduced-motion and low-end fallbacks. Mobile
  target 60 fps on mid-range phone; clear notice if it cannot keep up + easy
  switch to normal mode. Credits stay accurate; skills logos are existing assets
  used as-is.
- **Why**: user specified these budgets and fallbacks.

## D45 — Skills solar system: runtime texture atlas + InstancedMesh + semantic zoom

- **Decision**: upgrade the D41 solar system with (1) per-planet drei `Html`
  labels, (2) semantic zoom hiding tokens at overview, (3) a runtime-built
  texture atlas (8 columns, 96 px cells, CanvasTexture) sampled by a single
  shared ShaderMaterial on one InstancedMesh per planet. Per-instance `aAtlas`
  (vec4 UV offset/scale) selects the logo cell; `instanceMatrix` is provided by
  the renderer (do not redeclare it in the shader, or the program fails to
  link). View-space billboarding is done in the vertex shader. Interaction is
  retained via InstancedMesh `onClick` with `instanceId`.
- **Why**: fewer draw calls (4 meshes vs 34 planes), readable categories at
  overview, clean zoom-in reveal; no new dependencies or CDN fetches.
- **Alternatives**: per-logo InstancedMesh groups (still ~32 draw calls) or
  standard Material with per-instance UV (not supported without custom shader).

## D46 — Portfolio redesign Phase 1: normal-mode Hero section

- **Decision**: shift portfolio development to normal mode only; 3D mode
  preserved untouched. Redesign `src/components/HeroSection.tsx` with approved
  content: professional title "Software Engineer — Backend & Systems", headline,
  primary positioning "Production backend engineering.", availability
  "Open to backend engineering opportunities", CTAs "View Projects" (#projects-section)
  and "Contact Me" (#contact-section). Layout is a two-column grid (identity +
  system.status panel) with a lightweight terminal-style status card for
  backend/systems identity; keep the existing HeroTopology backdrop (masked,
  lowered opacity) and the tech-logos marquee. Drop the gopher marquee to reduce
  decoration. Keep the "Explore in 3D" tertiary link to preserve mode switching.
- **Why**: first impression should read as a serious backend engineer, not a
  generic developer landing page; approved content only, no invented claims.
- **Alternatives**: keep centered single-column hero (rejected: less distinctive);
  keep gopher marquee (rejected: playful decoration conflicts with professional tone).

## D47 — Portfolio redesign Phase 2: normal-mode About section

- **Decision**: redesign `src/components/AboutSection.tsx` with approved content:
  introduction, engineering mindset, professional perspective, and interests
  (Backend Engineering, Distributed Systems, Networking, 2D Game Development,
  Linux & Systems Programming). Layout is a two-column editorial rail: a signal
  tick + `About` heading, a pull-quote introduction, the framed `theprimeagen.gif`
  (kept, lazy, compact), and a details column with a collapsible block for the
  engineering-mindset and professional-perspective paragraphs behind a
  `Show more` / `Show less` toggle (smooth grid-rows transition, `aria-expanded`/
  `aria-controls`), plus an interests chip list with lucide icons. `ABOUT_PARAGRAPHS`
  export kept (same shape) so immersive outline/panel stay consistent; interests
  also exposed as a string for immersive. No new dependencies.
- **Why**: short, scannable default view with on-demand depth; distinctive
  editorial layout without generic cards; approved content only.
- **Alternatives**: single column wall of text (rejected: dense); always-expanded
  (rejected: long default); removing the GIF (rejected: D9 keeps assets).

## D48 — Normal-mode Phase 3: Experience (2026-12-21)

- Experience shows one professional Asteroidea entry (Software Engineer,
  Jan 2026 – Present); no freelance/internship breakdown or full-time
  framing. Contribution list splits primary/secondary with Show more/Show
  less (grid-rows transition, aria-expanded/aria-controls).
- Production achievement `80+ POS terminals in production` is visually
  highlighted; Cairo International Airport is labeled as planned, not live.
- POSIFY case-study link/badge and internship wording are removed from
  normal-mode Projects and Education; normal-mode POSIFY description is
  neutralized. Data and immersive mode are untouched.

## D49 — Normal-mode Phase 4: Projects section (2026-12-21)

- Redesigned normal-mode Projects section with a distinctive bento layout:
  three flagship projects (GoTron marked In Development, kriminoDB,
  SysAct with 15+ GitHub stars highlighted) get prominent cards; six
  beyond-stack projects (Django/DRF, NestJS, Spring Boot, PHP, Java Swing,
  Android) get a compact grid with per-card expandable descriptions
  (Show more / Show less, grid-rows transition, aria-expanded/aria-controls).
- GoTron clearly marked In Development; UDP networking stated as planned,
  not implemented. SysAct highlighted as a practical tool solving a real
  i3wm problem. All nine repository links verified (HTTP 200).
- Shared `src/data/projects.ts` and immersive mode left untouched: normal
  mode uses a new `src/data/projects-showcase.ts` data file. No new
  dependencies. Lint 0 errors, typecheck and build pass; `/` 13.4 kB /
  144 kB; `/immersive` 958 B /   108 kB.

## D50 — Normal-mode Skills & Technologies section (2026-12-21)

- Redesigned normal-mode Skills section as a categorized panel grid: six
  category panels (Backend, Databases, Systems & Networking, Tools &
  Infrastructure, Frontend, Game Development & Low-Level Programming),
  each with a category icon and skill chips that carry an icon and label.
- Added normal-mode-only data file `src/data/skills-showcase.ts`; shared
  `src/data/skills.ts` and immersive mode left untouched. No levels,
  years, or ratings are claimed.
- All 30 requested skills are represented, including conceptual items
  (TCP, HTTP, Distributed Systems, Concurrency, Networking) and items
  without official logos (Spring Boot, Lua, Love2D, SDL2, SDL3), which use
  recognizable Lucide icons. Official logos are used where available.
- No new dependencies. Lint 0 errors (7 pre-existing `<img>` warnings),
  typecheck and build pass; `/` 13.4 kB / 144 kB; `/immersive` 958 B /
  108 kB.


## D51 — Normal-mode Education section and section order (2026-12-21)

- Redesigned normal-mode Education section with a vertical timeline, clear
  In Progress status for the Professional Master's, and topic chips with
  icons/logos instead of inline strings. Added normal-mode-only data file
  `src/data/education-showcase.ts` with corrected descriptions (POSIFY/
  Asteroidea reference removed from the Bachelor's description) and the
  requested topic lists. Shared `src/data/education.ts` and immersive mode
  left untouched.
- Reordered normal-mode sections to Hero, About, Experience, Projects,
  Skills & Technologies, Education, Resume, Contact; updated StickyNav to
  match. Section ids and anchors unchanged.
- No new dependencies. Lint 0 errors (8 pre-existing `<img>` warnings),
  typecheck and build pass; `/` 13.4 kB / 144 kB; `/immersive` 958 B /
  108 kB.

## D52 — Normal-mode Resume section redesign (2026-12-21)

- Redesigned normal-mode Resume section with the same visual language as the
  other redesigned sections (signal-bar heading, intro text, framed viewer).
  Replaced the separate "Download PDF" button with an integrated toolbar
  inside the PDF viewer.
- PDF viewer (react-pdf, already a dependency) toolbar now includes:
  previous/next page, current page / total pages, zoom out, zoom level,
  zoom in, fit-to-width, download (existing PDF), and open in new tab.
  Added accessible labels, keyboard shortcuts (arrows, +/-, 0), loading and
  error fallbacks, and responsive sizing. No nested scrolling at default zoom.
- Immersive mode and unrelated sections left untouched; only
  `src/components/PDFViewer.tsx` and `src/components/ResumeSection.tsx`
  changed. The existing PDF (`public/resume.pdf`) and its download name
  (`Ayoub_Krimi_Resume.pdf`) are unchanged.
- No new dependencies. Lint 0 errors (8 pre-existing `<img>` warnings),
  typecheck and build pass; `/` 12.9 kB / 143 kB; `/immersive` 959 B /
  108 kB. No horizontal overflow at 375/768/1440 px.

## D53 — Normal-mode Contact section redesign (2026-12-21)

- Redesigned the normal-mode Contact section as a closing "open channel"
  panel: signal-bar heading, intro text welcoming software engineering
  opportunities and collaborations, a prominent email CTA card
  (`mailto:ayoub.krimi14@gmail.com`), four channel cards (phone `tel:`,
  Telegram, GitHub, LinkedIn), the existing demo GIF in a framed preview,
  and a subtle terminal-node sign-off (vertical trace + signal dot).
- All external links open in a new tab with `noopener noreferrer` and an
  sr-only "(opens in a new tab)" hint; phone and email use `tel:` and
  `mailto:`. Icons are decorative (`aria-hidden`).
- Immersive mode untouched: the shared `CONTACT_INTRO` and `LINK_ITEMS`
  exports keep their original values for the immersive outline and panel;
  normal mode uses its own lead copy and channel list.
- No new dependencies. Lint, typecheck and build pass; no horizontal
  overflow at 375/768/1440 px.

## D54 — Copy buttons for email and phone in Contact (2026-12-21)

- Added `src/components/CopyButton.tsx` (small client component) and wired
  it into the normal-mode Contact section: an icon button next to the email
  address and one at the end of the phone card. Each copies the exact text
  (`ayoub.krimi14@gmail.com`, `+216 55 409 969`) with the Clipboard API and a
  legacy `execCommand` fallback; the icon swaps to a check mark for 2 s.
- Accessible: 44 px button, `aria-label` (`Copy email address` /
  `Copy phone number`), and a polite live region (`Copied to clipboard` /
  `Could not copy to clipboard`).
- The email card and channel cards are no longer whole-card anchors where a
  nested button would be invalid: the email address and the pill are separate
  links, and the channel link uses a stretched overlay under the copy button.
- Shared `CONTACT_INTRO` / `LINK_ITEMS` exports untouched; immersive mode
  unchanged. No new dependencies.

## D55 — Remove the gopher demo banner from normal Contact (2026-12-21)

- User request: remove the animated gopher demo banner (`demo.gif` figure)
  at the bottom of the normal-mode Contact section.
- The `<figure>` and its `withBasePath` import are removed from
  `ContactSection.tsx`; the sign-off terminal node stays. `public/demo.gif`
  and the immersive ContactPanel that still uses it are untouched.

## D56 — Internationalization (en / ar / fr) on branch feat/i18n (2026-12-21)

- New branch `feat/i18n` from `portfolio/normal-mode-redesign`. Keeps the
  static export and all existing routes (`/`, `/projects/[slug]`, `/immersive`).
- Approach: lightweight client-side i18n, no new dependency. The site is a
  static export with no server runtime, and visitors pick their language in
  the browser, so the locale lives in localStorage (`portfolio:locale`) and in
  the `<html lang dir>` attributes instead of in URL prefixes. English is the
  default; the selected locale persists across visits.
- Files: `src/i18n/config.ts` (locales, direction, labels), `locales/en.json`,
  `locales/ar.json`, `locales/fr.json` (same key structure), `translate.ts`
  (dot-path lookup, `{param}` interpolation, English fallback), `I18nProvider.tsx`
  (`useI18n`: `t`, `tr`, `locale`, `dir`, `setLocale`), `content.ts` (localized
  views over the data showcase files, falling back to the English data value).
  `src/app/layout.tsx` wraps the app in `I18nProvider` and adds an inline
  pre-hydration script for the stored locale, plus `IBM Plex Sans Arabic`
  (`--font-arabic`, preload off) for Arabic.
- All normal-mode copy comes from the JSON files: nav, hero, about, experience,
  projects (UI + all 9 showcase entries), skills (categories + items),
  education, resume, PDF viewer, contact, copy button, mode toggle/return card,
  and the POSIFY case study. Data files keep ids, slugs, links, logos, dates and
  icons; their text is resolved by slug/id and falls back to English. Shared
  exports used by immersive mode (`CONTACT_INTRO`, `LINK_ITEMS`,
  `ABOUT_PARAGRAPHS`, `ABOUT_INTERESTS`) stay unchanged in English.
- Language switcher: `LanguageSwitcher` dropdown (globe + code; code shown from
  `lg`) in the desktop nav and a three-button group in the mobile sheet.
  Nav links use `px-1` at md so all three locales fit at 768 px without
  overflow.
- RTL: `dir="rtl"` for Arabic; logical utilities (`start-*`, `ps-*`, `border-s`,
  `me-*`) for timeline, sheet and tabs; mirrored arrows (`rtl:rotate-180`,
  `rtl:-scale-x-100`); mobile sheet opens from the right with the close button
  on the left; email, phone and handles are wrapped in `<bdi dir="ltr">`.
  Arabic unlayered CSS uses `IBM Plex Sans Arabic`, zeroes letter-spacing and
  relaxes display line-height / size.
- Resume: each locale file has `resume.file` and `resume.downloadFileName`;
  ar and fr currently point to the same English `resume.pdf` /
  `Ayoub_Krimi_Resume.pdf`. To add a translated resume, add the PDF to
  `public/` and change those two keys in that locale JSON.
- Not translated yet: `/immersive` 3D scene chrome and panels (still English);
  the page follows the selected `lang`/`dir` and theme. Metadata stays English.
- Checks: lint (0 errors), typecheck, build pass; `/` 35.8 kB / 186 kB,
  `/projects/[slug]` 5.84 kB / 156 kB, `/immersive` 967 B / 108 kB (all three
  dictionaries are in the client bundle). Browser checks at 375/768/1440 in
  all three locales: no horizontal overflow, switcher works and persists,
  AR renders RTL with Arabic font, case study page localized, copy button
  labels/status localized.

## D57 — Immersive mode on/off flag NEXT_PUBLIC_HIDE_3D (branch feat/i18n)

- **Decision**: add a build-time switch, `NEXT_PUBLIC_HIDE_3D`, committed in
  `.env.production` (set to `true`), documented in `.env.example`, and
  overridable per machine with a git-ignored `.env.local`. Single helper
  `src/lib/features.ts` exporting `IMMERSIVE_ENABLED = process.env.NEXT_PUBLIC_HIDE_3D !== "true"`;
  no other file reads the variable directly. `.gitignore` adds
  `!.env.production` next to `!.env.example` so both stay tracked while other
  `.env*` files stay ignored.
- **Why build time**: the site is a static export on GitHub Pages, so
  `NEXT_PUBLIC_*` values are inlined by `next build`. The GitHub Actions
  workflow runs `npm run build` with `.env.production` loaded automatically.
  To flip the mode: edit `.env.production`, commit, push to `main` so the
  workflow redeploys.
- **Hidden when true**: remove the `Normal | 3D` toggle from all nav layouts,
  the `Explore in 3D` hero button and the first-visit `ModeReturnCard` (no
  gaps left behind). `getStoredMode`/`setStoredMode` become no-ops so a saved
  `portfolio:mode` is ignored. `/immersive` renders `ImmersiveDisabled`: a
  meta refresh to the basePath home (`/portfolio/` in prod), a `Home` fallback
  link, `robots: noindex` and no immersive metadata. No other route links to
  `/immersive`, and there is no sitemap referencing it.
- **Chunk elimination**: `next.config.ts` imports `IMMERSIVE_ENABLED` and, when
  hidden, adds a `NormalModuleReplacementPlugin` that swaps
  `components/immersive/ImmersiveEntry` for `ImmersiveEntryDisabled` (renders
  null). Webpack still emits a dynamic-import chunk when the import sits in a
  condition inside a module, so replacing the module at config time is what
  actually removes the shell, three, R3F and postprocessing chunks. The
  route's own `ImmersiveEntry` guard and page branch are a second layer.
- **Unchanged**: the hero 3D scene on `/`, all immersive source files (nothing
  deleted; the mode returns fully when the flag is `false` or missing), and
  normal-mode content and design.
- **Checks**: lint, typecheck and build pass for `true` and `false`. True: no
  `/immersive` link in exported HTML, no immersive chunk emitted or requested,
  and `/immersive` redirects to `/portfolio/`. False: toggle, `Explore in 3D`
  and `/immersive` with the 3D canvas work in the browser. Visible text of `/`
  differs only by the toggle and button labels. `.env.production` stays `true`.
