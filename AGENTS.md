# AGENTS.md — Portfolio (Ayoub Krimi)

**Read [docs/ai/PROGRESS.md](docs/ai/PROGRESS.md) first.** It holds the current
status, the exact next step and how to verify. Resume from that file alone.

## Docs

- [docs/ai/PROGRESS.md](docs/ai/PROGRESS.md) — status, next step, known issues, how to run/verify
- [docs/ai/PROJECT_CONTEXT.md](docs/ai/PROJECT_CONTEXT.md) — stack, architecture, file map, commands, deploy, gotchas
- [docs/ai/DESIGN_BRIEF.md](docs/ai/DESIGN_BRIEF.md) — goal, constraints, content freeze (ids, links, routes)
- [docs/ai/DESIGN_SYSTEM.md](docs/ai/DESIGN_SYSTEM.md) — tokens, typography, motion, components, 3D conventions (source of truth for UI)
- [docs/ai/PLAN.md](docs/ai/PLAN.md) — concept, dependency list, phase checklist
- [docs/ai/DECISIONS.md](docs/ai/DECISIONS.md) — decision log

## Hard rules

- Work only on `redesign/3d-ui`. Never commit to, push to or merge into `main`.
- Always push to the remote branch after each commit: `git push origin redesign/3d-ui`.
  Never push to another branch and never force-push.
- Never edit `.github/workflows/deploy.yml` (the npm switch was the only approved
  exception). No force-push or destructive git commands.
- Content freeze: no changes to copy, links, dates, projects, resume PDF, data files,
  or SEO metadata. No new visible text either. Ask before deleting assets.
- Static export (`output: "export"`) with basePath `/portfolio` in prod: all public
  asset URLs must be basePath-aware (`withBasePath`). WebGL is client-only,
  `next/dynamic` with `ssr: false`, behind a static placeholder.
- After every slice: `npm run lint`, `npm run typecheck`, `npm run build` must pass;
  check 375/768/1440; visible text must match `docs/ai/baseline/`; update
  `docs/ai/PROGRESS.md`; commit (conventional messages); push
  `redesign/3d-ui` to origin; report ≤ 5 lines; wait for "continue".

## Quick commands

`npm run dev` · `npm run build` · `npm run lint` · `npm run typecheck` (no test runner).
Package manager: **npm** (`package-lock.json` is the only lockfile). New deps:
`npm install <pkg>` / `npm install -D <pkg>`.
