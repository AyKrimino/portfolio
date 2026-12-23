# Progress

**Read this file first.** It is the resume point for a fresh agent.

## Done — immersive mode on/off flag `NEXT_PUBLIC_HIDE_3D` (branch `feat/i18n`)

- Flag: `NEXT_PUBLIC_HIDE_3D`; `true` hides the immersive mode, `false` or
  missing shows it. Committed in `.env.production` (currently `true`),
  documented in `.env.example`; `.gitignore` tracks `.env.example` and
  `.env.production` while ignoring other `.env*` files. A git-ignored
  `.env.local` overrides the value for local dev/build.
- Helper: `src/lib/features.ts` exports `IMMERSIVE_ENABLED` and is the only
  file that reads the variable. Static export: the value is inlined at build
  time; flip it by editing `.env.production`, committing and pushing to `main`
  so the workflow redeploys (D57).
- Hidden behavior: `StickyNav` drops the `Normal | 3D` toggle (desktop cluster,
  mobile bar, mobile sheet), `HeroSection` drops `Explore in 3D`,
  `(home)/page.tsx` does not mount `ModeReturnCard`, and
  `immersive-storage.ts` ignores the saved `portfolio:mode` preference.
  `/immersive` renders `ImmersiveDisabled` (meta refresh to the basePath `/`,
  `Home` fallback link, `robots: noindex`, no immersive metadata).
  `next.config.ts` uses `NormalModuleReplacementPlugin` when the flag is true
  to swap `ImmersiveEntry` for `ImmersiveEntryDisabled`, so the shell, three,
  R3F and postprocessing chunks are not emitted. The normal hero 3D scene on
  `/` stays unchanged.
- Checks: `npm run lint` (0 errors, 1 existing `<img>` warning), `npm run
  typecheck`, `npm run build` pass with `NEXT_PUBLIC_HIDE_3D=true` and with
  `false`.
- True build (`out/`): `/immersive.html` is a 103 B redirect page (meta refresh
  to `/portfolio/`), no exported HTML contains `/immersive`, no emitted chunk
  contains immersive code (`ImmersiveShell`, `EffectComposer`,
  `ModelOrFallback`), loadable manifest has no immersive entries. `/` is
  34.2 kB / 184 kB; `/immersive` 123 B / 103 kB. In the browser (exported site,
  served under `/portfolio/`), `/portfolio/immersive` redirects to `/portfolio/`
  and the visit requests only shared/layout, hero-scene and PDF viewer chunks.
- False build: `/` 35.9 kB / 186 kB with `Normal | 3D`, `Explore in 3D` and
  `href="/portfolio/immersive"`; `/immersive` 994 B / 108 kB with its title,
  canonical and loading markup; shell and Effects chunks are emitted. In the
  browser (dev server, flag unset = shown) the toggle and `Explore in 3D` are
  present and `/immersive` loads the 3D canvas. Visible text of `/` differs
  between the two builds only by `Normal 3D` and `Explore in 3D`.
- `.env.production` is left at `NEXT_PUBLIC_HIDE_3D=true`.

## Current status

- Phase 0 (recon + baseline): **done**.
- Phase 1 (docs + plan): **done**, concept Option A, deps and GIFs **approved**.
- Tooling: npm switch, CI workflow switch, lint fix, approved deps — **done**.
- **Phase 2, slice 1** (tokens, type scale, theming, layout shell, nav): **done**
  (`870fc1d`).
- **Phase 2, slice 2** (hero restyle + 3D topology scene): **done** (`72ee4cd`)
  and **accepted by the user**, including the 251.6 kB gzip lazy 3D chunk (D18).
- **Normal mode = paused after slice 2.** Section interiors 3–8 keep their old
  internal markup with the new tokens. Do not restyle them further; only
  minimal real-bug fixes (contrast, broken layout), each logged in
  `DECISIONS.md`.
- **Immersive mode = complete (slices A–G done).** Branch
  `feat/immersive-mode` from `redesign/3d-ui` @ `3a7359b`. User approved the
  plan and Variant A "Signal Archipelago" on 2026-12-19. Read
  `IMMERSIVE_PLAN.md`, `MODEL_MANIFEST.md`, `CREDITS.md`. Push every commit on
  this branch (D24). Never touch `main`.

## Done — immersive slice E (Skills, Resume, Contact)

Files (new): `src/components/immersive/scene/{SkillsStation,ResumeStation,
ContactStation}.tsx`, `panels/{SkillsPanel,ResumePanel,ContactPanel}.tsx`.
Modified: `scene/ImmersiveScene.tsx` (mounts stations 6–8; removes the last
station beacons), `ImmersiveShell.tsx` (`PanelKind` gains `skills`/`resume`/
`contact`; `PANEL_BY_STATION[5..7]` set; station action buttons for stations
5, 6 and 7).

- **3D sets** (procedural, palette-driven, no new lights): Skills station
  (center `[8, 1.2, -84]`) with 4 category hubs on pedestals, skill nodes as
  one instanced sphere mesh (size/colour by level), connecting lines on
  medium/high, slow orbit; Resume station (center `[-6, 0.3, -100]`) lectern
  with a glowing document frame plus 6 floating page sheets; Contact station
  (center `[0, 0, -118]`) post-box pedestal with three pulsing signal beacons
  (email, GitHub, LinkedIn) and a demo screen. Beacons for stations 6–8
  removed (all 8 stations now built).
- **DOM panels**: `SkillsPanel` (logos as DOM `<img>`, level text and the
  three-tick indicator with aria-labels, derived "Used in:" cross-links only
  where a skill name literally matches a project `techStack`), `ResumePanel`
  (reuses `PDFViewer` plus `Download PDF`), `ContactPanel` (reuses
  `CONTACT_INTRO`/`LINK_ITEMS` and the existing `demo.gif`).
- **Shell**: panels auto-open on arrival from 640 px up; phones open the sheet
  via `Skills` / `Resume` / `Email` / `GitHub` / `LinkedIn` action buttons;
  `PANEL_ACTION_ID` extended (contact defaults to `immersive-action-email`).
- **Chrome addendum (D29)**: `Skills` and `Resume` action-button labels are
  new and logged; `Email`/`GitHub`/`LinkedIn` were already in D21.

Checks (slice E):

| Check | Result |
| --- | --- |
| `npm run lint` | pass — 0 errors, 9 existing `<img>` warnings (no growth) |
| `npm run typecheck` | pass |
| `npm run build` | pass — 6 static pages, export 2/2 |
| `/` bundle | 13.3 kB / 144 kB (unchanged) |
| `/immersive` route | 964 B / 108 kB (unchanged) |
| Immersive DOM | all outline strings present (7 projects, 2 roles, 2 education,
  34 skill rows, resume link, 3 contact links); Skills/Resume/Contact panels
  open on station arrival and render real data (cross-links, PDF viewer, demo
  GIF); no console errors (only WebGL perf warnings) |

Bundle — slice E build (zlib gzip level 9 / brotli):

| Route | Slice D | Slice E | Delta |
| --- | --- | --- | --- |
| `/` | 13.2 kB / 143 kB | 13.3 kB / 144 kB | +0.1 kB / +1 kB |
| `/immersive` | 964 B / 108 kB | 964 B / 108 kB | 0 |
| `/projects/[slug]` | 8.75 kB / 139 kB | 8.74 kB / 139 kB | -0.01 kB |
| shared by all | 103 kB | 103 kB | 0 |

Model payload: 0 B (no GLB files).

Browser checks (dev server, headless Chromium):

- 1440 dark: Skills station panel opens with logos, level dots and "Used in:"
  cross-links; Resume panel renders the PDF viewer and `Download PDF`;
  Contact panel renders the three links and the demo GIF; no horizontal
  overflow, no page errors.
- Screenshot: `docs/ai/screenshots/slice-E/immersive-1440-dark-contact.png`.

## Done — immersive slice F (Interaction polish)

Files (new): `src/components/immersive/scene/InteractionLayer.tsx`.
Modified: `scene/ImmersiveScene.tsx` (mounts `InteractionLayer`, cursor
parallax in `CameraRig`), `scene/HomeStation.tsx` (gopher head-turn, squash
on click, spin + footprints easter egg, run-across-path easter egg),
`scene/ExperienceStation.tsx` (rack-click easter egg lights the trace rail for
10 s), `panels/StationPanel.tsx` + `src/app/globals.css` (panel slide-in
transitions).

- **Global tap ripple + particle burst**: new `InteractionLayer` inside the
  canvas raycasts each pointer down to the floor plane and drives a pooled
  amber ring (600 ms) plus a 14-point amber burst (700 ms). No new lights.
- **Cursor parallax**: `CameraRig` now applies a damped subtle camera offset
  on fine pointers (off under reduced motion).
- **Panel slide transitions**: `StationPanel` animates in (slide from right on
  desktop, from bottom on mobile) via new `immersive-panel-in` /
  `immersive-sheet-in` keyframes.
- **Gopher behaviors**: head turns toward the cursor (fine pointer), squash on
  click; idle bob and glyph pulse unchanged.
- **Easter eggs**: (1) 5 gopher clicks spin it and leave footprints on the
  island for the session; (2) clicking both server racks lights the trace rail
  fully for 10 s; (3) typing `go` with no panel open makes the gopher run
  across the path once. Visual only, no new copy, no audio.
- **Hover**: Projects dioramas already highlight + glow on hover; gopher and
  Experience racks now show a pointer cursor on hover.

Checks (slice F):

| Check | Result |
| --- | --- |
| `npm run lint` | pass — 0 errors, 9 existing `<img>` warnings (no growth) |
| `npm run typecheck` | pass |
| `npm run build` | pass — 6 static pages, export 2/2 |
| `/` bundle | 13.3 kB / 144 kB (unchanged) |
| `/immersive` route | 963 B / 108 kB (unchanged) |
| Dev server | 200 on `/immersive` (curl, preview host) |

Model payload: 0 B (no GLB files).

Browser checks: the preview browser tool was unavailable this slice, so the
in-browser visual verification (375/768/1440, lowest tier, reduced motion,
no-WebGL) is pending. Code-level checks (lint/typecheck/build) pass.

## Done — immersive slice G (Perf, a11y, mobile, assets)

- **Checks**: `npm run lint` pass (0 errors, 9 existing `<img>` warnings),
  `npm run typecheck` pass, `npm run build` pass — 6 static pages, export 2/2.
- **Bundles**: `/` 13.3 kB / 144 kB (unchanged); `/immersive` 963 B / 108 kB;
  `/projects/[slug]` 8.74 kB / 139 kB; shared 103 kB. Immersive shell total
  ~407 kB gzip (scene chunk 346: 91.3 kB raw / 23.5 kB gz; drei 185: 74.0 /
  21.9; three core 101.9; R3F 51.8; WebGL 87.6; post 108.4). No drei /
  postprocessing / immersive scene chunk in `/` output (only the shared
  ModeToggle chunk, approved).
- **Model payload**: 0 B (no GLB files; all four manifest ids remain
  `available: false` procedural stand-ins). No user GLBs were provided, so no
  integration was needed; manifest and credits unchanged.
- **Content reachability**: verified on the live immersive route — `POSIFY`,
  `Asteroidea`, `Download PDF`, outline container and skip link present;
  outline holds all station content.
- **A11y / motion**: skip link first focusable; canvas wrapper `aria-hidden`;
  reduced-motion and no-WebGL paths remain as in slices B–F (instant station
  jumps, demand rendering, static placeholder); Credits dialog opens/closes
  with focus restore and Esc.
- **Screenshots**: `docs/ai/screenshots/slice-G/` —
  `immersive-1440-dark.png`, `immersive-1440-light.png`,
  `immersive-credits.png` (and `immersive-credits2.png`).
- **Credits panel**: unchanged, heading-only while the register is empty
  (per D21, no new credit text).

## Next step

Immersive mode complete (slices A–G done). Await user direction; normal-mode
slices 3–6 remain paused unless requested.


Branch rule (D24): push every commit on the active working branch
(`git push origin feat/immersive-mode` or `git push origin redesign/3d-ui`).
Never push `main`.

Note: `npm run build` overwrites `.next`, which breaks a running `next dev`.
Restart the dev server (kill its PIDs, `rm -rf .next`, start again) after builds.

## Done — immersive slice D (Projects)

Files (new): `src/components/immersive/scene/ProjectsStation.tsx`,
`scene/projects-layout.ts` (slots, floor height, `dioramaFocus`),
`panels/ProjectPanel.tsx`. Modified: `scene/ImmersiveScene.tsx` (mounts
ProjectsStation, camera focus blend, pointer events on the canvas wrapper,
beacons only for stations 6–8), `scene/path.ts` (Projects camera point 5
`[-6.6, 4.2, -55.6]`, target `[-6.4, 1.8, -66]` so the island sits left of the
desktop panel), `ImmersiveShell.tsx` (`projects` panel kind, `showAllProjects`
and `focusedProject` state, diorama actions, focus/close wiring).

- **3D set** (procedural, palette-driven): long island (radius 5.8) at
  `[-8, 0, -66]` with 7 dioramas on pads, in `projects.ts` order. Featured
  front arc (z = 1.0; x = -3.9, -1.3, 1.3, 3.9): POSIFY (barrier post + arm,
  ticket kiosk with glowing screen and ticket), SysAct (retro terminal with
  screen and scrolling cursor), AyatAlHaqq (open book on a stand, turning
  page), Classroom LMS (blackboard, desk, sliding chalk). Back row (z = -2.6;
  x = -3.0, 0, 3.0, rendered only with Show all projects): ResumeGen (document
  press with a moving head), ClassicPhp Store (shop shelf + cart with a
  spinning wheel), Donation System (coin box with a glinting, dropping coin).
  All static bodies share one `InstancedParts` mesh; each diorama has one
  moving part group. Idle motion runs always, wake factor = max(station
  approach, hover, focus) speeds it up; reduced motion keeps one static pose.
  `ModelOrFallback` used for `parking-barrier`, `ticket-kiosk` and
  `retro-terminal` (stand-ins, `available: false`, no GLB request). No new
  lights. Amber pad glow strip under each diorama brightens on approach,
  hover and focus.
- **Interaction**: the canvas wrapper is now `fixed inset-0 z-0` (not
  `pointer-events-none`), canvas and wrapper use `touch-action: pan-y` so
  wheel and touch scrolling stay native (verified: wheel over the canvas moves
  from station 5 to station 6). Invisible instanced hit boxes over the visible
  dioramas give hover (pointer cursor + brighter pad strip) and click/tap
  (`onClick` → diorama index). Click focuses the camera on the diorama
  (`dioramaFocus` shot, damped blend 5/s, instant under reduced motion),
  opens the Projects panel (or highlights the card if it is already open),
  and focuses the card list on that project. `Close`, Esc or a station change
  clears the focus and the camera returns to the path. Focus returns to the
  project's action button (`immersive-action-project-<slug>`).
- **DOM panel** (`ProjectPanel`): reuses `StationPanel` (`Projects`, `Close`);
  displays the 4 featured projects by default, all 7 after `Show all
  projects` (`Show less` hides the 3 extra dioramas and their cards again,
  and clears a focus on a hidden diorama). Each card: shortTitle, full title,
  Featured / Deep Dive / Closed Source badges under the same conditions as
  normal mode (`isFeatured`, `CASE_STUDIES[slug]`, `isClosedSource`), date,
  description, tech chips, `Source` / `Live Demo` links and `View Case Study`
  for POSIFY (`/projects/posify`); the focused card gets a signal border.
- **Behaviour** (`ImmersiveShell`): `PANEL_BY_STATION[4] = "projects"` — the
  panel auto-opens on arrival from 640 px up, and on phones the station action
  buttons open the bottom sheet. Actions on Projects: `POSIFY diorama`,
  `SysAct diorama`, `AyatAlHaqq diorama`, `Classroom LMS diorama` (plus
  `ResumeGen diorama`, `ClassicPhp Store diorama`, `Donation System diorama`
  with Show all), labels derived from `shortTitle` + ` diorama` (D21 names).
- **Chrome**: no new strings beyond D21 (`Show all projects` / `Show less`,
  diorama labels were already listed). Normal mode's toggle reads `Show All
  Projects` / `Show Less` (title case, existing copy) — flagged (20).

Checks (slice D):

| Check | Result |
| --- | --- |
| `npm run lint` | pass — 0 errors, 9 existing `<img>` warnings (no growth) |
| `npm run typecheck` | pass |
| `npm run build` | pass — 6 static pages, export 2/2 |
| `/` bundle | 13.2 kB / 143 kB (unchanged) |
| `/` requests / DOM | 7 JS requests, none immersive (`Immersive`, post chunks absent); no panel, outline, scene wrapper, diorama actions or `Show all projects` in `/` DOM; text 10079 chars |
| `/immersive` route | 964 B / 108 kB (+1 B) |
| `/projects/[slug]` / shared | 8.75 kB / 139 kB · 103 kB (unchanged) |
| Immersive DOM | project strings (all titles, shortTitles, descriptions, dates, chips, links, badges, `View Case Study`, `Show less`) present in the DOM; 4 cards default → 7 after Show all; links match `projects.ts`; outline counts unchanged (7 projects, 2 roles, 2 education, 34 skill rows, 3 contact links) |

Bundle — slice D build (zlib gzip level 9 / brotli):

| Route | Slice C | Slice D | Delta |
| --- | --- | --- | --- |
| `/` | 13.2 kB / 143 kB | 13.2 kB / 143 kB | 0 |
| `/immersive` | 963 B / 108 kB | 964 B / 108 kB | +1 B |
| `/projects/[slug]` | 8.75 kB / 139 kB | 8.75 kB / 139 kB | 0 |
| shared by all | 103 kB | 103 kB | 0 |

Immersive dynamic shell chunks (loaded on `/immersive`, never on `/`):

| Chunk | raw | gzip | brotli |
| --- | --- | --- | --- |
| `881` scene + stations + panels (incl. Projects) | 74.5 kB | 20.0 kB | 17.0 kB |
| `185` drei `useGLTF` / GLTFLoader | 74.0 kB | 22.1 kB | 19.2 kB |
| `589` shared helper | 33.5 kB | 11.1 kB | 9.6 kB |
| `851` immersive helper | 15.1 kB | 5.8 kB | 5.2 kB |
| `152` immersive helper | 13.7 kB | 5.4 kB | 4.5 kB |
| `bd904a5c` three core | 393.3 kB | 102.6 kB | 82.6 kB |
| `e49654ac` `@react-three/fiber` | 165.8 kB | 51.9 kB | 45.5 kB |
| `b536a0f1` three WebGL | 368.5 kB | 88.1 kB | 73.5 kB |
| **Total immersive shell** | **1138.4 kB** | **307.1 kB** | **257.2 kB** |

(Chunk hashes changed this build; the scene/panel chunk grew 59.7 → 74.5 kB raw,
16.5 → 20.0 kB gzip.) High-tier-only post chunks unchanged: **108.4 kB gzip /
102.8 kB brotli** (flag 18). Shell total +3.9 kB gzip / +3.2 kB brotli vs slice
C. Model payload: 0 B (no GLB files).

Draw calls (estimated, slice D adds): island 3 + shared static instanced 1 +
pad glow 1 + hit boxes 1 + moving parts 12 (all 7 dioramas) or 7 (featured
only). Estimated totals: **~68 high / ~66 medium / ~57 low** with Show all
(~63 / ~61 / ~52 featured only); over the guides, trim in slice G (flag 19).

Browser checks (dev server, headless Chromium):

- 1440×900 dark + light: Projects station shows the 4 featured dioramas left
  of the panel (all fully visible, island framed left); panel `Projects`
  auto-opens with 4 cards, `Show all projects` → 7 cards and 3 back-row
  dioramas appear, `Show less` hides them again; no overflow, no console or
  page errors.
- Canvas interaction (1440 dark): hover over the SysAct diorama sets the
  canvas cursor to `pointer` and brightens its pad strip; click opens the
  panel, highlights the `sysact` card (signal border), focuses `Close`;
  camera blends to the SysAct focus shot (terminal left of the panel); Esc
  closes, camera returns to the path, focus returns to
  `immersive-action-project-sysact`. Wheel over the canvas scrolls natively
  (station 5 → 6).
- 768×1024 light + dark (medium tier): panel right side x 393–729, y 96–848
  (above the HUD); 4 cards; no overflow, no errors.
- 375×812 light + dark (low tier): scene first with 4 diorama action buttons
  above the HUD (y 540–688, HUD top 696, header bottom 114, no overlap);
  `POSIFY diorama` / `SysAct diorama` opens the bottom sheet (y 217–688) with
  focus on `Close` and the matching card highlighted; `Show all projects` in
  the sheet gives 7 cards; with 7 actions (Show all, sheet closed) buttons
  wrap y 384–688, no overlap with header/HUD; Esc closes and returns focus to
  the action; no overflow, no errors.
- Forced low tier (memory/cores 2 → notice → `Continue anyway`) at 1440:
  canvas 1425×900 DPR 1, no postprocessing chunk requested, panel + cards
  work, 4 dioramas with glow strips; no errors.
- Reduced motion: notice → `Continue anyway` → demand rendering; two
  screenshots 900 ms apart at Projects (path view) byte-identical; focusing a
  diorama renders the focused static frame and returning renders the path
  frame; focus returns to the action button; no errors.
- Screenshots (13) in `docs/ai/screenshots/slice-D/`:
  `immersive-1440-light-projects`, `-light-projects-all`,
  `-1440-dark-low-tier-projects`, `-1440-dark-low-tier-projects-closed`,
  `-1440-dark-reduced-motion-projects`,
  `-768-light-projects`, `-768-dark-projects`,
  `-375-light-projects-scene`, `-375-light-projects`,
  `-375-dark-projects-scene`, `-375-dark-projects`,
  `-375-dark-projects-all`, `-375-dark-projects-all-scene` (all `.png`).

Notes: stations 6–8 (Skills, Resume, Contact) show only a beacon ring until
slice E. Canvas hover/click on the About workbench, Experience racks and
Education desk is still not wired (slice F).

## Done — immersive slice C (About, Experience, Education)

Files (new): `src/components/immersive/scene/{AboutStation,ExperienceStation,
EducationStation}.tsx`, `instancing.tsx` (shared `InstancedParts`,
`StationIsland`, `ISLAND_TOP`), `approach.ts` (smooth approach factor per
station); `src/components/immersive/panels/{StationPanel,AboutPanel,
ExperiencePanel,EducationPanel}.tsx`; `src/components/immersive/
StationActions.tsx`. Modified: `HomeStation.tsx` (uses shared `InstancedParts`,
exports `GopherStandin`), `ImmersiveScene.tsx` (mounts stations 2–4; beacons
now only for stations 5–8), `ImmersiveShell.tsx` (panel state, Esc, focus
restore, station action buttons).

- **3D sets** (all procedural, instanced where possible, palette-driven):
  - **About** (`AboutStation`): island, workbench desk, backboard with 8 notes,
    monitor frame + emissive screen (flicker), keyboard (instanced keys, 3×6;
    2×5 on low), coffee mug + rising steam (5 instanced puffs on medium/high,
    off low/reduced), bench lamp with glow disc + desk light pool that switch
    on as the camera approaches (`stationApproach`), small gopher copy through
    `ModelOrFallback id="gopher"` (stand-in, no GLB request).
  - **Experience** (`ExperienceStation`): island (radius 5), two server racks
    (instanced bodies), instanced LED rows per rack (7 rows × 3 cols high/
    medium, 4 × 3 low) that light up amber as the camera approaches with a
    slight stagger between rack 1 and rack 2 (off colour = surfaceAlt mixed
    toward ink; subtle blink, off reduced), amber trace rail linking the racks
    (emissive ramps with approach) and a sliding pulse (medium/high only).
  - **Education** (`EducationStation`): island, desk, blackboard with frame,
    lamp with glow disc + desk pool, two instanced book stacks (master's 3
    books, bachelor's 4), pulsing signal ring around the in-progress master's
    stack (static ring under reduced motion), 8 drifting dust motes (medium/
    high, off low/reduced).
  - No new lights (still hemisphere + directional + ambient on high).
- **DOM panels** (`panels/`): `StationPanel` is a non-modal `role="dialog"`
  with heading and `Close` button (44 px); right-side panel with fixed top and
  bottom bounds on `sm+` (`sm:top-24 sm:bottom-44 lg:bottom-28`, 21–23 rem
  wide), bottom sheet on phones capped at `min(58svh, 100svh - 13rem)` and
  placed above the bottom HUD. Body scrolls inside (`overscroll-contain`).
  - `AboutPanel`: 4 paragraphs from `ABOUT_PARAGRAPHS`, framed
    `theprimeagen.gif` as a DOM `<img loading="lazy">` with `withBasePath`,
    alt `The Primeagen`, caption.
  - `ExperiencePanel`: both roles from `EXPERIENCE`; each role is a rack panel
    button (`aria-expanded`, `aria-controls`) that expands its highlights and
    tech chips (one open at a time; current role open by default). Content is
    kept in the DOM (`hidden` when collapsed).
  - `EducationPanel`: both entries from `EDUCATION` with status badge
    (`In Progress` + `animate-pulse-signal` dot on the master's),
    period/institution/location/description/skill chips and the
    `View POSIFY Case Study` link (`/projects/posify`) on the bachelor's.
- **Panel behaviour** (`ImmersiveShell`): panels open automatically when their
  station becomes active from 640 px up (scroll, mini-map, keyboard or deep
  link) and close when another station becomes active. On phones (< 640 px)
  the scene stays visible first; the station's action buttons open the sheet
  on demand. `Close` or Esc closes the panel; focus moves to `Close` when a
  panel is opened from a button, and returns to that station action button on
  close (also when Esc closes a panel whose focused element was inside it).
  Station actions (`StationActions`, same position as the panel): `About
  workbench`, `Server rack 1` / `Server rack 2` (opens Experience with that
  role expanded), `Education desk`; shown only for the active station while
  its panel is closed. The sr-only outline still holds the canonical copy.
- **Chrome addendum (D27)**: panel action buttons `About workbench` and
  `Education desk` (`Server rack 1`/`Server rack 2` were already listed in
  D21); `Close` was already listed.

Checks (slice C):

| Check | Result |
| --- | --- |
| `npm run lint` | pass — 0 errors, 9 existing `<img>` warnings (no growth) |
| `npm run typecheck` | pass |
| `npm run build` | pass — 6 static pages, export 2/2 |
| `/` bundle | 13.2 kB / 143 kB (unchanged from slice B) |
| `/immersive` route | 963 B / 108 kB (unchanged) |
| `/` requests | 8 JS requests, none of the immersive chunks (`474`, `851`, `139`, `a3cd4a83`, `f6211eb1`); no panel, outline or scene wrapper in `/` DOM; text 10079 chars |
| Immersive DOM | 95 checked strings from `AboutSection`/`experience.ts`/`education.ts` all present in the DOM (outline + panels); outline counts unchanged (7 projects, 2 roles, 2 education, 34 skill rows, 3 contact links); canonical + title unchanged |

Bundle — slice C build (zlib gzip level 9 / brotli):

| Route | Slice B | Slice C | Delta |
| --- | --- | --- | --- |
| `/` | 13.2 kB / 143 kB | 13.2 kB / 143 kB | 0 |
| `/immersive` | 963 B / 108 kB | 963 B / 108 kB | 0 |
| `/projects/[slug]` | 8.75 kB / 139 kB | 8.75 kB / 139 kB | 0 |
| shared by all | 103 kB | 103 kB | 0 |

Immersive dynamic shell chunks (loaded on `/immersive`, never on `/`):

| Chunk | gzip | brotli |
| --- | --- | --- |
| `474` scene + stations + panels (59.7 kB raw) | 16.5 kB | 14.1 kB |
| `851` immersive helper (15.1 kB raw) | 5.8 kB | 5.2 kB |
| `152` immersive helper (13.7 kB raw) | 5.4 kB | 4.5 kB |
| `639` shared helper chunk (33.1 kB raw) | 10.9 kB | 9.5 kB |
| `139` drei `useGLTF` / GLTFLoader (73.4 kB raw) | 21.9 kB | 19.1 kB |
| `bd904a5c` three core (393.3 kB raw) | 102.6 kB | 82.6 kB |
| `e49654ac` `@react-three/fiber` (165.8 kB raw) | 51.9 kB | 45.5 kB |
| `b536a0f1` three WebGL (368.5 kB raw) | 88.1 kB | 73.5 kB |
| **Total immersive shell** | **303.2 kB** | **254.0 kB** |

High-tier-only post chunks (manifest under `Effects`, not requested on low/
medium): `f6211eb1` postprocessing library (131.9 kB raw) 87.0 kB gz / 84.1 kB
br, `a3cd4a83` 17.6 / 15.3, `347` 3.6 / 3.1, `380` 0.3 / 0.2 → **108.4 kB gzip
/ 102.8 kB brotli**. Note: slice B reported 21.0 kB gzip because it did not
count the postprocessing library chunk `f6211eb1`; the current full total is
108.4 kB, over the ~60 kB postprocessing guide (flag 18).

- Budget: shell total 303.2 kB gzip (+11.1 kB vs slice B: scene chunk 12.0 →
  16.5 kB, plus the three/R3F chunks measure slightly higher). Under the
  ~450 kB 3D-scene guide; over the ~250 kB shell+HUD guide (flag 14).
- Model payload: 0 B (no GLB files).
- Draw calls (estimated from the geometry): ~50 high, ~49 medium, ~41 low
  (Home 18/17/16; About 14/14/11; Experience 7/7/5; Education 9/9/7; mesh sea
  1; beacons 1). Under the high/medium guides (80/40 → medium is over 40) and
  over the 25 low guide; trim in slice G (flag 19).

Browser checks (dev server, headless Chromium):

- 1440×900 dark + light: About station renders workbench, notes, glowing
  monitor, keys, mug, lamp pool and small gopher; Experience renders both
  racks with lit LED rows, trace rail and pulse; Education renders desk,
  blackboard, books, in-progress ring and dust. Panels open on arrival with
  the real content; no horizontal overflow; no console or page errors.
- About panel: 4 headings (`Who I Am`, `Experience`, `Philosophy`, `Always
  Growing`), caption, GIF `src=/theprimeagen.gif` (in dev; basePath in prod),
  `alt="The Primeagen"`, `loading="lazy"`, loads (natural 330×238). `Close`
  hides the panel and shows `About workbench`; clicking it opens the panel
  with focus on `Close`; Esc closes and returns focus to `About workbench`.
- Experience panel: role 1 expanded by default (`Current`, company link
  `https://asteroidea.co/`, location, 5 highlights, tech chips); `Server rack
  1`/`Server rack 2` actions reopen the panel with the matching role expanded
  (role 2 shows the 7 highlights incl. EPSON receipt printers).
- Education panel: both entries, `In Progress` badge on the master's, all
  skills, `View POSIFY Case Study` → `/projects/posify`.
- 375×812 (low tier): scene first with station actions above the HUD (no
  overlap); tapping `About workbench` opens the bottom sheet (y 217–688,
  header ends 114, HUD starts 696, no overflow), focus on `Close`; Esc closes
  and returns focus to the action; Experience sheet opens role 2 from `Server
  rack 2`. First mobile layout attempt had the sheet under the two-row header
  (Close blocked); fixed by capping the sheet height and anchoring it above
  the HUD.
- 768×1024 light (medium tier): panels auto-open at right (x 393–729, y
  96–848, exactly above the HUD), no overflow, no errors.
- Forced low tier (memory/cores 2 → notice → `Continue anyway`) at 1440:
  canvas 1425×900 at DPR 1, low-density props (no steam, no dust, no pulse,
  2×5 keys, 4 LED rows), no bloom chunk requested, panels and stations work.
- Reduced motion: notice → `Continue anyway` → demand rendering; two
  screenshots 900 ms apart at About are byte-identical; panel opens and Esc
  works; no errors.
- Screenshots (20) in `docs/ai/screenshots/slice-C/`:
  `immersive-1440-dark-{about,experience,experience-rack2,education}`,
  `immersive-1440-light-{about,experience,education}`,
  `immersive-1440-dark-reduced-motion-about`,
  `immersive-1440-dark-low-tier-{about,experience,education}`,
  `immersive-768-light-{about,experience,education}`,
  `immersive-375-light-{about-scene,about,experience-scene,experience}`,
  `immersive-375-dark-{education-scene,education}` (all `.png`).

Notes: stations 5–8 show only a beacon ring until slices D–E. Panels auto-open
only from 640 px up; on phones use the station action buttons. The action
buttons are placeholders for the canvas click/hover in slices D and F.

## Done — immersive slice B (scene foundation)

Commit `26b36d3`. Files (new): `src/components/immersive/scene/{ImmersiveScene,
HomeStation,MeshSea,Effects}.tsx`, `palette.ts`, `quality.ts`, `path.ts`.
Modified: `ImmersiveShell.tsx` (mounts the scene behind the HUD, `progressRef`,
context-loss state), `ImmersiveNotice.tsx` (context-loss variant with
`Reload scene`).

- **Canvas**: `ImmersiveScene` renders one R3F `Canvas` inside a fixed
  full-viewport `aria-hidden`, `pointer-events-none` wrapper (`-z-10`) behind
  the HUD and the DOM outline. Opaque sky background = `--background`; fog
  from 22 to 82 matches the sky so far objects fade into it. The slice A CSS
  glow backdrop stays only when WebGL is missing or after context loss.
- **Tiers** (`quality.ts`, chosen once on mount; a low-end notice forces low):
  high = dpr 2, antialias, 1024 directional shadow map (Home), ambient, sea
  pulses, detail ring, bloom, fov 50; medium = dpr 1.5, antialias, no shadow,
  no ambient, no bloom, fov 54; low = dpr 1, no antialias, no shadow, no
  ambient, no bloom, no sea pulses, fewer segments, fov 62. Detection: low
  when width < 768 or coarse pointer or memory/cores ≤ 4; high only when
  width ≥ 1200 and memory/cores > 8; else medium.
- **Lighting and palette** (`palette.ts`): hemisphere + one directional key
  light (+ ambient on high), at most 3 lights. Colors resolve from CSS
  variables (`--background`, `--card`/`--foreground`, `--secondary`/
  `--muted-foreground`, `--muted-foreground`, `--signal`, `--chart-4`,
  `--foreground`/`--card`, fixed near-black) through the same 1×1 canvas
  helper as the hero, and refresh when `next-themes` `resolvedTheme` changes.
  Light = warm paper sky with dark graphite objects; dark = graphite sky.
- **Camera** (`path.ts`): 8 station anchors + 2 guide points (Home→About,
  Resume→Contact) on one `CatmullRomCurve3`; camera position and look-at
  target are sampled for scroll progress p (station i sits exactly at i/7)
  into two reused vectors (no per-frame allocation). `CameraRig` damps
  progress (~6/s) in `useFrame` from `progressRef` on the existing tall scroll
  driver; reduced motion snaps to the station and redraws on demand. Portrait
  screens pull the camera back (up to 1.9×) so the island and mascot fit at
  375 px. Keyboard stepping and the HUD mini-map from slice A drive the same
  scroll track.
- **Home station** (`HomeStation.tsx`): floating island (cylinder + rim torus,
  inner ring on medium/high), signal arch (plinth, two pillars, lintel,
  emissive amber inner strips), floating amber octahedron glyph (procedural
  signal mark, no 3D text fonts), amber light pool, and the gopher stand-in
  through `ModelOrFallback id="gopher"` (no GLB yet → procedural stand-in:
  13 spheres, 3 capsules, 2 teeth in 3 instanced draw calls with per-instance
  palette colors). Idle bob/sway, glyph rotation and pulse; all off under
  reduced motion. `StationBeacons` adds one dim amber ring at each future
  station (7 instances, 1 draw call).
- **Mesh sea** (`MeshSea.tsx`): one shader plane (1 draw call) at y = -1.35
  with a hairline 4/16-unit grid, amber wave pulses spreading from Home
  (medium/high), near/far distance fade; low tier keeps only the grid.
- **Pause, dispose, post**: `frameloop` is `always` while visible, `never`
  when `document.hidden`, `demand` under reduced motion (redraw on progress or
  theme change). R3F disposes geometries/materials on unmount. `Effects`
  (`@react-three/postprocessing` `EffectComposer` + `Bloom`, threshold 1,
  intensity 0.55, mipmap blur) is a `next/dynamic` chunk loaded only on the
  high tier; medium/low never download postprocessing.
- **Context loss**: `webglcontextlost` → `preventDefault`, unmount the scene,
  keep the CSS backdrop and DOM content, show the notice `The 3D scene
  stopped responding. Reload the scene or use normal mode.` with `Reload
  scene` (`location.reload()`) and `Exit to normal mode`. Reload rebuilds the
  renderer.

Checks (slice B):

| Check | Result |
| --- | --- |
| `npm run lint` | pass — 0 errors, 9 existing `<img>` warnings (no growth) |
| `npm run typecheck` | pass |
| `npm run build` | pass — 6 static pages, export 2/2 |
| `/` bundle | 13.2 kB / 143 kB (slice A build: 13.3 / 143); no normal-mode source changed |
| `/immersive` route | 963 B / 108 kB |
| `/` chunks | no drei, GLTFLoader, postprocessing, `Effects`, scene or `/immersive` code or requests |
| `/` text | 10079 chars desktop (unchanged from slice A, baseline + approved chrome) |
| Immersive DOM | outline 7 projects, 2 roles, 2 education entries, 34 skill rows, resume link, 3 contact links; canonical `https://aykrimino.github.io/portfolio/`; title `Ayoub Krimi — Immersive 3D Mode` |

Bundle — slice B build:

| Route | Slice A | Slice B | Delta vs slice A |
| --- | --- | --- | --- |
| `/` | 13.3 kB / 143 kB | 13.2 kB / 143 kB | 0 kB / 0 |
| `/immersive` | 949 B / 108 kB | 963 B / 108 kB | +14 B / 0 |
| `/projects/[slug]` | 8.75 kB / 139 kB | 8.75 kB / 139 kB | 0 |
| `/_not-found` | 995 B / 104 kB | 995 B / 104 kB | 0 |
| shared by all | 103 kB | 103 kB | 0 |

Immersive dynamic shell chunks (loaded on `/immersive`, never on `/`):

| Chunk | gzip | brotli |
| --- | --- | --- |
| `94` scene, camera rig, Home station, mesh sea, path, palette (38.0 kB raw) | 12.0 kB | 10.4 kB |
| `851` immersive helper (14.7 kB raw) | 5.7 kB | 5.1 kB |
| `152` immersive helper (13.4 kB raw) | 5.3 kB | 4.4 kB |
| `639` shared helper chunk (32.3 kB raw) | 10.7 kB | 9.3 kB |
| `139` drei `useGLTF` / GLTFLoader for `ModelOrFallback` (71.7 kB raw) | 21.4 kB | 18.6 kB |
| `bd904a5c` three core (384 kB raw) | 100.2 kB | 80.7 kB |
| `e49654ac` `@react-three/fiber` (161.9 kB raw) | 50.7 kB | 44.5 kB |
| `b536a0f1` three WebGL (359.8 kB raw) | 86.1 kB | 71.8 kB |
| **Total immersive shell** | **292.1 kB** | **244.8 kB** |

High-tier-only post chunks (loaded only when high tier is active):
`a3cd4a83` postprocessing 17.2 kB gz / 15.0 kB br, `347` 3.6 / 3.1, `380`
0.2 / 0.2 → **21.0 kB gzip / 18.3 kB brotli** (guide ≤ ~60 kB).

- Budget note: the shell + scene dynamic total is 292.1 kB gzip (guide: shell
  + HUD ≤ ~250 kB, 3D scene chunks ≤ ~450 kB total). It is under the combined
  3D-scene guide but 42 kB over the shell-only guide; 21.4 kB of that is
  GLTFLoader, which loads with `ModelOrFallback` even though no GLB exists yet
  (flag 14).
- Hero lazy 3D set on `/` unchanged (same 4 files: three core, R3F, three
  WebGL, hero scene chunk ≈ 245 kB gzip); no three code is shared from
  `/immersive` into `/` and vice versa beyond the cached chunk files.
- Model payload: 0 B (no GLB files yet).

Browser checks (dev server, headless Chromium):

- 1440×900 dark + light: one canvas in the fixed `aria-hidden` wrapper behind
  the HUD; scene shows the Home island, signal arch with glowing strips,
  floating amber glyph, gopher stand-in, mesh sea grid and amber pulses,
  light pool; no horizontal overflow (scrollWidth 1425 < 1440); no console or
  page errors.
- High tier forced (memory/cores 16, DPR 2): canvas 2850×1800, `Effects` bloom
  chunk requested, shadow and bloom render, no errors.
- Low tier: 375×812 (width < 768) renders the low tier and the portrait
  camera pull-back fits island, arch and gopher; low-end signals (memory 2,
  cores 2) show the notice, `Continue anyway` forces the low tier (no shadow,
  no bloom, no sea pulses, no detail ring); no errors.
- 768×1024 light: medium tier renders, no horizontal overflow, HUD mini-map
  works.
- Scroll + keyboard: scrolling to 4/7 shows `Station 5 of 8` and `57%` with
  the camera on the Projects beacon; `Home` key returns to `Station 1 of 8`;
  `ArrowDown` steps to `Station 2 of 8`; mobile station menu jump to
  Experience shows `Station 3 of 8`; no errors.
- Theme: toggling `Toggle dark mode` switches palette live (dark → light) with
  no reload and no errors.
- Reduced motion: notice appears; `Continue anyway` mounts the scene with
  demand rendering; two screenshots 900 ms apart are byte-identical; ArrowDown
  still steps to station 2 (one static frame per station); no errors.
- Context loss (`WEBGL_lose_context.loseContext()`): canvas unmounts, notice
  text `The 3D scene stopped responding.` with `Reload scene` and `Exit to
  normal mode` shows, DOM content stays; `Reload scene` reloads and the canvas
  returns; no errors.
- `/`: no immersive wrapper, outline or chunk requests; text 10079 chars.
- Screenshots (10): `docs/ai/screenshots/slice-B/` —
  `immersive-1440-dark-home`, `immersive-1440-light-home`,
  `immersive-1440-dark-high-tier`, `immersive-1440-dark-low-tier`,
  `immersive-1440-dark-station5`, `immersive-1440-light-reduced-motion`,
  `immersive-1440-dark-context-lost`, `immersive-768-light-home`,
  `immersive-375-light-home`, `immersive-375-dark-home` (all `.png`).

Notes: stations 2–8 show only a dim beacon ring until slices C–E build their
sets. Headless Chromium reports DPR 1 and default memory/cores, so the medium
tier is the default headless result; high and low were forced with device
signal overrides. The gopher stands on the island front-right; its stand-in is
procedural until a GLB is placed in `public/models/`.

## Done — immersive slice A (mode switch and scaffold)

Files (new): `src/app/immersive/page.tsx`, `src/components/ModeToggle.tsx`,
`src/components/ModeReturnCard.tsx`, `src/lib/immersive-storage.ts`, and
`src/components/immersive/{ImmersiveEntry,ImmersiveShell,ImmersiveHud,
ImmersiveOutline,ImmersiveLoadingScreen,ImmersiveNotice,
ImmersiveCreditsDialog,ModelOrFallback}.tsx` + `useEligibility.ts`,
`stations.ts`, `credits.ts`, `model-config.ts`.

- **Route**: `/immersive` server page with its own metadata (title `Ayoub Krimi
  — Immersive 3D Mode`, description, OG, canonical
  `https://aykrimino.github.io/portfolio/`). `ImmersiveEntry` (client) loads
  `ImmersiveShell` with `next/dynamic(..., { ssr: false })`; the static loading
  view shows while the shell chunk downloads.
- **Mode switch**: `ModeToggle` (current mode is a span, other is a link).
  Normal nav: full `Normal | 3D` at `lg+`, compact single-link `3D` at `md–lg`,
  compact `3D` in the mobile bar and full toggle in the mobile Sheet. Nav links
  now `px-2 lg:px-3` (layout fix so the compact pill fits at 768 px). Hero CTA
  `Explore in 3D` third button. `ModeReturnCard` bottom-left, non-blocking,
  shown until `Not now` (dismiss stored) or again when last mode was `3d`;
  renders nothing before mount; no redirects. Storage in try/catch
  (`portfolio:mode`, `portfolio:3d-card-dismissed`).
- **Eligibility** (`useEligibility`, runs on mount): missing WebGL → hard
  fallback notice (no override, DOM-only content + exit); reduced motion,
  save-data, low-end → notice with `Continue anyway` + `Exit to normal mode`,
  never a gate; reduced motion keeps instant station jumps.
- **HUD**: top bar (ModeToggle, ThemeToggle 44 px, Credits, Exit to normal
  mode); bottom progress (`Station N of 8` + `role="progressbar"`) and
  clickable station mini-map (`aria-current="step"`, mobile `Open station
  menu`). Safe-area insets; 44 px targets.
- **Scroll/model**: tall native spacer (`1100svh` mobile, `1000svh` from md);
  scroll progress 0..1 maps 8 stations at `i/7`; mini-map click, keyboard
  (arrows, PageUp/PageDown, Home/End, Space/Shift+Space when focus is on body
  or the outline), Esc closes menu/dialog; deep links `/immersive#<section-id>`
  re-applied on load/hashchange; smooth scroll off under reduced motion.
- **Content**: `ImmersiveOutline` (`sr-only`, `#immersive-content`, always in
  DOM) holds all station content in order from `src/data/*` and the normal
  copy (7251 chars): Home, About (4 paragraphs + gif alt/caption), Experience
  (both roles), Education (both entries + case-study link), Projects (all 7),
  Skills (4 categories, all items + level labels), Resume (`Download PDF`),
  Contact (intro, 3 links, demo gif alt). Skip link `Skip to content` is the
  first control. `ABOUT_PARAGRAPHS`, `CONTACT_INTRO`, `LINK_ITEMS` exported
  from the normal components (copy unchanged).
- **Fallbacks/assets**: `ModelOrFallback` + `model-config.ts` (4 manifest ids,
  `available: false` → procedural stand-in, no request; error boundary keeps
  stand-in). No GLBs in `public/models/` yet (payload 0 B). Credits dialog
  (focus Close, Esc, focus restore, heading `Model credits`; register empty).
- **Loading**: static fallback (`Loading 3D experience…` + `Switch to normal
  mode`) while chunk loads; shell overlay with percentage from drei
  `useProgress` (assets) or boot phase (2 rAF) — with no assets yet it
  completes in 2 frames; real model progress comes with assets in later slices.

Checks (slice A):

| Check | Result |
| --- | --- |
| `npm run lint` | pass — 0 errors, 9 existing warnings (no growth) |
| `npm run typecheck` | pass |
| `npm run build` | pass — 6 static pages, export 2/2 |
| `/` text (desktop 1440) | 10079 chars = baseline + `Normal 3D` + `Explore in 3D` + `Continue in 3D mode Not now`; removing them gives baseline sha `30d15dd3…9dabd8` |
| `/` text (mobile 375) | 10009 chars = baseline + leading `3D` + `Explore in 3D` + `Continue in 3D mode Not now` (direct compare identical, 9964 chars) |
| Canonical `/immersive` | `https://aykrimino.github.io/portfolio/`; title `Ayoub Krimi — Immersive 3D Mode` |
| Immersive DOM | outline sections in order, 7/7 projects, about, experience, education, skills, resume link, contact present |

Bundle — slice A build:

| Route | Slice 2 | Slice A | Delta vs slice 2 |
| --- | --- | --- | --- |
| `/` | 11.5 kB / 141 kB | 13.3 kB / 143 kB | +1.8 kB / +2 kB |
| `/immersive` | — | 949 B / 108 kB | new route |
| `/projects/[slug]` | 8.7 kB / 138 kB | 8.75 kB / 139 kB | +0.05 kB / +1 kB |
| `/_not-found` | 995 B / 104 kB | 995 B / 104 kB | 0 |
| shared by all | 103 kB | 103 kB | 0 |

Immersive dynamic shell chunks (loaded on `/immersive`, not in its first load,
not on `/`):

| Chunk | gzip | brotli |
| --- | --- | --- |
| `546` shell/HUD/outline (25 kB raw) | 8.0 kB | 6.9 kB |
| `958` case-study data (15 kB raw) | 5.9 kB | 4.9 kB |
| `639` shared helper chunk (32 kB raw) | 10.7 kB | 9.3 kB |
| `bd904a5c` three core (384 kB raw; also in hero lazy set) | 100.7 kB | 80.7 kB |
| **Total immersive shell** | **125.3 kB** | **101.8 kB** |

- `<img>`-free first-load HTML for `/` lists only normal chunks; no drei,
  `postprocessing`, `ModelOrFallback` or `/immersive` code appears in `/`
  output (drei `useGLTF` is tree-shaken because `ModelOrFallback` is not
  imported yet; only tiny drei `useProgress` lands in the shell chunk).
- Hero lazy 3D set unchanged (same 4 files): 100.7 + 86.2 + 50.8 + 8.0 =
  **245.7 kB gzip / 204.2 kB brotli** (measurement after rebuild; slice 2
  reported 251.6 / 209.1; no new deps in these files).
- Model payload: 0 B (no GLB files yet).

Browser checks (dev server, 1440/768/375, light + dark):

- `/`: toggle `Normal | 3D` (compact `3D` at 768), `Explore in 3D` and card
  visible; nav fits at 768 (right edge 729 < 753, no horizontal overflow at any
  width); clicking `Explore in 3D` or `Continue in 3D mode` lands on
  `/immersive` with `portfolio:mode=3d`; `Not now` hides the card and persists
  after reload; card returns when mode is `3d` and dismissal is cleared; no
  console/page errors.
- `/immersive`: no errors, no horizontal overflow; HUD station/progress update
  on scroll and mini-map clicks (Projects → Station 5 of 8, 57%); keyboard
  ArrowDown/PageDown/End/Home step stations; Credits dialog opens/focuses
  Close/Esc closes and restores focus; deep link `#contact-section` opens
  Station 8 of 8 after load; mobile menu opens (Esc closes), selecting
  Education jumps to Station 4 of 8 and closes the menu; 44 px targets
  (ThemeToggle raised in HUD).
- Eligibility: save-data, low-end (cores/memory 2) and reduced motion each show
  the notice with `Continue anyway` + `Exit to normal mode`; `Continue anyway`
  hides it; reduced motion jumps instantly; no WebGL shows the notice with
  only `Exit to normal mode` and keeps DOM content. No page errors.
- Loading: delaying the shell chunk shows `Loading 3D experience…` +
  `Switch to normal mode`; shell appears after it resolves.
- Screenshots (11): `docs/ai/screenshots/slice-A/` — `home-{1440,768,375}-light`,
  `home-1440-dark`, `immersive-1440-{dark,light}`, `immersive-1440-dark-credits`,
  `immersive-768-light`, `immersive-375-{light-menu-open,light-skills,dark}`.

Notes: in `next dev` the Next dev-tools portal covers the bottom-left card
`Not now` button for automated clicks (dev-only; not in the export); the test
removed the portal element. Resume PDF page text and decorative skill logos are
not in the outline (link only; `PDFViewer` and logos arrive with station panels
in slice E). Credits panel is heading-only until an asset is registered.

## Immersive mode docs — done (approved)

- `docs/ai/IMMERSIVE_PLAN.md`: route/mode switching, eligibility, 2 look
  variants + recommendation (A "Signal Archipelago"), 8 stations with 3D sets,
  interactions and DOM panels, camera path and scroll model, interaction
  inventory, HUD/chrome label list, a11y plan, architecture, quality tiers,
  budgets, pinned deps, slice list A–G.
- `docs/ai/MODEL_MANIFEST.md`: gopher (top priority), parking-barrier,
  ticket-kiosk, retro-terminal — all with procedural stand-ins and budgets.
- `docs/ai/CREDITS.md`: register + license rules (empty for now, all
  procedural).
- `DECISIONS.md` D18–D23; `PLAN.md`, `AGENTS.md`, this file updated.

## Done — slice 2 (hero + 3D scene)

Files:

- `src/components/HeroSection.tsx`: restyled hero. Copy unchanged; static copy
  (no opacity gate on mount, LCP = `<h1>`); `text-display-xl`, no gradient text;
  status pill with `--signal` dot (`animate-pulse-signal` halo); buttons 44 px,
  `rounded-[4px]`, primary/secondary per design system; marquees restyled (same
  images and alt text, `loading="lazy"`), 45 s / 38 s, pause on hover; scroll cue
  with `animate-pulse-signal`.
- `src/app/globals.css`: added `animate-marquee` (45 s) and
  `animate-marquee-reverse` (38 s) in `@theme`.
- `src/components/three/topology-data.ts`: seeded (mulberry32) procedural topology —
  4 hubs, up to 64 nodes, up to 140 edges, pulse descriptors. Tiers:
  high 64/140/24 dpr 2 antialias on; medium 48/110/16 dpr 1.5; low 28/60/10
  dpr 1 antialias off. Tier chosen once on mount (low: width < 768, coarse pointer,
  `deviceMemory <= 4` or `hardwareConcurrency <= 4`; medium: width < 1200 or
  memory/cores <= 8; else high).
- `src/components/three/TopologyPlaceholder.tsx`: static SVG of the low-tier
  topology (same palette, `aria-hidden`), used before the scene loads, for
  reduced-motion/no-WebGL fallback and on context loss.
- `src/components/three/HeroTopology.tsx`: client shell; mounts the dynamic scene
  after `requestIdleCallback` (300 ms timeout, 150 ms setTimeout fallback);
  `next/dynamic(..., { ssr: false, loading: TopologyPlaceholder })`.
- `src/components/three/TopologyScene.tsx`: client scene (one R3F `Canvas`,
  `flat`, transparent, DPR capped per tier). Draw calls: 3 (`LineSegments` edges,
  `InstancedMesh` icosahedron nodes, `Points` pulses with custom additive
  `ShaderMaterial`). Geometry created once and disposed on unmount. Colors read
  from CSS vars (`--signal`, `--muted-foreground`, `--foreground`) through a
  1×1 canvas and refreshed when `next-themes` `resolvedTheme` changes. Pause:
  `IntersectionObserver` + `visibilitychange` switch `frameloop` between
  `"always"` and `"never"`. Reduced motion: `frameloop="demand"`, one static frame,
  no animation. No WebGL: placeholder, no `Canvas`. `webglcontextlost`: placeholder.
  Pointer parallax ±0.15 rad (fine pointer only, lerped), hero scroll drift clamped
  to 6°; no React state per frame. Wrapper `aria-hidden`, `pointer-events: none`.
- Hero overlay: absolute, masked with a radial gradient that keeps the center
  (copy) clear, `opacity-70 dark:opacity-80`.

Checks (slice 2):

| Check | Result |
| --- | --- |
| `npm run lint` | pass — 0 errors, 9 existing `<img>` warnings (2 in hero, same total) |
| `npm run typecheck` | pass |
| `npm run build` | pass — 5 pages, export 2/2 |
| Visible text (desktop) | 10027 chars, sha256 `30d15dd3…9dabd8` = baseline |
| Visible text (mobile) | 9964 chars, sha256 `799f798d…7b1a7430` = baseline |

Bundle — slice 2 build:

| Route | Baseline | Slice 1 | Slice 2 | Delta vs baseline |
| --- | --- | --- | --- | --- |
| `/` | 10.4 kB / 140 kB | 10.5 kB / 140 kB | 11.5 kB / 141 kB | +1.1 kB / +1 kB |
| `/projects/[slug]` | 8.66 kB / 138 kB | 8.7 kB / 138 kB | 8.7 kB / 138 kB | +0.04 kB / 0 |
| `/_not-found` | 995 B / 104 kB | 995 B / 104 kB | 995 B / 104 kB | 0 |
| shared by all | 103 kB | 103 kB | 103 kB | 0 |

Budget: `/` first-load growth ≤ ~15 kB → **+1 kB** (ok). Lazy 3D chunks (not in
first load):

| Chunk | gzip | brotli |
| --- | --- | --- |
| Scene (`525`, includes topology data) | 8.2 kB | 7.4 kB |
| `@react-three/fiber` (`e49654ac`) | 52.0 kB | 45.5 kB |
| `three` core (`bd904a5c`) | 103.1 kB | 82.6 kB |
| `three` WebGL (`b536a0f1`) | 88.3 kB | 73.5 kB |
| **Total lazy 3D** | **251.6 kB** | **209.1 kB** |

Budget: lazy 3D ≤ ~250 kB gzipped → **1.6 kB over the guide in gzip, 209 kB in
brotli** (flagged; `@react-three/fiber` is 52 kB of it).

Browser checks (dev server, production-equivalent code):

- Canvas: 1 hero canvas inside `aria-hidden` overlay at 375/768/1440; sizes
  follow tier/DPR (375: 328×812 low; 768: 705×1024; 1440: 1088×900).
- Hero `h1` font-size 44 / 53.76 / 88 px; marquee durations 45s / 38s; status dot
  `--signal` (`oklch(0.64 0.155 73)` light, `oklch(0.82 0.15 78)` dark); no
  horizontal overflow (scrollWidth 360/753/1425 vs innerWidth 375/768/1440).
- No console errors or page errors at any size/theme.
- Reduced motion (`reducedMotion: "reduce"`): canvas mounts and shows one static
  frame; CSS animations reduced to `1e-05s`; no errors.
- No WebGL (init script makes `getContext("webgl"|"webgl2")` return null): no hero
  canvas, static placeholder SVG shown; no errors.
- Theme changes: dark and light screenshots show the scene in both palettes.

Screenshots (8): `docs/ai/screenshots/slice-2/` — `home-{375,768,1440}-{light,dark}.png`,
`home-1440-dark-reduced-motion.png`, `home-1440-dark-no-webgl.png`.

## Done — slice 1 (record)

- Commits: slice 1 tokens/nav/shell (`870fc1d` etc.); lint 0 errors; text identical
  (desktop 10027, mobile 9964); `/` 10.5 kB / 140 kB; screenshots in
  `docs/ai/screenshots/slice-1/` (9).
- Tokens (graphite dark / warm paper light / amber signal), shadcn + signal + grid
  tokens, type scale utilities, easings, durations, `animate-pulse-signal`.
- Removed circuit-board SVG background; flat bg + 64 px hairline grid.
- Base: `scroll-margin-top: 4.5rem` on `section[id]`, focus-visible ring, selection,
  reduced-motion kill switch.
- Home shell `<main class="relative mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">`;
  prose sections `max-w-3xl` with `py-[clamp(5rem,10vh,7.5rem)]`.
- StickyNav: 52/56 px bar, transparent → `bg-background/85 backdrop-blur-md
  border-b border-border` after 20 px, active signal underline, 40 × 40 mobile
  trigger, left Sheet restyled, theme toggle 40 × 40. All ids/labels/behavior kept.

## Done — Phase 0 + 1 (record)

- Read whole repo; verified stack against code and live site.
- Baseline checks on `a1c8bfa`: lint fail (7 errors in `public/pdf.worker.min.mjs`,
  fixed by ignoring `public/**`); typecheck pass; build pass.
- Live baseline screenshots + rendered text: `docs/ai/baseline/live-*.png|txt`;
  static HTML text `index-text.txt`, `posify-text.txt`.
- Docs written: `PROJECT_CONTEXT.md`, `DESIGN_BRIEF.md`, `DESIGN_SYSTEM.md`,
  `PLAN.md`, `PROGRESS.md`, `DECISIONS.md`; root `AGENTS.md` rewritten;
  `knowledge.md` added.
- Tooling commits: npm switch (`b51f27c`, `package-lock.json` only, `bun.lock`
  removed, `typecheck` script), CI switch (`ebbad3d`, Node 24, `npm ci`,
  `npm run build`; trigger still push to `main` only), eslint ignore (`f752412`),
  deps (`ca2d00f`: `three` 0.187.0, `@react-three/fiber` 9.8.2, `motion` 15.0.3,
  dev `@types/three` 0.187.0, exact pins).

## Known issues / flags for the user

1. **Sections 3–8 interiors are not restyled yet** (old headings, cards, shadows,
   green dots where any). That is slices 3–5 by plan. The hero is done.
2. **Lazy 3D chunks accepted at 251.6 kB gzip (209 kB brotli)** — 1.6 kB over
   the ~250 kB guide; user accepted slice 2 including this (D18). No action.
3. `motion` is approved and installed but not imported yet (planned for slices
   3–4). Check first-load JS growth when it is first added.
4. **CI workflow takes effect only when merged to `main`** — review commit
   `ebbad3d` (Node 24, `npm ci`, `npm run build`; no trigger/permission/Pages
   changes).
5. 9 pre-existing `<img>` lint warnings (Next `no-img-element`), untouched by
   request. `experimental.esmExternals` build warning is pre-existing.
6. Case-study data references a missing `/case-studies/posify/demo.mp4`; the Demo
   section still renders an empty video (pre-existing data bug).
7. Both GIFs stay (`theprimeagen.gif` restyle + lazy in slice 3, `demo.gif`
   framed + lazy in slice 5). `gotham.svg` / `zustand-logo.svg` stay as is.
8. At 768 px the desktop nav shows all 8 links; they still fit with the sun/moon
   toggle after the hero restyle.
9. `background-attachment: fixed` on the body grid may be ignored by iOS Safari
   (acceptable; grid still renders).
10. Running `npm run build` while `next dev` is running corrupts the dev server
    (`.next` overwritten → 404/500). Restart dev after builds (kill PIDs,
    `rm -rf .next`, start again).
11. `/` visible text grew by the approved immersive chrome (D21/D25): desktop
    +`Normal 3D`, +`Explore in 3D`, +`Continue in 3D mode Not now`; mobile
    +`3D`, +`Explore in 3D`, +`Continue in 3D mode Not now`. The old text
    baseline hash no longer applies to `/` directly; removing the documented
    additions yields the baseline.
12. In `next dev`, the Next dev-tools portal sits bottom-left and covers the
    `Not now` button of the first-visit card for automated clicks (dev only;
    absent in the static export).
13. Immersive loading overlay completes within 2 frames until assets exist;
    real model progress via drei `useProgress` is wired but idle (no GLBs yet).
14. Immersive dynamic shell total is 292.1 kB gzip (scene 12.0, three core
    100.2, R3F 50.7, three WebGL 86.1, helpers 10.7 + 5.7 + 5.3, GLTFLoader
    21.4). It is under the ≤ ~450 kB 3D-scene guide but over the ~250 kB
    shell+HUD guide by 42 kB; GLTFLoader (21.4 kB) is avoidable until a GLB
    exists (flag for slice G). Post chunks 21.0 kB gzip load on high tier only.
15. D21 chrome addendum from slice B (context loss, planned in
    `IMMERSIVE_PLAN.md` §3): `The 3D scene stopped responding. Reload the scene
    or use normal mode.` and `Reload scene`. Logged in D26.
16. Stations 6–8 (Skills, Resume, Contact) show only a dim beacon ring in the
    scene until slice E; stations 1–5 are built (slices B–D).
17. Immersive panels open automatically on station arrival from 640 px up and
    on demand from station action buttons on phones; new chrome strings `About
    workbench` and `Education desk` are logged in D27. Canvas click/hover on
    the workbench, racks and desk is not wired yet (slice F); the Projects
    dioramas are wired (slice D).
18. High-tier-only postprocessing is 108.4 kB gzip (`f6211eb1` 87.0 +
    `a3cd4a83` 17.6 + `347` 3.6 + `380` 0.3), over the ~60 kB guide; slice B
    under-counted it as 21.0 kB (library chunk missed). Low/medium never request
    it. Decide in slice G (trim or accept).
19. Estimated draw calls ~68 high / ~66 medium / ~57 low with the Projects
    station (all 7 dioramas); ~63 / ~61 / ~52 with the 4 featured only. Over
    the ≤ 80 high, ≤ 40 medium and ≤ 25 low guides (medium and low). Slice G
    perf pass: merge Home arch strips, diorama moving parts and low-tier
    props; counts are estimates from geometry, not GPU-measured.
20. Immersive Projects toggle uses the D21 chrome strings `Show all projects` /
    `Show less`; normal mode's button reads `Show All Projects` / `Show Less`
    (existing copy, title case). Same behavior, different casing — flagged for
    the user.
21. On phones the Projects station shows 4 diorama action buttons over the
    scene while the panel is closed (7 with Show all, wrapping y 384–688 at
    375×812). They do not overlap the HUD or header but cover much of the
    scene; consider a compact action list in slice G.

## How to run and verify

```bash
npm ci                          # clean install from package-lock.json
npm run lint                    # 0 errors expected
npm run typecheck               # = tsc --noEmit
npm run build                   # static export to out/
npm run dev                     # dev server on :3000 (bind 0.0.0.0 for preview)
```

- Preview in the cloud browser: `cloud_show_dev_server` (port 3000) then
  `preview {action:"open", mode:"browser"}` on the `*.freebuff.site` URL the
  tool returns; drive Playwright with that URL (the old
  `z38vx8h4hz-3000.agent37.app` host returns 401). `localhost:3000` is blocked
  in the cloud browser.
- Visual check widths: 375, 768, 1440 (also 360 and 1920 at final polish).
- Visible-text diff: extract `document.body.innerText` from the running page,
  normalize whitespace (`replace(/\s+/g, " ").trim()`), compare its sha256 with
  `docs/ai/baseline/live-text-{desktop,mobile}.txt` (wait for `.react-pdf__Page__textContent`).
  Baseline sha256: desktop `30d15dd3ad49a23825d9ed6805471888d59497ffa3155cfeaa2c45a4959dabd8`,
  mobile `799f798d3eddbabdb1d6b11c2195f816f893d6abc12fb1656696d4427b1a7430`.
  Also check "Show All Projects" expanded state against `src/data/projects.ts`.
- Report bundle size before/after using the Next build output table and per-chunk
  gzip/brotli sizes for lazy chunks (`out/_next/static/chunks/`).
- Reduced motion: Playwright `emulateMedia({ reducedMotion: "reduce" })`.
  No-WebGL: `page.addInitScript` overriding `HTMLCanvasElement.prototype.getContext`
  to return null for `webgl`/`webgl2` (must run in the same signed-in page context;
  the preview host rejects a fresh browser context).

## Last commits

- `redesign/3d-ui` commits are pushed to `origin/redesign/3d-ui`; base on
  `main`: `a1c8bfa`.
- Docs: `95a86c3`; npm switch: `b51f27c`; CI switch: `ebbad3d`; lint ignore:
  `f752412`; deps: `ca2d00f`; slice 1: `7ef71ad`, `870fc1d`; slice 2:
  `72ee4cd`, docs `3ea1c91`, push-rule docs `3a7359b`.
- `feat/immersive-mode` (from `3a7359b`): immersive docs `b1cdfb6`, push-rule
  docs `df621d5`; slice A commits (deps, nav/CTA/card, immersive scaffold, docs)
  pushed to   `origin/feat/immersive-mode`; slice B commits `26b36d3` (scene) and
  `f65b0ba` (docs); slice C commits: stations + panels (code) and its docs
  commit (this file); slice D commits: Projects station + panel (code) and
  its docs/screenshots commit (this file), both pushed to
  `origin/feat/immersive-mode`.

## Immersive mode v2 (branch `feat/immersive-v2`)

- Branch created from `feat/immersive-mode` @ `cc0bed4` and pushed.
- Phase 0 (audit + plan) complete: `docs/ai/IMMERSIVE_V2_PLAN.md` written.
  Audit screenshots: `docs/ai/screenshots/v2-audit/`.
  Awaiting user approval before Slice H.
- Normal mode untouched. `/` bundle unchanged.

## Done — immersive slice H (art direction tokens + Gopher component)

- Added scoped Toy Diorama Daylight tokens under `.immersive` (light) and
  `.dark .immersive` (night), including Go-blue family, warm accent, fog,
  ground, and grid lines. Normal-mode tokens unchanged.
- `ImmersiveShell` root now carries the `immersive` class so the tokens apply
  only on `/immersive`.
- `readPalette` now reads CSS variables from the `.immersive` root, so the
  3D scene uses the new palette.
- Added `src/components/immersive/scene/Gopher.tsx`: procedural Go gopher with
  sampled colors, idle breathing, blink, squash on click, and pose props
  (`idle`, `wave`, `jump`, `walk`, `sit`) plus accessory props.
- Checks: lint pass (0 errors, 9 warnings), typecheck pass, build pass.
  `/` bundle 13.3 kB / 144 kB (unchanged); `/immersive` 963 B / 108 kB.

## Done — HomeStation gopher replacement

- `HomeStation` now uses the new procedural `Gopher` component (with click
  handling retained for squash/spin/run easter eggs) instead of the old
  instanced gopher stand-in.
- Verified the toy-diorama palette and gopher on `/immersive` in the browser
  (light mode, no console errors).

## Done — immersive slice I (content display system)

- Removed the old popup-on-scroll auto-open: station changes now leave the
  dock collapsed; content opens only through tap-to-read actions.
- `StationPanel` is now a non-modal dock (`role="complementary"`) with peek /
  half / full snap states, Collapse / Read more controls, and an
  "Open this section in normal mode" link.
- Added deep-link aliases (`#home`, `#about`, ... and `#projects/<slug>`),
  which open the matching dock on arrival.
- Added a polite `aria-live` station announcement.
- Removed the procedural `GopherStandin` and switched About to the `Gopher`
  component.
- Verified `/immersive` in the browser (dock opens via deep link, no console
  errors); lint/typecheck/build pass; `/` 13.3 kB / 144 kB; `/immersive`
  962 B / 108 kB.

## Immersive v3 (in progress)

Branch: `feat/immersive-v3` (from `feat/immersive-v2`). Never touch `main`.

### Phase 0 — Audit and plan (docs only)

- Created branch `feat/immersive-v3`.
- Wrote `docs/ai/IMMERSIVE_V3_PLAN.md` (audit, interaction design, character/prop
  plan, budgets, slice plan M–R, QA plan).
- Wrote `docs/ai/INTERACTION_MAP.md` (registry spec, content entity mapping,
  coverage check rules).
- Wrote `docs/ai/QA_CHECKLIST.md` (manual QA steps with expected results).
- Updated `docs/ai/CREDITS.md` (mascot design references, licenses to verify).
- Updated `AGENTS.md` (branch, docs references).
- Updated `PLAN.md` (v3 section).
- Updated `DECISIONS.md` (v3 decisions).
- **Status**: awaiting user approval before any feature code.

### Next step

Await user approval of the v3 plan. Then begin slice M (interaction foundation).

## Done — immersive v3 slice M (interaction foundation)

- Registry: `src/lib/immersive-interactables.ts` + `.json` (77 entries: 8 stations, 8 zones, 7 projects, 2 roles, 2 education, 34 skills, 1 resume, 3 contacts, 4 characters, 2 secrets, 6 deco props).
- Coverage check: `scripts/check-interaction-coverage.mjs` + `npm run check:interactions` (passes).
- Gesture helpers: `src/lib/gesture.ts` (tap thresholds).
- Canvas wiring: all stations now expose hit targets calling `onInteract`; Projects dioramas call it too.
- Shell: central `handleInteract` maps ids to panel open / project focus / react / discover; `highlightAll` state + "Show interactive objects" button (3 s pulse).
- A11y: `ImmersiveKeyboardMirror` (sr-only button list for all interactables).
- UX: `ImmersiveCoachmark` one-time "Tap objects to explore".
- Checks: lint 0 errors (11 warnings), typecheck pass, build pass; `/` 13.3 kB/144 kB, `/immersive` 964 B/108 kB.

## Done — immersive slice N (content wiring)

- Populated `cameraFocus` for all 77 registry entries (station camera shot per
  station; diorama focus shot for the 7 projects).
- Added generic `focusShot` state in `ImmersiveShell` and threaded it through
  `ImmersiveScene`/`CameraRig`; camera now locks onto the tapped object while
  its panel is open and releases on close or station change.
- `handleInteract` sets `focusShot` for content entries; `handleSelectProject`
  sets it for projects; close/station select clears it.
- Added per-node invisible hit targets in `SkillsStation` so each of the 35
  skill nodes is individually tappable (opens the Skills panel).
- Station zones already open their station panel via `zone-station-*` entries.
- Checks: lint 0 errors (9 warnings), typecheck pass, build pass;
  `/immersive` 964 B / 108 kB; `check:interactions` passes (77 interactables).

## Fix — scrolling while a panel is open

- Non-project interactables no longer lock the camera (focusShot cleared), so
  scrolling between stations works while a panel is open. Project taps still
  focus the camera until the station changes or the panel closes.
- Station change effect now also clears focusShot.

## Done — immersive slice O (prop library + dressing)

- Added reusable procedural prop library in `props.tsx`.
- Dressed all 8 stations with a small set of props (rocks, crates, trees,
  clouds, mugs, antennas, flowers, signposts).
- Checks: lint 0 errors (9 warnings), typecheck pass, build pass;
  `/immersive` 964 B / 108 kB.

## Done — immersive slice P (characters, speech)

- Added `Tux.tsx` and `Ferris.tsx` procedural characters.
- Wired Tux to Experience station and Ferris to Skills station.
- Decoration taps now show a speech bubble from `speech-pool.ts`.
- Checks: lint 0 errors (9 warnings), typecheck pass, build pass.

## Done — immersive slice Q (secrets, discoveries, toys)

- Added hidden gopher and golden gopher secrets on Home station.
- Added kickable ToyCrate with basic physics.
- Added discoveries counter and discovery message.
- Checks: lint 0 errors (9 warnings), typecheck pass, build pass.

## Done — immersive slice R (perf, a11y, mobile pass)

- Updated credits panel and docs with procedural mascots.
- Removed discoveries counter and discovery message.
- Final checks: lint 0 errors (9 warnings), typecheck pass, build pass,
  interaction coverage 77 interactables.
- Bundle: / 13.3 kB / 144 kB; /immersive 964 B / 108 kB.

## Done — credits and mascot update

- Replaced Ferris crab with three original characters: rubber debugging duck,
  packet-courier robot, cartoon bug beetle (`Duck.tsx`, `Robot.tsx`, `Beetle.tsx`;
  `Ferris.tsx` removed). All at Skills station; registry ids
  `char-duck-skills`, `char-robot-skills`, `char-beetle-skills`. Reuse shared
  speech pool; no new speech lines.
- Credits verified: Go gopher (Renee French, CC BY 3.0) and Tux (Larry Ewing,
  The GIMP). Tux primary source 404; working mirror used. No other external
  design. Credits panel now short one-line entries with a Source link.
- Removed all "to verify" markers from CREDITS.md and credits.ts.

## Done — immersive v4 slice S (navigation core)

Branch `feat/immersive-v4`. Replaced scroll-driven camera with open-world
drag navigation.

- Removed the tall scroll spacer and scroll listener; canvas fills viewport
  with `touch-action: none`.
- New `OpenWorldCamera` controller: drag empty space to pan with momentum +
  frame-rate-independent damping; wheel/pinch/+- keys zoom (min/max); soft
  elastic bounds (~110 units); critically damped fly-to (arc ease) on station
  or object selection; cursor states (grab/grabbing); keyboard arrows/WASD pan,
  +/- zoom, Home fit-all.
- Archipelago re-layout: station centers per D40 (Home 0,0; About 28,-12;
  Experience -24,-26; Education 14,-40; Projects -30,-58; Skills 32,-52;
  Resume -8,-78; Contact 12,-92); station groups updated.
- `path.ts`: `STATION_CENTERS` new layout, `STATION_CAMERA` fly-to shots,
  `FIT_ALL_CAMERA`, `nearestStationIndex`, `stationToProgress`; scroll
  `sampleCamera` kept as no-op shim.
- Station tracking derived from camera position (nearest station); `progressRef`
  updated from it; panels open only on explicit fly-to (no auto-close on drag).
- HUD: `Fit all` button added; minimap tap-to-fly retained.
- Deep links and station selection now fly to the station.

Checks:

| Check | Result |
| --- | --- |
| `npm run lint` | pass — 0 errors, 12 warnings (pre-existing `<img>` + 3 removed) |
| `npm run typecheck` | pass |
| `npm run build` | pass — 6 static pages, export 2/2; `/` 13.3 kB / 144 kB (unchanged); `/immersive` 963 B / 108 kB |
| Dev server | `/immersive` renders (Home station, Fit all button); no console errors |
| Screenshot | `docs/ai/screenshots/v4-sliceS-1440.png` |

## Immersive mode v4 — Phase 0 (audit + plan, awaiting approval)

Branch `feat/immersive-v4` from `main` (merged v3). Plan: `IMMERSIVE_V4_PLAN.md`.

- Phase 0 done: audit of current immersive mode + v4 plan written.
- Audit findings:
  - Scroll nav feels like a guided rail ride; no free pan/zoom/explore.
  - Skills area: coloured spheres with no 3D labels ("empty balls"); level-based
    sizing implies ranking (forbidden by new rule).
  - Animation: light idle motion; camera uses damped progress not springs; no
    secondary motion, wind sway, entrance pop-ins.
  - Edges: flat fog horizon, no curvature, no cloud layers, no stars/planets,
    empty space around the path.
- Updated: `AGENTS.md`, `PLAN.md`, `DECISIONS.md`, `README.md`.
- Housekeeping: no `bun.lock` present; `README.md` rewritten.
- Next: await user approval of `IMMERSIVE_V4_PLAN.md` before slice S.

Branch rule: push every commit on `feat/immersive-v4` (`git push origin
feat/immersive-v4`). Never push `main`.

## Immersive mode v4 — free navigation refinement

- Free orbit: right/alt-drag now rotates both azimuth and polar (vertical look
  up/down), polar clamped 0.2–1.45 rad; PageUp/PageDown tilt; Home resets polar.
- Pan basis now locked to the camera's actual azimuth at drag start, so panning
  follows the current view instead of a stale/animated orientation.
- Fly-to shots set polar from shot geometry; reduced-motion and damped branches
  animate polar.
- Checks: typecheck, lint (0 errors), build pass; `/` 13.3 kB / 144 kB and
  `/immersive` 963 B / 108 kB unchanged; dev server renders Home station with
  no console errors.

## Done — immersive v4 motion system slice (D42)

- Gesture change: orbit rotation now uses Ctrl+left-drag instead of right/alt-drag.
  Removed right-button/alt handling; left button with Ctrl held rotates azimuth+polar.
- Motion tokens: new `src/components/immersive/scene/motion.ts` (MOTION durations,
  EASE curves, SPRING params, dampFactor, springStep, springStep3, popInScale,
  idlePhase). Documented in DESIGN_SYSTEM.md v4 motion section.
- Camera: damping upgraded to critically damped spring (omega 10, zeta 1) with
  velocity state for target/distance/azimuth/polar; shortest-path azimuth.
- UI: StationPanel entry transitions now use `--ease-spring` (spring overshoot)
  at 280 ms; added `--ease-spring` CSS variable.
- Entrance pop-in: `StationIsland` animates scale 0→1 with overshoot on mount
  (reduced-motion: instant, scale 1).
- Checks: lint 0 errors (9 warnings), typecheck pass, build pass; `/` 13.3 kB /
  144 kB (unchanged); `/immersive` 964 B / 108 kB (unchanged); dev server
  renders `/immersive` (200) with no console errors.

## Motion slice follow-up — camera damping

- Reverted camera damping from critically damped spring (velocity state) back to
  frame-rate-independent exponential damping (rate 10) to avoid drag lag/coasting.
  Spring helpers remain in motion.ts for other uses. No overshoot; proven feel.

## Done — immersive v4 skills solar system slice (D41)

- Replaced empty-balls skills station with solar system: 4 planets (Languages,
  Frameworks & Libraries, Databases & Message Brokers, Tools) with distinct
  colors and rings; orbiting skill tokens (0.45 planes) carrying existing
  logos via TextureLoader (withBasePath), billboarding, equal token size, data
  order (neutral, no level-based sizing/coloring).
- Planets and tokens tappable (planet -> opens Skills panel; token -> opens
  Skills panel). Registered 4 planet interactables (skill-planet-*).
- Removed level-based sizing/coloring; tokens uniform. Mascots and dressing kept.
- Checks: lint 0 errors (11 warnings), typecheck pass, build pass;
  `/` 13.3 kB / 144 kB (unchanged); `/immersive` 964 B / 108 kB (unchanged);
  check:interactions passes (83 interactables, 34 skills).

## Done — skills solar system upgrade (labels, semantic zoom, texture atlas + InstancedMesh)

- Station-like labels: each planet now carries a drei `Html` pill with a planet
  color dot and the category label (Databases & Message Brokers, Frameworks &
  Libraries, Languages, Tools), so all four categories are named at overview.
- Semantic zoom: orbiting skill tokens are hidden at overview and appear when
  the camera is within 22 units of the station centre or a planet is tapped
  (active). Token InstancedMesh `.visible` toggled in useFrame.
- Texture atlas: unique first logos (34 skills, 8 columns, 96 px cells) are
  rasterized at runtime into a CanvasTexture (SRGB, no mipmaps). Per-instance
  `aAtlas` vec4 holds each token's UV offset/scale.
- Rendering: one shared ShaderMaterial + one InstancedMesh per planet (4 meshes
  total) instead of one mesh per token; view-space billboarding in the vertex
  shader using the renderer-provided `instanceMatrix`; fragment samples the atlas
  and discards low-alpha pixels. InstancedMesh `onClick` maps `instanceId` to
  the skill item.
- Checks: lint 0 errors (9 warnings, pre-existing img), typecheck pass, build
  pass; check:interactions passes (83 interactables, 34 skills); `/` 13.3 kB /
  144 kB (unchanged); `/immersive` 963 B / 108 kB (unchanged); dev server
  renders `/immersive` with no console errors; tokens visible on zoom-in.

## Done — skills planet tap opens category + animation

- Planet click now flies camera to the planet (cameraFocus per planet) and opens
  the Skills panel with that category highlighted (scroll + ring).
- 3D animation: clicked planet scales up (1.3) and pulses; its tokens grow
  (1.25) and orbit faster (1.2 rad/s); other planets' tokens dim (0.7). Resets
  after 2.5 s. Other planets reset to scale 1.
- Highlighted category resets on panel close, station action button, and close.
- Checks: lint 0 errors, typecheck, build pass; check:interactions passes.

## Portfolio redesign Phase 1 — normal-mode Hero (branch `portfolio/normal-mode-redesign`)

- Created branch `portfolio/normal-mode-redesign` from `feat/immersive-v4` (3D mode preserved).
- Redesigned `src/components/HeroSection.tsx` with approved content and a
  two-column layout + `system.status` panel. Kept HeroTopology backdrop and
  tech-logos marquee; removed gopher marquee.
- Checks: lint 0 errors (8 img warnings), typecheck pass, build pass.
  `/` 13.4 kB / 144 kB; `/immersive` 963 B / 108 kB (unchanged).
- Visual check: hero renders approved copy; "View Projects" scrolls to
  projects section; no console errors (only WebGL perf warnings).

## Done — portfolio Phase 2: normal-mode About section

- Redesigned `src/components/AboutSection.tsx` with approved content
  (introduction, engineering mindset, professional perspective, interests).
- Two-column editorial layout: signal-tick heading, pull-quote intro, compact
  framed `theprimeagen.gif`, collapsible mindset/perspective behind
  `Show more` / `Show less`, interests chip list with lucide icons.
- `ABOUT_PARAGRAPHS` export preserved (same shape) for immersive reuse.
- Checks: lint 0 errors (7 img warnings), typecheck pass, build pass.
  `/` 14.1 kB / 144 kB; `/immersive` 962 B / 108 kB (unchanged).
- Visual check via curl: approved copy renders; `Show more` present; no
  console errors in dev log.

## Update — About section (no collapse, no GIF)

- Removed `Show more`/`Show less` toggle; mindset and perspective paragraphs
  now render by default. Removed the framed `theprimeagen.gif` from normal
  mode (immersive panel keeps its own copy). Bundle `/` now 13.7 kB / 144 kB.

## Done — normal-mode Phase 3 (Experience)

- Redesigned `ExperienceSection` with one professional Asteroidea entry
  (Software Engineer, Jan 2026 – Present), production achievement emphasis
  (`80+ POS terminals in production`, airport deployment marked planned), and
  Show more/Show less contributions. Updated Projects (neutral POSIFY
  description, no case-study link/badge) and Education (removed case-study
  link) in normal mode only. Immersive/data untouched.
- Checks: lint 0 errors (8 warnings), typecheck pass, build pass.
  `/` 15.5 kB / 146 kB; `/immersive` 963 B / 108 kB;
  `/projects/[slug]` 8.74 kB / 139 kB.

## Done — normal-mode Phase 4 (Projects section, 2026-12-21)

Files: `src/components/ProjectsSection.tsx` (full redesign), new
`src/data/projects-showcase.ts` (9 projects: 3 flagship + 6 beyond).
`src/data/projects.ts` and immersive mode untouched.

- Flagship (bento): GoTron (In Development, UDP planned not implemented),
  kriminoDB, SysAct (15+ stars, solves a real i3wm problem). Each: title,
  concise description, tech tags, GitHub link.
- Beyond my core stack (compact 1/2/3-col grid): Django/DRF, NestJS,
  Spring Boot, PHP, Java Swing, Android. Per-card expandable description
  (Show more / Show less). All six have working GitHub links.
- Checks: lint 0 errors (7 warnings), typecheck pass, build pass.
  `/` 13.4 kB / 144 kB; `/immersive` 958 B / 108 kB.
- All 9 repository links verified (HTTP 200).

## Done — normal-mode Education section and section order (2026-12-21)

- Redesigned `src/components/EducationSection.tsx` with vertical timeline, In
  Progress badge, topic chips with icons/logos. Added
  `src/data/education-showcase.ts` (normal-mode-only) with corrected
  descriptions and requested topics. Reordered sections and nav to Hero,
  About, Experience, Projects, Skills, Education, Resume, Contact.
- Checks: lint 0 errors (8 img warnings), typecheck pass, build pass.
  `/` 13.4 kB / 144 kB; `/immersive` 958 B / 108 kB. No horizontal
  overflow at 500 px viewport.

## Done — i18n (en / ar / fr), branch `feat/i18n`

Files: `src/i18n/{config,translate,dictionaries,content}.ts(x)`,
`src/i18n/locales/{en,ar,fr}.json`, `src/i18n/I18nProvider.tsx`,
`src/components/LanguageSwitcher.tsx`; modified normal-mode sections, shared
components (nav, theme/mode toggles, return card, copy button, PDF viewer),
`ui/sheet.tsx` (optional `closeLabel`), `layout.tsx`, `globals.css`.
Decision: D56. Next: add a locale by adding its JSON file (must mirror
`en.json` keys), then extend `LOCALES` / `LOCALE_META` in `src/i18n/config.ts`
and the pre-hydration script in `layout.tsx`. Immersive chrome is not
translated yet.
