# Portfolio — Summary

A clean, minimal, premium dark AI-developer portfolio for Advithiya Duddu. Built with
Vite + React + TypeScript, react-three-fiber/drei/three, framer-motion, gsap, lenis
(smooth scroll), and react-router-dom.

## Structure

**Home (`/`)** — single-flow scroll page, in order:

1. **Hero** (`src/sections/Hero.tsx` + `HeroCanvas.tsx`) — full-viewport hero. The one
   3D element on the site: an r3f `MeshDistortMaterial` icosahedron with mouse-reactive
   tilt/drift, idle rotation, moody violet/cyan point lighting, and a drifting particle
   field. Big name typography, a rotating role line, scroll-down cue. On touch devices
   (`useIsTouch`) the canvas is swapped for a lightweight static CSS gradient/grid.
2. **About** (`src/sections/About.tsx`) — short first-person intro (B.Tech CS(AI) @
   MAHE Bengaluru, ML Intern @ ISRO, pull toward AI safety/alignment/interpretability)
   plus a skills tag grid sourced from `src/data/resume.ts` (`skills`).
3. **Experience** (`src/sections/Experience.tsx`) — vertical timeline (ISRO, MITB AUV
   Team, Quinbay, AIExecute) with stagger scroll-reveal per item, real bullets from
   `resume.ts` (`experience`).
4. **Projects teaser** (`src/sections/ProjectsTeaser.tsx`) — 3 glass cards (Deepfake
   Detection, Aletheia, Aether) linking to `/projects` for full case studies.
5. **Publications strip** (`src/sections/PublicationsStrip.tsx`) — publications +
   honors, links to `/research`.
6. **Footer / contact** (`src/components/Footer.tsx`) — name, location, email/GitHub/
   LinkedIn/Medium links with magnetic-cursor hover.

**`/projects`** (`src/pages/Projects.tsx`) — full case studies (problem, approach,
pipeline, outcome, tech) for each project, same visual language as Home.

**`/research`** (`src/pages/Research.tsx`) — full publications table + an honest,
first-person note on the AI safety/alignment/interpretability direction.

## Removed

The previous build's gimmick sections were stripped entirely per client feedback
(client reference: redoyanulhaque.me — clean minimal 3D-hero dev portfolio, not a
cluttered gimmick showcase):

- Terminal section (`sections/Terminal.tsx`/`.css`)
- Desktop/OS draggable-window section (`sections/DesktopOS.tsx`/`.css`)
- 3D fig tree section (`sections/FigTree.tsx`/`.css`)
- Galton board / CLT widget (`sections/GaltonBoard.tsx`/`.css`)

The only 3D element kept is the Hero's distort-blob centerpiece.

## Shared system (unchanged)

- **Type**: Bricolage Grotesque / Unbounded (display) + JetBrains Mono (mono/body) —
  `src/index.css`.
- **Palette**: near-black background, violet/cyan accents — CSS custom properties in
  `src/index.css` (`--bg`, `--accent`, `--cyan`, `--gradient-text`, etc.).
- **Custom cursor** (`src/components/CustomCursor.tsx`) — dot + lagged ring, label
  morph on hover (`VIEW`/`OPEN`/`DRAG`), hidden on touch via `useIsTouch`.
- **Reveal** (`src/components/Reveal.tsx`) — shared framer-motion scroll-reveal
  wrapper used across all sections/pages.
- **SmoothScroll** (`src/components/SmoothScroll.tsx`) — lenis-based smooth scroll,
  wraps Home's `<main>`.
- **Data**: all real content (profile, experience, projects, publications, honors,
  skills) lives in `src/data/resume.ts` — nothing on the page is fabricated.

## Build

```
npm run build   # tsc -b && vite build
```
