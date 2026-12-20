# AGENTS.md — Portfolio (Ayoub Krimi)

**Read [docs/ai/PROGRESS.md](docs/ai/PROGRESS.md) first.** It holds the current
status, the exact next step and how to verify. Resume from that file alone.

## Docs

- [docs/ai/PROGRESS.md](docs/ai/PROGRESS.md) — status, next step, known issues, how to run/verify
- [docs/ai/PROJECT_CONTEXT.md](docs/ai/PROJECT_CONTEXT.md) — stack, architecture, file map, commands, deploy, gotchas
- [docs/ai/DESIGN_BRIEF.md](docs/ai/DESIGN_BRIEF.md) — goal, constraints, content freeze (ids, links, routes)
- [docs/ai/DESIGN_SYSTEM.md](docs/ai/DESIGN_SYSTEM.md) — tokens, typography, motion, components, 3D conventions (source of truth for UI)
- [docs/ai/PLAN.md](docs/ai/PLAN.md) — concepts, dependency list, phase checklist (normal mode paused after slice 2; immersive mode in progress)
- [docs/ai/DECISIONS.md](docs/ai/DECISIONS.md) — decision log
- [docs/ai/IMMERSIVE_PLAN.md](docs/ai/IMMERSIVE_PLAN.md) — immersive `/immersive` mode v1/v2: world, stations, camera, HUD, a11y, perf, slices A–G
- [docs/ai/IMMERSIVE_V3_PLAN.md](docs/ai/IMMERSIVE_V3_PLAN.md) — immersive v3 plan: touchable world, characters, props, interaction registry
- [docs/ai/IMMERSIVE_V4_PLAN.md](docs/ai/IMMERSIVE_V4_PLAN.md) — immersive v4 plan: open-world drag navigation, skills solar system, motion, curved earth and space
- [docs/ai/INTERACTION_MAP.md](docs/ai/INTERACTION_MAP.md) — interaction registry spec for v3
- [docs/ai/QA_CHECKLIST.md](docs/ai/QA_CHECKLIST.md) — manual QA steps for v3
- [docs/ai/MODEL_MANIFEST.md](docs/ai/MODEL_MANIFEST.md) — wanted GLB models + procedural stand-ins
- [docs/ai/CREDITS.md](docs/ai/CREDITS.md) — external asset register and license rules

## Branches

- `redesign/3d-ui` — normal-mode restyle, paused after slice 2 (hero + 3D scene,
  accepted). Always push commits on this branch: `git push origin redesign/3d-ui`.
- `feat/immersive-v2` — v2 of the immersive mode (from `feat/immersive-mode`).
  Accepted. Push: `git push origin feat/immersive-v2`. Never touch `main`.
- `feat/immersive-v3` — v3 of the immersive mode (from `feat/immersive-v2`).
  Accepted (merged into `main`). Plan: `docs/ai/IMMERSIVE_V3_PLAN.md`.
- `feat/immersive-v4` — **current branch**, v4 of the immersive mode (from
  `main`). Open-world drag navigation, skills solar system, motion system,
  curved earth and space look. Push every commit:
  `git push origin feat/immersive-v4`. Never touch `main`.
  Plan: `docs/ai/IMMERSIVE_V4_PLAN.md`.
- `feat/immersive-mode` — v1 of the immersive mode (accepted, slices A–G).
- Push after every commit (user rule, D17 / D24), on both working branches.
- Never commit to, push to, force-push or merge into `main` or another branch.

## Hard rules

- Never edit `.github/workflows/deploy.yml` (the npm switch was the only approved
  exception). No force-push or destructive git commands.
- Content freeze: no changes to copy, links, dates, projects, resume PDF, data files,
  or SEO metadata. No new visible text in normal mode either. Immersive mode adds
  UI chrome only, as listed in `IMMERSIVE_PLAN.md` §8 / `DECISIONS.md` D21.
  Ask before deleting assets.
- Normal mode is the site after slice 2. Do not restyle normal-mode sections
  further. Only minimal real-bug fixes (contrast, broken layout), each logged in
  `DECISIONS.md`. Nothing from immersive mode may load on `/` except the small
  mode switch, hero CTA and first-visit card. Normal-mode bundle budget stays as
  is.
- Static export (`output: "export"`) with basePath `/portfolio` in prod: all public
  asset URLs must be basePath-aware (`withBasePath`). WebGL is client-only,
  `next/dynamic` with `ssr: false`, behind a static placeholder.
- Immersive deps: `@react-three/drei`, `@react-three/postprocessing`
  (+ `postprocessing`), exact pins (D20). No CDN fetches at runtime, no physics
  engine, no GSAP. Ask before adding any other dependency.
- 3D assets: procedural first; external only with a verified permissive license
  and direct file URL, recorded in `CREDITS.md`; models go in
  `public/models/<id>.glb` with a working procedural stand-in (`MODEL_MANIFEST.md`).
- After every slice: `npm run lint`, `npm run typecheck`, `npm run build` must
  pass; check 375/768/1440; content checks per `PLAN.md` gate; update
  `docs/ai/PROGRESS.md` and `docs/ai/DECISIONS.md`; small focused commits;
  report ≤ 5 lines; wait for "continue". Push the active working branch
  (`redesign/3d-ui` or `feat/immersive-mode`) to origin after every commit.

## Quick commands

`npm run dev` · `npm run build` · `npm run lint` · `npm run typecheck` (no test runner).
Package manager: **npm** (`package-lock.json` is the only lockfile). New deps:
`npm install <pkg>` / `npm install -D <pkg>`.
