# Design Brief

## Goal

Make the portfolio UI/UX **unique and memorable** for recruiters and engineering
managers who skim quickly, using Three.js 3D and animation where they add value.
Make it look excellent. Keep the stack and framework.

## Hard constraints

### Content freeze

- Every word of copy, link, date, project, the resume PDF and the SEO metadata
  stays exactly as it is.
- **No new visible text** either: no new labels, numbers, terminal prompts,
  placeholders or aria copy. New decorative elements are `aria-hidden` (or CSS
  pseudo-elements). Existing labels, alt text and aria-labels stay as they are.
- Do not edit: `src/data/*`, `src/types/*`, `documents/resume.tex`, `public/resume.pdf`,
  metadata in `src/app/layout.tsx`, `.github/workflows/deploy.yml`.
- Do not delete any content or asset. Removing an asset (e.g. a GIF) is only a
  proposal in `PLAN.md`, awaiting approval.
- Allowed: layout, typography, color, spacing, component structure, motion, and how
  existing images, GIFs and logos are presented.

### Must survive (ids, labels, links)

- Home section ids: `#hero-section`, `#about-section`, `#experience-section`,
  `#education-section`, `#projects-section`, `#skills-section`, `#resume-section`,
  `#contact-section`; IntersectionObserver active-nav behavior.
- Nav labels: Home, About, Experience, Education, Projects, Skills, Resume, Contact.
- Routes: `/`, `/projects/posify`; links to the case study from Education
  ("View POSIFY Case Study") and Projects ("View Case Study").
- Hero: "View Projects" → `#projects-section`; "Contact Me" → `#contact-section`.
- Projects: Source / Live Demo links per project; Show All Projects / Show Less toggle
  (4 featured first, then 7).
- Education/Experience links: `https://asteroidea.co/`, education skills chips.
- Resume: inline `PDFViewer`, "Download PDF" → `resume.pdf` with download name
  `Ayoub_Krimi_Resume.pdf`.
- Contact: `mailto:ayoub.krimi14@gmail.com`, `https://github.com/AyKrimino`,
  `https://linkedin.com/in/ayoub-krimi`.
- Case study: Back to Projects (`/#projects-section`), Get in Touch
  (`/#contact-section`), screenshot lightbox, video block, Report & Presentations tabs
  with PDF viewers and download buttons.
- Controls: ThemeToggle (aria-label "Toggle dark mode"), mobile nav trigger
  (aria-label "Open navigation"), PDF toolbar labels, level dots aria-labels.
- Metadata in `layout.tsx` frozen (title, description, keywords, openGraph, icons).

### Technical

- WebGL only in client components, loaded with `next/dynamic` + `ssr: false`, behind
  a static placeholder so first paint and LCP are the real content.
- Must work with static export and basePath `/portfolio` (all asset URLs basePath-aware).
- Procedural geometry/shaders preferred; new assets ≤ ~500 KB, compressed, basePath-aware.
- Perf: DPR cap 2; pause render loop when canvas is offscreen or tab hidden; one Canvas;
  dispose resources; lower quality on mobile/low-end; target 60fps on a mid-range phone.
  Report bundle size before/after.
- A11y: honor `prefers-reduced-motion` (static fallback); WebGL-unavailable fallback;
  canvas decorative (`aria-hidden`); keyboard navigation and visible focus states;
  WCAG AA contrast in both themes; no scroll hijacking.
- Responsive from 360 px to 1920 px.
- Preferred libs: `three`, `@react-three/fiber` v9, `@react-three/drei`, `motion` or
  GSAP. Justify every new dependency in `DECISIONS.md`. Ask before adding more than 3.

### Design direction rules

- Theme: "living system topology" (backend / distributed-systems identity).
- Monospace, terminal-flavored voice (Fira Code stays).
- Restrained palette: dark base + **one** accent; light theme must also work.
- Avoid: purple/blue gradients, glassmorphism everywhere, emoji, generic template look.
- Clarity beats spectacle: 3D never blocks reading or navigation.

## Assets in use (do not delete)

- 10 gopher SVGs in hero marquee (`gamer`, `gotham`, `lifting-1TB`,
  `power-to-the-linux`, `standing`, `surfing-js`, `vim-go`, `witch-learning`,
  `with-C-book`, `zorro`).
- Tech logos in hero marquee (`golang-logo`, `typescript-logo`, `reactjs-logo`,
  `nextjs-logo`, `docker-logo`, `postgres-logo`, `redis-logo`, `python-logo`,
  `linux-logo`, `github-logo`, `git-logo`, `neovim-logo`).
- Skill logos in `public/` (referenced by `skills.ts`), experience tech logos.
- `theprimeagen.gif` (About), `demo.gif` (Contact).
- Posify media: `screenshot-1..3.png`, `gitlab-activity.png`, `report.pdf`,
  `defense-presentation.pdf`, `asteroidea-presentation.pdf`.

## Baseline for the content-freeze check

`docs/ai/baseline/` holds Phase 0 snapshots from the live site and the static export:

- `live-desktop.png`, `live-desktop-full.png`, `live-mobile.png`,
  `live-posify-desktop.png` — live site screenshots (1440 and 390 wide).
- `index-text.txt`, `posify-text.txt` — text extracted from `out/*.html` (SSR HTML).
- `live-text-desktop.txt`, `live-text-mobile.txt`, `live-text-posify.txt` — text from
  the live rendered pages (includes client-rendered text).
- "Show All Projects" adds 3 projects (`resume-generator`, `classic-php-store`,
  `donation-system`) to the DOM; the text of those exists in `src/data/projects.ts`.

After every slice, extract visible text from the new build/live page and diff against
the baseline. The only acceptable differences are none (or, if a runtime difference
like whitespace/line breaks appears in `innerText`, whitespace-only and documented).
