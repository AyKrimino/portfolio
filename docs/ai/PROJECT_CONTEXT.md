# Project Context

Portfolio of **Ayoub Krimi**, backend developer (Go, distributed systems).
Audience: recruiters and engineering managers who skim fast.
Live: <https://aykrimino.github.io/portfolio> · Repo: <https://github.com/AyKrimino/portfolio>

## Stack (verified in code)

- Next.js **15.5.5** (App Router), React **19.1**, TypeScript **strict** (`@/*` → `src/*`).
- Tailwind CSS **v4**: `@tailwindcss/postcss`, `@import "tailwindcss"`, `@theme inline`
  in `src/app/globals.css`. **No** `tailwind.config`.
- shadcn/ui (New York), Radix primitives, `lucide-react`, `tw-animate-css`,
  `next-themes` (class strategy, `.dark`), Fira Code via `next/font/google`.
- `react-pdf` 10 with `pdfjs-dist` pinned to `4.8.69` via `overrides`.
- **Bun** is the package manager (`bun.lock`; CI uses Bun). `package-lock.json` is a
  stray file — do not update it, do not rely on it (flagged to the user).

## Architecture

- `next.config.ts`: `output: "export"` (fully static, no API routes, no server
  runtime), `basePath` + `assetPrefix` = `/portfolio` **only** when
  `NODE_ENV === "production"`, webpack alias `canvas = false` for pdfjs.
- Prod asset URLs must use `withBasePath()` (`src/lib/base-path.ts`), or be relative
  paths that resolve correctly from the current route. `public/` files are served
  under `/portfolio/...` in production.
- Routes:
  - `/` → `src/app/(home)/page.tsx`: `StickyNav` + `HeroSection`, `AboutSection`,
    `ExperienceSection`, `EducationSection`, `ProjectsSection`, `SkillsSection`,
    `ResumeSection`, `ContactSection`.
  - `/projects/posify` → `src/app/projects/[slug]/page.tsx` (`generateStaticParams`
    from `CASE_STUDIES`) → `CaseStudyView`.
  - `404`.
- `StickyNav`: fixed header, IntersectionObserver active tracking
  (`rootMargin: -40% 0px -40% 0px`), desktop list + mobile shadcn `Sheet`, `ThemeToggle`.
- `src/app/layout.tsx`: metadata (frozen), Fira Code, `ThemeProvider`
  (`attribute="class" defaultTheme="system" enableSystem`).
- Home section ids (must stay): `hero-section`, `about-section`, `experience-section`,
  `education-section`, `projects-section`, `skills-section`, `resume-section`,
  `contact-section`.

## Data and content (frozen)

- `src/data/projects.ts` — 7 projects, 4 featured (POSIFY, SysAct, AyatAlHaqq, Classroom LMS).
- `src/data/skills.ts` — 4 categories (Languages, Frameworks & Libraries, Databases &
  Message Brokers, Tools).
- `src/data/experience.ts` — 2 items (freelance, internship).
- `src/data/education.ts` — 2 items (master's in progress, bachelor's completed).
- `src/data/case-studies.ts` — `posify` case study + media paths.
- Types: `src/types/{projects,skills,experience,education,case-study}.ts`.
- Resume: `public/resume.pdf` (34 KB); source `documents/resume.tex`; download name
  `Ayoub_Krimi_Resume.pdf`; viewed by `src/components/PDFViewer.tsx` (dynamic,
  `ssr: false`, worker `/pdf.worker.min.mjs` via `withBasePath`).

## File map

```
src/app/layout.tsx            metadata, font, ThemeProvider
src/app/globals.css           Tailwind v4 theme + tokens + body background
src/app/(home)/page.tsx       home composition
src/app/projects/[slug]/page.tsx  static case-study route
src/components/*.tsx          section + feature components (StickyNav, Hero, ..., CaseStudyView, PDFViewer)
src/components/ui/            shadcn kit (many unused; do not delete without asking)
src/data/, src/types/         content (frozen)
src/lib/                      base-path, scroll-to-section, utils (cn)
src/hooks/use-mobile.ts       used by shadcn sidebar only
public/                       30 MB assets: logos, gopher SVGs, GIFs, resume, posify PDFs/screenshots, pdf worker
documents/resume.tex          resume source
docs/ai/                      handoff docs + baseline snapshots
.github/workflows/deploy.yml  Pages deploy (frozen, main-only)
```

## Commands

- Dev: `bun run dev` · Build: `bun run build` · Lint: `bun run lint` · Types: `npx tsc --noEmit`
- No test runner and no `typecheck` script.
- Install gotcha: `bun install --frozen-lockfile` **fails** because `bun.lock` has no
  `overrides` entry while `package.json` does (`Overrides changed since last install`).
  Plain `bun install` rewrites `bun.lock`. In the sandbox, `node_modules` is installed
  with `npm ci` (does not touch any lockfile). For new dependencies use `bun add`
  (it will update `bun.lock`, which is expected going forward).

## Deploy

`.github/workflows/deploy.yml`: on **push to `main` only** → Bun setup → `bun install`
→ `bun next build` → upload `./out` → `deploy-pages`. Confirmed: it does not deploy
from other branches or PRs. Do not edit it.

## Gotchas

- Full `npm run lint` **fails at baseline**: ESLint lints `public/pdf.worker.min.mjs`
  (7 errors, 1462 warnings). Source-only lint passes (0 errors, 9 `<img>` warnings).
  Planned fix in slice 1: ignore `public/**`.
- Next build warnings (pre-existing): 9× `no-img-element`, `experimental.esmExternals`.
- Static export: no `next/image` optimizer; keep plain `<img>` with explicit sizes.
- Some existing `<img src="x.svg">` are relative and work only on `/`; anything under
  `/projects/posify` must use `withBasePath`.
- `case-studies.ts` points `videoSrc` to `/case-studies/posify/demo.mp4`, which does
  not exist in `public/` (pre-existing; do not change data).
- Heavy assets: `public/` 30 MB; `pdf.worker.min.mjs` 1.37 MB, `theprimeagen.gif`
  536 KB, `gotham.svg` 268 KB, `demo.gif` 248 KB, `zustand-logo.svg` 194 KB,
  `power-to-the-linux.svg` 164 KB; posify PDFs 4.5–12 MB. New assets ≤ ~500 KB.
- `README.md` is stale and not part of this task; leave it.
