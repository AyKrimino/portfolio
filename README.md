# Personal Portfolio – Ayoub Krimi

Portfolio of Ayoub Krimi, a backend developer (Go, distributed systems).
Live: <https://aykrimino.github.io/portfolio> · Repo: <https://github.com/AyKrimino/portfolio>

## Modes

- **Normal mode** (`/`): the classic portfolio. One page with sections
  (Home, About, Experience, Education, Projects, Skills, Resume, Contact).
  Intersection-Observer nav, smooth scroll, static export.
- **3D mode** (`/immersive`): an open-world 3D version of the same content.
  Toggle between modes with the `Normal | 3D` switch in the nav, or the
  `Explore in 3D` button on the hero. All copy and data are shared; only the
  presentation changes.

## Stack

- Next.js 15 (App Router), React 19, TypeScript (strict).
- Tailwind CSS v4 (`@tailwindcss/postcss`, no `tailwind.config`).
- shadcn/ui (New York) + Radix, `lucide-react`, `next-themes`.
- 3D: `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`
  (immersive route only; lazy-loaded, never on `/`).
- `react-pdf` for the resume viewer. Fira Code via `next/font/google`.
- Package manager: npm (`package-lock.json`).

## Commands

```bash
npm install        # install from lockfile
npm run dev        # dev server on http://localhost:3000
npm run build      # static export to out/
npm run lint       # ESLint
npm run typecheck  # tsc --noEmit
npm run check:interactions  # content coverage check
```

## Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Build

```bash
npm run build
```

Static files are generated in `out/`. Serve locally with `npx serve out`.

## Deployment

Deployed to GitHub Pages via `.github/workflows/deploy.yml` on push to `main`
only. Do not edit the workflow.

## Notes

- Static export with `basePath` `/portfolio` in production. Public asset URLs
  must be basePath-aware.
- Content is frozen: copy, links, data files and routes do not change between
  modes.

---

Built and maintained by **Ayoub Krimi**.
