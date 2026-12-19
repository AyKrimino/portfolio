# AGENTS.md — Portfolio (Ayoub Krimi)

**Read [docs/ai/PROGRESS.md](docs/ai/PROGRESS.md) first.** It holds the current
status, the exact next step and how to verify. Resume from that file alone.

## Docs

- [docs/ai/PROGRESS.md](docs/ai/PROGRESS.md) — status, next step, known issues, how to run/verify
- [docs/ai/PROJECT_CONTEXT.md](docs/ai/PROJECT_CONTEXT.md) — stack, architecture, file map, commands, deploy, gotchas
- [docs/ai/DESIGN_BRIEF.md](docs/ai/DESIGN_BRIEF.md) — goal, constraints, content freeze (ids, links, routes)
- [docs/ai/DESIGN_SYSTEM.md](docs/ai/DESIGN_SYSTEM.md) — tokens, typography, motion, components, 3D conventions (source of truth for UI)
- [docs/ai/PLAN.md](docs/ai/PLAN.md) — concept options, dependency list, phase checklist
- [docs/ai/DECISIONS.md](docs/ai/DECISIONS.md) — decision log

## Hard rules

- Work only on `redesign/3d-ui`. Never commit to, push to or merge into `main`.
- Never edit `.github/workflows/deploy.yml`. No force-push or destructive git commands.
- Content freeze: no changes to copy, links, dates, projects, resume PDF, data files,
  or SEO metadata. No new visible text either. Ask before deleting assets.
- Static export (`output: "export"`) with basePath `/portfolio` in prod: all public
  asset URLs must be basePath-aware (`withBasePath`). WebGL is client-only,
  `next/dynamic` with `ssr: false`, behind a static placeholder.
- After every slice: `bun run lint`, `npx tsc --noEmit`, `bun run build` must pass;
  check 375/768/1440; visible text must match `docs/ai/baseline/`; update
  `docs/ai/PROGRESS.md`; commit (conventional messages); report ≤ 5 lines; wait for "continue".

## Quick commands

`bun run dev` · `bun run build` · `bun run lint` · `npx tsc --noEmit` (no test runner, no typecheck script).
Dependency install gotcha: see `docs/ai/PROJECT_CONTEXT.md` (frozen `bun install` fails; use `bun add` for new deps).
