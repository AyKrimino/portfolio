# Immersive Mode Plan

Second way to experience the same portfolio: one continuous, scroll-driven 3D
world on its own route `/immersive`. Normal mode stays the default and the safe
path.

- Branch: `feat/immersive-mode` (from `redesign/3d-ui` @ `3a7359b`). Push every
  commit to `origin/feat/immersive-mode` (D24).
- Status: **approved (Variant A, 2026-12-19); slice F done, slice G next.**
- Slices A–G are listed at the bottom. After each slice: checks, visual check,
  content check, bundle/model report, docs, commits, ≤ 5-line summary, wait for
  "continue".

## 1. Goals and non-goals

Goals:

- A game-like, memorable showpiece that uses the real portfolio content from
  the same data files and copy. No rewrites, no invented content.
- Normal mode is not restyled further (paused after slice 2). No immersive code
  loads on `/` except the small "Normal | 3D" switch and the hero entry call to
  action.
- Works with static export and basePath `/portfolio`; no runtime CDN fetches;
  keyboard and screen-reader operable; 60 fps target on a mid-range phone.

Non-goals: no audio, no physics engine, no GSAP, no server runtime, no forced
redirects, no multiplayer/store/backend.

## 2. Mode switching and routing

- `/immersive`: new static route (`src/app/immersive/page.tsx`), client shell
  loaded through `next/dynamic(..., { ssr: false })` with a static fallback
  view. Its own `metadata` (title "Ayoub Krimi — Immersive 3D Mode", noindex?
  no — crawlable) with `<link rel="canonical" href="https://aykrimino.github.io/portfolio/">`
  pointing to `/` (the canonical home URL; basePath-aware in prod).
- Toggle in the nav of both modes: a two-item control `Normal | 3D`
  (`aria-pressed`/tab semantics, 44 px targets). In normal mode "3D" is a link
  to `/immersive`; in 3D mode "Normal" links to `/`.
- Entry CTA near the hero in normal mode: secondary 44 px button, same style as
  slice 2 "Contact Me": "Explore in 3D". This is the only new UI on `/`.
- First-visit card in normal mode (dismissible, bottom-left, not a gate):
  "Continue in 3D mode" + "Not now". Shown only if `localStorage` remembers a
  previous 3D choice, or once on first visit (dismiss stored). Wrapped in
  `try/catch`. No forced redirects.
- Always visible in 3D mode: "Exit to normal mode" control (top-right) plus a
  "switch to normal mode" escape on the loading screen and on fallback notices.
- localStorage keys (try/catch): `portfolio:mode` = `"normal" | "3d"`,
  `portfolio:3d-card-dismissed` = `"1"`.

## 3. Eligibility and fallbacks

Checked on `/immersive` before mounting the scene:

| Signal | Detection | Result |
| --- | --- | --- |
| WebGL missing | create test canvas, 1×1 `webgl2`/`webgl` context | hard fallback: notice + DOM-only immersive content (same overlay panels and outline, no canvas) + "Exit to normal mode" |
| Reduced motion | `matchMedia("(prefers-reduced-motion: reduce)")` | notice recommending normal mode; override "Continue in 3D mode (static)" renders one frame per station change and disables idle motion/parallax |
| Save-Data | `navigator.connection?.saveData` | notice recommending normal mode; override allowed |
| Low-end device | `deviceMemory <= 2` or `hardwareConcurrency <= 2`, or coarse pointer + small screen with `deviceMemory <= 4` | notice recommending normal mode; override allowed (runs low tier) |
| Context loss | `webglcontextlost` event | freeze scene, show notice with "Reload scene" and "Exit to normal mode"; reload rebuilds the renderer |
| Model load failure | drei `useGLTF` error / fetch 404 | `ModelOrFallback` keeps the procedural stand-in, no error UI |

The notice is a DOM banner, never a blocking gate, and normal mode is always one
click away.

## 4. Two concept variants for the world's look

### Variant A — "Signal Archipelago" (floating islands in the mesh) — recommended

Eight platforms float over a calm amber-tinged mesh sea (the hero topology
extended into a ground plane with slow pulses). Each station is a small island
with a distinct silhouette: a lit doorway arch (Home), a workbench with the
gopher and a wall of notes (About), a corridor of server racks (Experience), a
desk with a lamp and a stack of books (Education), an arc of dioramas
(Projects), a floating constellation of skill nodes (Skills), a lectern with a
glowing document frame (Resume), and a post box / contact terminal (Contact).
A thin amber "trace" line snakes from island to island — the camera follows it,
and this is the literal version of the slice 1–2 "trace rail" language.

- Light: hemisphere + one directional key light + emissive amber accents from
  materials (no per-station light count growth). Fog matches the page background
  so the far islands fade into the paper (light) or graphite (dark) sky.
- Theme: `next-themes` resolved theme swaps the palette; light theme = warm
  paper sky and dark graphite objects, dark = graphite sky with amber signal.
- Mobile: fewer islands visible at once (fog + camera FOV), low tier drops the
  mesh sea to a simple grid and instances fewer props.

### Variant B — "Night Data-Center Corridor"

One long straight corridor of racks and cable trays at night. Each station is a
bay between racks: a door frame, a desk in a rack bay, a monitor wall. The
camera moves forward on a rail; amber LEDs and pulses mark stations.

- Pros: strongly "backend engineer", simple linear camera path, cheap geometry.
- Cons: one silhouette repeated eight times gets monotonous; the linear
  corridor makes click-to-focus less interesting (no side angles); a dark-only
  look weakens the light theme; harder to host varied dioramas (parking barrier,
  book, blackboard) inside rack bays without looking forced.

### Recommendation

**Variant A "Signal Archipelago"**, borrowing Variant B's corridor of racks as
the set dressing for the **Experience** station only, and the hairline grid from
`DESIGN_SYSTEM.md` as the mesh-sea pattern. It reuses the topology idea already
established in the hero (so 3D mode feels like stepping *into* the hero scene),
gives each station its own silhouette, supports both themes, and gives the
camera room for arcs and focus shots. Variant B stays documented as the
fallback look if the user prefers it.

## 5. World layout, station by station

Order along the camera path (matches normal mode section order). Station ids
keep the normal-mode section ids for deep links: `#hero-section`,
`#about-section`, `#experience-section`, `#education-section`,
`#projects-section`, `#skills-section`, `#resume-section`, `#contact-section`.

| # | Station | 3D set (procedural unless noted) | Ambient idle | Scroll-triggered | Click / tap | DOM panel (real content) |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Home | Floating arch doorway with "AK" signal glyph (procedural), the hero gopher mascot, pulsing topology floor around the island | pulses travel on floor edges; gopher idle bob, looks at cursor | camera rises over the island; title panel fades in | gopher squashes and waves; clicking the arch glows and opens the Home panel | Name, role headline, status pill, short bio, "View Projects" and "Contact Me" buttons (same copy and targets `#projects-section`, `#contact-section`) |
| 2 | About | Workbench with CRT/terminal already used? No — bench with keyboard, coffee mug, and the framed `theprimeagen.gif` as a DOM overlay? See note below | steam from mug, flickering screen glow | bench lamp switches on; notes sway | click bench: drawer opens, gopher pops up (easter egg) | About paragraphs (same copy as `AboutSection`), `theprimeagen.gif` displayed as a DOM `<img loading="lazy">` inside the panel with the same alt text (the GIF is not a texture) |
| 3 | Experience | Corridor of two server racks linked by a trace rail (Variant B dressing) | rack LEDs blink, fan spin, trace pulses along the rail | each rack lights up amber as the camera approaches; highlight list appears | click rack: it expands forward, panels slide out, camera nudges in | Both roles from `src/data/experience.ts`: role, company (link `https://asteroidea.co/`), location, period, duration, highlights, tech chips, current badge |
| 4 | Education | Desk with lamp, stack of books, and a small blackboard/planter | lamp flicker, dust motes | in-progress degree (master's) gets a signal pulse ring; completed degree settles | click book/desk: page flutter, camera nudge | Both entries from `src/data/education.ts`: degree, field, institution, location, period, status badge, description, skill chips; bachelor's entry gets the "View POSIFY Case Study" link to `/projects/posify` |
| 5 | Projects | Arc of 7 dioramas on one long island: POSIFY = parking barrier + ticket kiosk; SysAct = retro terminal; AyatAlHaqq = open book on a stand; Classroom LMS = blackboard + desk; ResumeGen = document press; ClassicPhp Store = small shop cart/shelf; Donation System = coin box. 4 featured dioramas sit on the main path for the camera, 3 extra dioramas sit on a side row behind them (still visible, reachable by click or keyboard) | each diorama idles with one moving part (barrier arm swings slowly, terminal cursor blinks, book pages breathe, chalk tray, cart wheel, coin glint) | each diorama wakes when the camera nears it (arm lifts, terminal scrolls, pages turn) | click focuses the camera on the diorama, plays its animation, opens the project panel | All 7 projects from `src/data/projects.ts`: title, shortTitle, description, tech chips, date, category, Featured/Deep Dive badges where the normal site shows them, Source / Live Demo links, "View Case Study" for POSIFY. "Show all projects" / "Show less" toggle kept (reveals the 3 non-featured dioramas and their panels) |
| 6 | Skills | Constellation: 4 category hubs (Languages, Frameworks & Libraries, Databases & Message Brokers, Tools) with skill nodes orbiting their hub; node size/emissive shows level | slow orbit, twinkling nodes, lines drawn from each hub to its nodes | hubs light in sequence as the camera passes | click a skill node: node pops, panel filters to that skill; click hub: whole group highlights | 4 categories from `src/data/skills.ts`: category label, every skill with logo (`<img>` in the DOM panel, not a texture), level text and the same three-tick level indicator with the same aria-labels. Cross-links only if derived from existing data: a skill-to-project link appears only where the skill name literally appears in a project's `techStack` (e.g. Go → POSIFY, SysAct; React → POSIFY, AyatAlHaqq, Classroom LMS). No other links, no new relation text |
| 7 | Resume | Lectern with a glowing document frame and floating page sheets | sheets flutter, page glow | camera tilts to the frame; sheet stack fans out | click frame: document scan line sweeps, panel opens | Same resume block: embedded PDF viewer (reuse `PDFViewer` in the panel), "Download PDF" link to `resume.pdf` with download name `Ayoub_Krimi_Resume.pdf` |
| 8 | Contact | Post box / endpoint pedestal with three signal beacons (email, GitHub, LinkedIn) and a small demo screen showing `demo.gif` in the DOM panel | beacons blink in turn; flag waves | beacons pulse brighter as camera arrives | click a beacon: it bursts particles, opens the matching contact action; clicking the pedestal opens the contact panel | Same contact content as `ContactSection`: email `mailto:ayoub.krimi14@gmail.com`, `https://github.com/AyKrimino`, `https://linkedin.com/in/ayoub-krimi`, plus the existing demo GIF content from `ContactSection` shown in the panel |

Notes:

- No real content is baked into textures. All text, images, GIFs, logos and PDF
  content live in DOM overlays. Canvas objects are decorative and
  `aria-hidden`; clickable canvas objects have DOM-equivalent buttons in the HUD
  / outline so keyboard and screen-reader users can do everything.
- `theprimeagen.gif` and `demo.gif` stay in place as assets; in 3D mode they are
  DOM images inside panels (`loading="lazy"`), never textures.

## 6. Camera path and scroll model

- One `THREE.CatmullRomCurve3` through 8 station anchors (plus 2 guide points
  between Home and About and between Contact's approach). Each station owns a
  `u` range on the curve, a camera look-at target and an optional focus shot
  (camera position + target for clicked dioramas).
- Scroll driver: a tall native scroll container (`height: calc(var(--stops) *
  100svh)`, `--stops` ≈ 10 desktop / 11 mobile) inside the immersive page; a
  fixed full-viewport canvas + HUD overlay sit above it. `scroll` events write
  a target progress ref (`scrollY / (height - innerHeight)`); the frame loop
  lerps progress (damped, ~6/s) and reads the curve. No hijacking: native
  momentum, touch and trackpad work as usual. `scroll-behavior: smooth` is not
  forced on the container.
- Station mapping: progress is split into 8 equal station spans with short
  transition spans between them. HUD shows the current station name and a
  progress bar (`role="progressbar"` with `aria-valuenow`).
- Keyboard (when the immersive shell has focus or focus is on body):
  ArrowDown / ArrowRight / PageDown / Space = next station; ArrowUp /
  ArrowLeft / PageUp / Shift+Space = previous; Home / End = first / last. Keys
  scroll the native container by one station height (`scrollTo` smooth unless
  reduced motion). `Tab` stays normal DOM order; no key is trapped.
- Mini-map: clickable station list in the HUD (8 buttons with names + dot
  state). Click scrolls to that station. Current station = `aria-current="step"`.
- Click-to-focus on a diorama/object: camera tweens to the focus shot over
  `--duration-scene` (800 ms, 0 ms reduced motion), opening the DOM panel; Esc
  or "Close" returns to the path.
- Pointer parallax: fine pointers only, camera offset ±0.25 units / ±1.5°,
  damped; off on coarse pointers and reduced motion.

## 7. Interaction inventory

| Interaction | Where | Feedback |
| --- | --- | --- |
| Hover (fine pointer) | any interactive object (arch, racks, dioramas, skills, beacons, gopher) | emissive/outline highlight, cursor changes to pointer, small wobble on the object |
| Tap / click on object | same | squash-pop animation, particle burst (instanced points, pooled), camera nudge, panel opens |
| Global tap ripple | anywhere on the canvas | amber ring expands on the floor plane at the raycast point (single pooled ring mesh, 600 ms) |
| Hover on DOM buttons | HUD, panels, toggle | existing design-system hover/focus styles |
| Cursor parallax | desktop fine pointer | subtle camera offset, damped |
| Scroll | native container | camera moves along path; station props react as they approach |
| Keyboard | arrows, PageUp/PageDown, Home/End, Esc, Tab/Shift+Tab | smooth station jumps, panel close, visible focus ring on every control |
| Gopher mascot | Home (and a small one on About) | idle bob, head turns toward cursor (procedural bone-less look-at), waves when reached, squashes on click, particle hearts? No — amber spark burst only |
| Easter eggs (unobtrusive, no text on screen) | (1) clicking the gopher 5 times makes it spin and leaves small footprints on the island for the session; (2) clicking all 4 rack/diorama lights in Experience lights the trace rail fully for 10 s; (3) typing `go` on the keyboard when no panel is open makes the gopher run across the path once | visual only, no new copy, no audio |
| Panels | all stations | slide in from the right on desktop, bottom sheet on mobile; focus moves into panel, Esc closes and returns focus; content selectable |
| Show all projects | Projects | same toggle behavior as normal mode, reveals the 3 extra dioramas and their panels |

## 8. HUD and allowed UI chrome (content freeze exception)

All real content stays identical to `docs/ai/baseline/` and `src/data/*`. The
immersive experience needs UI chrome; these strings are the only new visible
text and are listed in `DECISIONS.md`:

- Mode toggle: `Normal`, `3D`.
- Entry CTA (normal mode hero): `Explore in 3D`.
- First-visit card: `Continue in 3D mode`, `Not now`.
- Loading screen: `Loading 3D experience…`, percentage, `Switch to normal mode`.
- Eligibility notice: `Your device may not run 3D mode smoothly. Normal mode is
  recommended.`, `Continue anyway`, `Exit to normal mode`.
- HUD: `Exit to normal mode`, `Credits`, `Close`, `Skip to content`, station
  names (`Home`, `About`, `Experience`, `Education`, `Projects`, `Skills`,
  `Resume`, `Contact` — same words as the nav), `Show all projects` /
  `Show less` (same as normal mode), progress label `Station 1 of 8` style,
  `Open station menu`, `Model credits`.
- Canvas object labels (DOM buttons overlaid on or listed under the HUD, also
  the accessible names): e.g. `Gopher mascot`, `POSIFY diorama`, `SysAct
  diorama`, `AyatAlHaqq diorama`, `Classroom LMS diorama`, `ResumeGen diorama`,
  `ClassicPhp Store diorama`, `Donation System diorama`, `Server rack 1`,
  `Server rack 2`, skill names, `Email`, `GitHub`, `LinkedIn`.
- Screen-reader skip link: `Skip to content`.
- Screen-reader-only outline headings: station names only; everything else is
  the real content.
- Credits panel: asset names, authors, licenses, URLs (see `CREDITS.md`).
- Context-loss notice (slice B, §3): `The 3D scene stopped responding. Reload
  the scene or use normal mode.` and `Reload scene` (logged in D26).
- Station action buttons (slice C, DOM controls for the canvas objects): `About
  workbench`, `Education desk` (`Server rack 1` / `Server rack 2` are already
  listed above; logged in D27). Panel headings are the station names, and the
  panel close button is `Close` (already listed).

No other new visible text. Decorative in-canvas labels (numbers, glyphs) are
`aria-hidden` and not translated from copy.

## 9. Accessibility plan

- Skip link as the first focusable element: jumps to `#immersive-content`.
- Visually hidden, DOM-only outline (`sr-only` container, always in the DOM,
  crawlable) holds every station's real content in order: Home, About,
  Experience, Education, Projects (all 7), Skills, Resume (text summary + link),
  Contact. It reuses the same data and copy as normal mode. When a panel is
  open, the visible panel content is the same text; avoid duplicate reading by
  hiding open panel content from the outline? No — keep the outline as the
  canonical DOM copy and mark the panel as a dialog; screen readers handle it.
- HUD mini-map is a real `<nav aria-label="Stations">` list of buttons; current
  station has `aria-current="step"`.
- Every canvas interaction has a keyboard-reachable DOM control: diorama and
  skill buttons live in a visible-on-focus toolbar / inside panels, and the
  outline links jump to stations.
- Focus: visible 2 px `--ring` focus ring (design system), focus moves into an
  opened panel and returns on close, no focus trap except the panel's own
  Escape close. No keyboard trap on the canvas.
- Canvas wrapper `aria-hidden="true"`; all meaningful content is DOM.
- Reduced motion: no idle motion, no parallax, camera jumps between stations,
  one static frame per station; notice recommends normal mode.
- Contrast: panels use the existing tokens (`bg-card`, `text-foreground`,
  `text-muted-foreground`, `--signal-ink`), AA both themes. 3D object colors
  are decorative but aim for 3:1 against the sky.
- Metadata: `/immersive` has its own `metadata` export; canonical points to `/`.
- Touch targets ≥ 44 px, safe-area insets (`env(safe-area-inset-*)`) on HUD,
  panels, and exit control.

## 10. Technical architecture

- Route: `src/app/immersive/page.tsx` (server component, exports metadata) →
  renders `ImmersiveShell` (client, `next/dynamic` with `ssr: false`, static
  loading view).
- Code split: nothing from `src/components/immersive/**` or the immersive
  three scene is imported by normal-mode routes. Dependencies used only by
  `/immersive` (`@react-three/drei`, `@react-three/postprocessing`,
  `postprocessing`) must not appear in `/`'s chunks — verified every slice by
  scanning `out/_next/static/chunks` and the build table.
- Normal mode changes only: `StickyNav` adds the `Normal | 3D` toggle,
  `HeroSection` adds one entry CTA, a small `ModeReturnCard` client component
  (localStorage only, `next/dynamic` optional). Target growth: ≤ ~2 kB on `/`.
- Renderer: one R3F `Canvas` for the whole immersive route, `frameloop="always"`
  while visible, `"never"` when the tab is hidden or the canvas is offscreen (IO
  + `visibilitychange`), `"demand"` under reduced motion.
- Quality tiers (chosen once on mount, overridable by device signals):

| Tier | When | DPR cap | Antialias | Lights | Shadows | Post | Scene density |
| --- | --- | --- | --- | --- | --- | --- | --- |
| high | desktop, cores > 8, memory > 8, width ≥ 1200, fine pointer | 2 | on | hemisphere + 1 directional + ambient | one low-res directional shadow map (1024) for Projects/Home only | bloom (selective, `@react-three/postprocessing`) | full props, mesh sea, particles, full inflate |
| medium | width ≥ 768, cores/memory > 4 | 1.5 | on | hemisphere + 1 directional | none | none | fewer particles, simplified sea, diorama details |
| low | width < 768, coarse pointer + low memory, memory ≤ 4 or cores ≤ 4 | 1 | off | hemisphere + 1 directional (no shadow) | none | none | instanced-only props, no sea mesh (grid shader), fewer particles, no diorama micro-parts |

- No per-frame allocations: all vectors/quaternions/matrices preallocated in
  module or component refs; no `new` in `useFrame`; pooled particles and ripples.
- Instancing: mesh-sea nodes, rack LEDs, skill nodes, particles, footprints.
- Lights: at most 3 in the scene (hemisphere, directional, ambient); station
  "lights" are emissive materials, not real lights.
- No real-time shadows on low (and medium).
- Post-processing only on high: selective bloom via `@react-three/postprocessing`
  `EffectComposer` + `Bloom` with emissive threshold; lazy-loaded only when
  tier === high so medium/low never download it (separate dynamic import inside
  the scene module).
- Pause/dispose: pause the loop offscreen/hidden; dispose all geometries,
  materials, render targets, composer, and listeners on unmount. Created
  textures are procedural (canvas/data) and disposed too.
- Context loss: `webglcontextlost` → prevent default, pause, show notice with
  reload/exit; `webglcontextrestored` → rebuild or reload the scene.
- Model loading: `ModelOrFallback` (`src/components/immersive/ModelOrFallback.tsx`):
  config map `{ scale, offset, rotation, animations, tierLod }`; loads
  `withBasePath("/models/<id>.glb")` through drei `useGLTF`; on error or
  missing file renders the procedural stand-in; suspends with the loading
  screen's progress (drei `useProgress`). Missing files are normal, so fetch
  404s are caught and not logged as errors.
- No CDN at runtime: no drei `Environment` presets (use procedural lights or a
  self-hosted HDRI in `public/` if needed), no `Text` font fetches (no 3D text
  fonts needed; text is DOM), no Draco (use meshopt if compression is added;
  decoder self-hosted under `public/draco/` only if a GLB requires it).
  `useGLTF` on uncompressed or meshopt GLBs needs no decoder; meshopt decoder
  is self-hosted at `public/meshopt/meshopt_decoder.wasm` (or module) and wired
  with `useGLTF.setDecoderPath`? Implementation detail checked in slice G.
- Materials: recolor imported GLB materials in code to palette tokens (graphite
  body, amber emissive accents, warm paper metal where suitable); resolve
  colors from CSS vars through the same 1×1 canvas helper as slice 2; refresh
  on theme change.
- Loading screen: real progress from drei `useProgress` (loaded/total bytes)
  plus model bytes; progress bar, "Switch to normal mode" link always visible;
  fails open to normal mode after an error.
- Mobile-first: safe-area insets on all fixed chrome; touch targets 44 px;
  panels become bottom sheets under 640 px; no hover-only affordances; passive
  scroll listeners; `touch-action: pan-y` on the canvas.
- Self-hosted assets: all under `public/` with `withBasePath`; models in
  `public/models/<id>.glb`; optional decoder in `public/decoders/`.

## 11. Performance and payload budgets

- Total model payload ≤ 5 MB across all GLBs; each model ≤ 500 KB after
  optimization; gopher mascot ≤ 1 MB (justified: hero mascot with animation);
  each ≤ 50k triangles; textures WebP, ≤ 1024 px.
- Immersive route bundle (not on `/`): target first-load JS ≤ ~250 kB gz for the
  shell + HUD (three + R3F shared with the lazy scene); 3D scene chunks
  (three, R3F, drei, three-stdlib helpers actually used) aim ≤ ~450 kB gz
  total; postprocessing chunk loaded for high tier only, aim ≤ ~60 kB gz.
  Report actual chunk sizes each slice. Justification: `/immersive` is opt-in
  and code-split, so this does not count against the `/` budget.
- `/` first-load budget unchanged: slice 2 `/` = 11.5 kB / 141 kB (baseline
  10.4 / 140). The mode toggle + entry CTA + first-visit card must keep `/`
  growth within ~+2 kB of slice 2 (≤ ~3 kB vs baseline; still far under the
  ~15 kB guide). Verify no drei/postprocessing/immersive chunk in `/` output.
- Runtime: target 60 fps on a mid-range phone at low tier; ≤ 80 draw calls on
  high, ≤ 40 on medium, ≤ 25 on low (excluding instanced counts); geometry
  triangles per frame ≤ 150k high, ≤ 80k medium, ≤ 40k low.

## 12. Dependencies (approved list, pinned)

| Package | Version | Type | Why |
| --- | --- | --- | --- |
| `@react-three/drei` | `10.7.9` | runtime | GLTF loading (`useGLTF`), loading progress (`useProgress`), minimal helpers; peer `react ^19`, `three >=0.159`, `@react-three/fiber ^9` — all compatible. |
| `@react-three/postprocessing` | `3.2.2` | runtime | Selective bloom on high tier only (`EffectComposer`/`Bloom`); peer `react ^19`, `three >=0.156`, `@react-three/fiber >=9.7`, `postprocessing ^6.36`. |
| `postprocessing` | `6.39.6` | runtime (transitive peer) | Required by `@react-three/postprocessing`; pin explicitly so the lockfile is reproducible. |
| `maath` | `0.10.8` | optional | Not installed unless a damp/easing helper is actually needed; prefer our own damp functions. |
| `@gltf-transform/cli` | `4.5.1` | dev tool only, **not** a dependency | Run via `npx @gltf-transform/cli` when GLBs arrive; never in `package.json`. |

No physics engine, no GSAP, no other libraries without user approval.
`three`, `@react-three/fiber`, `motion` are already installed (D6). `motion`
may be used for DOM panel transitions in immersive mode only if it stays out of
normal-mode first load.

## 13. Model policy and credits

- Order: procedural geometry first → permissive external models with a direct
  file URL and verified license → user-provided GLBs in `public/models/`.
- See `docs/ai/MODEL_MANIFEST.md` for the wanted models and their procedural
  stand-ins, and `docs/ai/CREDITS.md` for the asset register and license rules.
- Any required attribution is shown in the in-app Credits panel (the only place
  new credit text is allowed; listed in DECISIONS.md).

## 14. Dependencies on normal mode (minimal, logged)

Expected normal-mode edits (each logged in `DECISIONS.md`):

1. `StickyNav`: add the `Normal | 3D` toggle. Must keep all existing ids,
   labels, Sheet behavior and fit at 768 px (watch the tight desktop nav).
2. `HeroSection`: add the "Explore in 3D" secondary CTA next to the existing
   buttons.
3. New `ModeReturnCard` (client, localStorage) rendered in the home page or
   layout; renders nothing until mounted; dismissed state persisted.
4. Shared helper: `withBasePath` already exists; no data or copy changes.

If the 768 px nav no longer fits, the minimal fix is to shorten nothing and
instead move the toggle into the mobile Sheet + keep a compact icon toggle in
the bar; logged as a bug/contrast fix in `DECISIONS.md`.

## 15. Slice list

- **Docs (this stage)**: `IMMERSIVE_PLAN.md`, `MODEL_MANIFEST.md`, `CREDITS.md`;
  update `PLAN.md`, `PROGRESS.md`, `DECISIONS.md`, `AGENTS.md`. Stop for
  approval.
- **A — Mode switch and scaffold**: branch/route `/immersive` with its metadata
  and canonical; `Normal | 3D` toggle in both navs; hero CTA; dismissible
  first-visit card; localStorage in try/catch; eligibility checks + notices;
  loading screen with real progress + switch escape; exit control; static DOM
  outline of all content; skip link; `ModelOrFallback` component + config map
  (with placeholder models); normal-mode `/` bundle check (no immersive chunks).
- **B — Scene foundation** (done, commit `26b36d3`): R3F Canvas, quality tiers,
  procedural lighting + theme colors, scroll-driven camera path on a tall
  native container, keyboard stepping, HUD (station name, progress bar,
  mini-map), Home station with procedural arch, mesh sea and gopher stand-in;
  pause/dispose/context loss.
- **C — About, Experience, Education** (done): workbench + framed GIF panel;
  rack corridor with approach lighting and click-expand panels; desk/books
  station with in-progress pulse and case-study link.
- **D — Projects** (done): 7 procedural dioramas, hover/tap, click-to-focus
  camera, project panels from `projects.ts`, Show All toggle, POSIFY
  case-study link.
- **E — Skills, Resume, Contact**: constellation from `skills.ts` with
  derived-only cross-links; lectern + `PDFViewer` + download; contact pedestal,
  links, demo GIF in panel.
- **F — Interaction polish**: global tap ripple, hover wobble/highlight,
  particle bursts, cursor parallax, gopher procedural behaviors, 3 easter eggs,
  panel slide transitions.
- **G — Performance, a11y, mobile, assets**: lowest-tier verification, 375/768/
  1440 screenshots both themes, reduced motion, no-WebGL, keyboard-only pass,
  screen-reader outline check, content-string reachability check, integrate any
  user GLBs (`gltf-transform inspect`/`optimize`, report before/after sizes and
  triangles, pivot/scale/animation fixes, update manifest + credits), Credits
  panel, final bundle/model size report.

Gate after every slice: `npm run lint`, `npm run typecheck`, `npm run build`;
visual check at 375/768/1440 (and lowest tier) when a browser is available;
every content string from the data files and baseline reachable in the
immersive DOM; normal-mode `/` bundle unchanged/small; report bundle and model
sizes; update `PROGRESS.md` and `DECISIONS.md`; small focused commits; ≤ 5-line
summary; wait for "continue".
