# Progress

**Read this file first.** It is the resume point for a fresh agent.

## Current status

- Phase 0 (recon + baseline): **done**.
- Phase 1 (docs + plan): **done**, concept Option A, deps and GIFs **approved**.
- Tooling: npm switch, CI workflow switch, lint fix, approved deps — **done**.
- **Phase 2, slice 1** (tokens, type scale, theming, layout shell, nav): **done**
  and committed. Branch: `redesign/3d-ui` (never commit/push/merge to `main`).
- No 3D code yet. Sections 2–8 still use their old internal markup with the new
  tokens (restyled in slices 2–5).

## Next step — Phase 2, slice 2 (hero + 3D scene)

1. Read `DESIGN_SYSTEM.md` §7 Hero and §8 3D conventions.
2. Restyle `HeroSection` (copy unchanged; LCP = `<h1>`; signal status dot;
   marquees 45 s / 38 s; gopher + tech images same src/alt): use `text-display-xl`,
   remove gradient text, button radii 4 px.
3. Add `src/components/three/TopologyScene.tsx` (client, procedural, one Canvas)
   + `TopologyPlaceholder` static SVG, loaded with `next/dynamic(..., { ssr: false,
   loading: TopologyPlaceholder })` from a client hero shell. `motion` and
   `three`/`@react-three/fiber` are already installed (pinned).
4. Implement quality tiers, DPR cap 2, pause offscreen/hidden, reduced-motion
   static frame, no-WebGL fallback, `aria-hidden`, dispose, theme colors from CSS
   vars. Keep 3D confined to the hero.
5. Run `npm run lint`, `npm run typecheck`, `npm run build`; screenshots at
   375/768/1440 both themes to `docs/ai/screenshots/slice-2`; text diff;
   bundle report (budget: `/` first load ≤ ~+15 kB excluding lazy 3D chunk; 3D
   chunk ≤ ~250 kB gzipped); update docs; commit; ≤ 5-line summary; wait for
   "continue".

## Done (Phase 0 + 1)

- Read whole repo; verified stack against code and live site.
- Baseline checks on `a1c8bfa` (deps via `npm ci`):

| Check | Baseline | Slice 1 |
| --- | --- | --- |
| `npm run lint` | fail (7 errors in `public/pdf.worker.min.mjs`) | **pass** (0 errors, 9 `<img>` warnings) |
| `npm run typecheck` (`tsc --noEmit`) | pass | **pass** |
| `npm run build` | pass, export to `out/` | **pass** (5 pages, export 2/2) |

- Baseline bundle → slice 1 (Next build report):

| Route | Baseline | Slice 1 | Delta |
| --- | --- | --- | --- |
| `/` | 10.4 kB / 140 kB | 10.5 kB / 140 kB | +0.1 kB / 0 kB |
| `/projects/[slug]` (`/projects/posify`) | 8.66 kB / 138 kB | 8.7 kB / 138 kB | +0.04 kB / 0 kB |
| `/_not-found` | 995 B / 104 kB | 995 B / 104 kB | 0 |
| shared by all | 103 kB | 103 kB | 0 |

Budget: `/` first-load growth ≤ ~15 kB (currently +0 kB, 3D chunk pending);
lazy 3D chunk ≤ ~250 kB gzipped (not built yet).

- Live baseline screenshots + rendered text: `docs/ai/baseline/live-*.png|txt`;
  static HTML text `index-text.txt`, `posify-text.txt`.
- Docs written: `PROJECT_CONTEXT.md`, `DESIGN_BRIEF.md`, `DESIGN_SYSTEM.md`,
  `PLAN.md`, `PROGRESS.md`, `DECISIONS.md`; root `AGENTS.md` rewritten;
  `knowledge.md` added.
- Tooling commits:
  - `chore: switch package manager from bun to npm` (`package-lock.json` only,
    `bun.lock` removed, `typecheck` script, docs updated).
  - `ci: switch deploy workflow from bun to npm` (Node 24, `npm ci`,
    `npm run build`; trigger still **push to `main` only** — takes effect on
    `main` when this branch is merged; review before merge).
  - `chore: ignore public/** in eslint`.
  - `chore(deps): add three, r3f and motion` (`three` 0.187.0,
    `@react-three/fiber` 9.8.2, `motion` 15.0.3, dev `@types/three` 0.187.0,
    all pinned exact).
- Slice 1 implemented (`src/app/globals.css`, `StickyNav.tsx`, `ThemeToggle.tsx`,
  `(home)/page.tsx`, section wrapper classes):
  - Tokens (graphite dark / warm paper light / amber signal), shadcn + signal +
    grid tokens, type scale utilities, easings, durations, `animate-pulse-signal`.
  - Removed circuit-board SVG background; flat bg + 64 px hairline grid.
  - Base: `scroll-margin-top: 4.5rem` on `section[id]`, focus-visible ring
    (`2px solid var(--ring)`, offset 2), selection, reduced-motion kill switch.
  - Home shell `<main class="relative mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">`;
    prose sections `max-w-3xl` with `py-[clamp(5rem,10vh,7.5rem)]`.
  - StickyNav: 52/56 px bar, transparent → `bg-background/85 backdrop-blur-md
    border-b border-border` after 20 px, active signal underline, 40 × 40 mobile
    trigger, left Sheet restyled, theme toggle 40 × 40. All ids/labels/behavior
    kept.
- Slice 1 verification (dev server via preview URL):
  - Text: `document.body.innerText` normalized equals baseline exactly for
    desktop (10027 chars) and mobile (9964 chars). "Show All Projects" still
    expands to the 7 projects.
  - Nav active tracking lands on Projects when `#projects-section` is scrolled
    in; scrolled bar has the border + blur; theme toggle switching dark → light
    works; first Tab lands on "View Projects" with a visible 2 px ring; mobile
    sheet opens with all 8 links; no console errors.
  - Screenshots (9): `docs/ai/screenshots/slice-1/` — top of page at
    375/768/1440 in both themes, scrolled nav at projects (1440 dark), light
    toggled (1440), mobile menu open (375 light).
  - CONTRAST: table in `DESIGN_SYSTEM.md` §2 (all text pairs ≥ 4.5:1, signal /
    ring / input ≥ 3:1 both themes).

## Known issues / flags for the user

1. **Hero and section interiors are not restyled yet** (old gradient headings,
   green status dots, rounded cards, shadows). That is slices 2–5 by plan. The
   new tokens already apply through the shadcn variable names.
2. **CI workflow takes effect only when merged to `main`** — review commit
   `ci: switch deploy workflow from bun to npm` first (Node 24, `npm ci`,
   `npm run build`; no trigger/permission/Pages changes).
3. 9 pre-existing `<img>` lint warnings (Next `no-img-element`), untouched by
   request. `experimental.esmExternals` build warning is pre-existing.
4. Case-study data references a missing `/case-studies/posify/demo.mp4`; the
   Demo section still renders an empty video (pre-existing data bug).
5. Both GIFs stay (`theprimeagen.gif` restyle + lazy in slice 3, `demo.gif`
   framed + lazy in slice 5). `gotham.svg` / `zustand-logo.svg` stay as is.
6. At 768 px the desktop nav shows all 8 links; they fit but are tight (same
   `md` breakpoint as before). Re-check in slice 2 if the hero restyle changes
   the bar.
7. `background-attachment: fixed` on the body grid may be ignored by iOS
   Safari (acceptable; grid still renders).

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
  normalize whitespace (`replace(/\s+/g, " ").trim()`), compare with
  `docs/ai/baseline/live-text-{desktop,mobile}.txt` (wait for the PDF text
  layer: `.react-pdf__Page__textContent`). Also check "Show All Projects"
  expanded state against `src/data/projects.ts` (titles: POSIFY, SysAct,
  AyatAlHaqq, Classroom LMS, ResumeGen, ClassicPhp Store, Donation System).
- Report bundle size before/after using the Next build output table.

## Last commits

- Base on `main`: `a1c8bfa` (feat: update resume).
- Docs: `95a86c3`; npm switch: `b51f27c`; CI switch: `ebabd3`; lint ignore:
  `f752412`; deps: `ca2d00f`; slice 1: see `git log -1 --oneline` (update this
  line at the start of slice 2).
