# Advithiya Duddu — Portfolio

A bespoke, dark, restrained-palette portfolio built with Vite + React + TypeScript.

## Run it

```bash
npm install
npm run dev      # local dev server
npm run build    # production build (tsc -b && vite build)
npm run preview  # preview the production build
```

## What's here

Routes (react-router-dom): `/` (single-page scroll experience), `/projects` (case studies), `/research` (publications + AI safety direction).

Palette / type: near-black background (#0b0a08), warm off-white text, one amber accent (#e8a33d) plus a muted teal for secondary emphasis. JetBrains Mono for terminal/code/UI chrome, Space Grotesk for display headings, Instrument Serif (italic) for the one literary quote.

Home page sections (src/sections/):
1. Hero.tsx + HeroCanvas.tsx — full-viewport react-three-fiber particle field with mouse-reactive drift; falls back to a static CSS gradient/grid on touch devices.
2. Terminal.tsx — hand-built interactive terminal: ASCII "AD" banner animates in on mount, typeable input with command history (up/down arrows), supports help, whoami, skills, education, experience, experience <company>, contact, sudo hire-me, clear.
3. DesktopOS.tsx — experience entries (ISRO, MITB AUV, Quinbay, AIExecute) as desktop icons; click/double-click opens a framer-motion draggable, closable window with full bullet detail, plus a taskbar of open windows.
4. GaltonBoard.tsx — canvas Galton board / bean machine: balls bounce randomly through pegs and collect into a live histogram converging toward a bell curve. Slider for balls-per-drop, drop/reset buttons.
5. FigTree.tsx — hand-drawn SVG fig tree (Sylvia Plath's The Bell Jar metaphor). Each fig is a project or research direction; two smaller "withering" figs represent paths not taken. Hover swells + labels a fig, click opens a detail panel linking to /projects or /research.
6. PublicationsStrip.tsx — publications/honors teaser strip linking into the dedicated pages, then a shared Footer.

Global chrome: CustomCursor.tsx (dot + lagging ring that magnetizes/grows near interactive elements, hidden on touch via (pointer: coarse)), Nav.tsx, SmoothScroll.tsx (Lenis, disabled on touch devices), Reveal.tsx (framer-motion scroll-reveal wrapper), page-transition fades in App.tsx.

Data: all resume content lives in src/data/resume.ts as a single typed source of truth consumed by every section/page — no placeholder content anywhere.

Responsiveness: layout is fluid via CSS grid/flex + clamp(); heavy 3D hero degrades to CSS on touch/coarse-pointer devices; terminal, desktop windows, and Galton board are all usable on mobile.

## Structure

```
src/
  data/resume.ts        content
  hooks/useIsTouch.ts
  components/            CustomCursor, Nav, Footer, SmoothScroll, Reveal
  sections/               Hero(+Canvas), Terminal, DesktopOS, GaltonBoard, FigTree, PublicationsStrip
  pages/                  Home, Projects, Research
```
