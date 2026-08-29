# Portfolio — Clean Main Flow + Circuit City

The home page (`/`) is now a conventional, scroll-based portfolio flow built
in **React + TypeScript + Tailwind CSS + framer-motion**, with the original
vanilla-Three.js "Neural Circuit Board City" scene kept intact but relocated
into a bounded section near the bottom instead of being the entire landing
page. `/projects` and `/research` remain separate routed pages, each with
their own lighter vanilla-Three.js scene, unchanged in structure.

## Main flow (`/`) — `src/pages/Home.tsx`

**Hero → Experience → Projects → Writings → Footer**, assembled in
`src/pages/Home.tsx`:

1. **`src/components/Hero.tsx`** — full-viewport hero. A lightweight
   `@react-three/fiber` `<Canvas>` renders ~1000 additive-blended points
   whose position drifts and color hue-shifts (cyan -> purple -> pink) each
   frame based on `useFrame` + pointer position; this is a distinct, simpler
   3D treatment from the circuit city (no `OracleFigure`/`CircuitNodes`
   reuse). Foreground: "Hello, I'm Advithiya Duddu" plus an honest subtitle —
   ML engineer in production, "currently pulled toward AI safety and
   mechanistic interpretability... not yet a finished title" — framed from
   `src/data/resume.ts`'s own `figs`/`roles` language rather than overclaiming.
2. **`src/components/Experience.tsx`** — vertical list from `resume.ts`
   (ISRO, MITB AUV Team, Quinbay, AIExecute), year range left-aligned, bold
   role/company, 1–2 sentence summary, tech pills, staggered
   `whileInView` fade-up via framer-motion.
3. **`src/components/Projects.tsx`** — 3-card grid (Deepfake Detection,
   Aletheia, Aether) in the redoyanulhaque.me style: large muted index
   number, category tag, tech pills, and a cursor-tracked radial-gradient
   spotlight (CSS custom properties `--mx`/`--my` set on `mousemove`,
   consumed by a `radial-gradient(... at var(--mx) var(--my) ...)` overlay).
   Cards route to `/projects` for full case-study depth.
4. **`src/components/Writings.tsx`** — the existing `src/three/` engine
   (`SceneHome`, unchanged) mounted into a contained, rounded-corner section
   (`h-[85vh]`) rather than the full page. `Experience.js` was updated to
   size its renderer/camera/composer/CSS2D layer against the canvas's
   **parent container** (via `ResizeObserver`), falling back to
   `window.innerWidth/innerHeight` when there's no container — so the exact
   same scene class now works both full-viewport and boxed, with no change
   to its visual design, materials, bloom, or animation. `CircuitNodes`
   clicks: `home` re-centers/scrolls to the top of the page, `projects` /
   `research` route out via `react-router`, `writings` / `about` open the
   existing `HoloPanel` overlays. Konami-code ASCII terminal, oracle
   eye-click rainbow mode, particle bursts, bloom, and the palette are all
   preserved verbatim from `src/three/*`.
5. **`src/components/Footer.tsx`** — email / LinkedIn / GitHub / Medium
   links from `resume.ts`.

## Custom cursor

`src/components/CustomCursor.tsx` was rebuilt to spec: a small dot
(`.cursor-dot`) tracks the pointer 1:1, a larger translucent ring
(`.cursor-ring`) lerps toward it each frame and "magnetizes" — snapping its
target to the center of whatever `a`/`button`/`.cursor-hover` element is
under the pointer — while both scale/recolor on hover. System cursor is
hidden via `document.documentElement.style.cursor = 'none'`. Disabled on
touch devices (`useIsTouch`).

## Styling

Tailwind v4 was installed and wired via `@tailwindcss/postcss` +
`postcss.config.js`, with `@import "tailwindcss";` at the top of
`src/index.css` and a small `tailwind.config.js` exposing the existing
palette (`bg`/`cyan`/`pink`/`purple`/`amber`/`ink`/`dim`) and font stacks as
Tailwind theme tokens. `html { scroll-behavior: smooth }` gives the new
single-page scroll flow smooth in-page navigation without reintroducing
Lenis. The old full-bleed `body { overflow: hidden }` was removed so the
main flow can scroll normally; `/projects` and `/research` still render
full-viewport fixed canvases and are unaffected.

`@react-three/fiber` and `@react-three/drei` were reinstalled (removed in a
prior pass) — used **only** by `Hero.tsx`'s particle field; every other 3D
surface is still the original vanilla-Three.js engine.

## Routing (`src/App.tsx`)

- **`/`** → `Home.tsx`: Hero → Experience → Projects → Writings → Footer.
- **`/projects`** → unchanged `SceneProjects` scene + holographic detail
  panels, light-touch only (already themed with the shared CSS palette).
- **`/research`** → unchanged `ResearchViz` grid + research-context panel.

`CustomCursor` wraps the whole app (skipped on touch); `GlobalFX` (grain,
vignette, Konami terminal, "help" overlay) is unchanged and still global.

## Content

All copy (experience, projects, tech stacks, contact links, positioning
language) is sourced from `src/data/resume.ts` — nothing here fabricates
titles, metrics, or credentials.

## Running it

```
npm install
npm run dev      # local dev server
npm run build    # tsc -b && vite build
npm run preview  # preview the production build
```
