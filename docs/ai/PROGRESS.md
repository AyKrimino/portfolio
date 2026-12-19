# Progress

**Read this file first.** It is the resume point for a fresh agent.

## Current status

- Phase 0 (recon + baseline): **done**.
- Phase 1 (docs + plan): **done**, **waiting for the user to approve a concept
  direction** (recommendation: Option A "Living Topology / Signal Mesh"),
  dependency list, and GIF decision.
- No UI code has been written. `src/` is untouched from `main` @ `a1c8bfa`.
- Branch: `redesign/3d-ui` (never commit/push/merge to `main`).

## Next step

Wait for the user's approval. Then start **Phase 2, slice 1** (tokens, type, theme,
shell, nav):
1. `bun add three @react-three/fiber motion` (only the approved set; note: this
   updates `bun.lock`).
2. Add `public/**` to `eslint.config.mjs` ignores (fixes baseline lint failure).
3. Implement tokens/typography/background/nav/sticky shell per `DESIGN_SYSTEM.md`.
4. Run checks, take 375/768/1440 screenshots, diff visible text against
   `docs/ai/baseline/`, update this file, commit, send ≤ 5-line summary, wait.

## Done (Phase 0)

- Read whole repo; verified stack against code and live site.
- Deploy workflow `.github/workflows/deploy.yml`: **confirmed main-only** (push to
  `main`), not edited.
- Live site screenshots + rendered text: `docs/ai/baseline/live-*.png|txt`
  (1440×900 desktop, 390×844 mobile, posify case study).
- Static HTML text snapshots: `docs/ai/baseline/index-text.txt` (194 lines),
  `posify-text.txt` (52 lines).
- Baseline checks on `a1c8bfa` (deps installed via `npm ci`; lockfiles untouched):

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | pass (exit 0) |
| `npm run build` | pass (exit 0), static export to `out/` |
| `npm run lint` | **fail** (exit 1): 7 errors + 1462 warnings, all in `public/pdf.worker.min.mjs` |
| `npx eslint "src/**/*.{ts,tsx}"` | pass (exit 0): 9 `<img>` warnings |
| Build warnings | 9× `no-img-element`, `experimental.esmExternals` |

- Baseline bundle (Next build report):

| Route | Size | First Load JS |
| --- | --- | --- |
| `/` | 10.4 kB | 140 kB |
| `/projects/[slug]` (`/projects/posify`) | 8.66 kB | 138 kB |
| `/_not-found` | 995 B | 104 kB |
| shared by all | — | 103 kB |

`out/` = 32 MB total (30 MB is `public/`), `out/_next/static/chunks` = 1.3 MB.

- Docs written: `PROJECT_CONTEXT.md`, `DESIGN_BRIEF.md`, `DESIGN_SYSTEM.md`,
  `PLAN.md`, `PROGRESS.md`, `DECISIONS.md`; root `AGENTS.md` rewritten;
  `knowledge.md` added.

## In progress

Nothing. Blocked on concept approval.

## Known issues / flags for the user

1. **Lint fails at baseline** because ESLint lints `public/pdf.worker.min.mjs`.
   Fix planned in slice 1: add `public/**` to ignores.
2. **Bun lockfile drift**: `bun install --frozen-lockfile` fails
   ("Overrides changed since last install") because `bun.lock` has no `overrides`
   block while `package.json` does. CI runs plain `bun install` (it will rewrite the
   lockfile in the runner). Locally, deps were installed with `npm ci` (lockfiles
   unchanged). Adding deps with `bun add` will update `bun.lock`.
3. **Stray `package-lock.json`** exists alongside `bun.lock`; left untouched (flagged).
4. Case-study data references a missing `/case-studies/posify/demo.mp4`; the Demo
   section still renders an empty video (pre-existing data bug, not changed).
5. Existing hero/contact gift assets are heavy: `theprimeagen.gif` 536 KB,
   `demo.gif` 248 KB; GIF removal proposed in `PLAN.md`, awaiting decision.
6. `next build` warning about `experimental.esmExternals` in `next.config.ts`
   (pre-existing; leave unless asked).

## How to run and verify

```bash
# deps (sandbox): npm ci        (frozen bun install fails; see issue 2)
npm run lint                    # = bun run lint; must exit 0 after slice 1
npx tsc --noEmit                # no typecheck script
npm run build                   # = bun run build; static export to out/
npm run dev                     # dev server on :3000 (bind 0.0.0.0 for preview)
```

- Preview in the cloud browser with the preview tools (`preview` / `preview_playwright`).
- Visual check widths: 375, 768, 1440 (also 360 and 1920 at final polish).
- Visible-text diff: extract `document.body.innerText` from the running page and
  normalize whitespace, then compare with `docs/ai/baseline/live-text-{desktop,mobile}.txt`
  and `live-text-posify.txt`. Also check "Show All Projects" expanded state against
  the project texts in `src/data/projects.ts`.
- Report bundle size before/after using the Next build output table.

## Last commit

- Base on `main`: `a1c8bfa` (feat: update resume).
- Phase 1 docs commit: on `redesign/3d-ui` (see `git log -1 --oneline`; update this
  line with the new hash at the start of the next phase).
