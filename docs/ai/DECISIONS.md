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
