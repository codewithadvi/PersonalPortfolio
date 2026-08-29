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

Palette / type: near-black background (#0a0a10), warm off-white text, a bold violet + cyan duotone accent (#8b5cf6/#a78bfa electric violet, #22d3ee cyan) used deliberately with glows, gradient text and borders. Headings use 'Bricolage Grotesque' / 'Unbounded' (loaded from Google Fonts) for dramatic size/weight contrast; UI/code chrome stays on JetBrains Mono; Instrument Serif (italic) remains for the one literary quote. A slow ambient gradient wash drifts behind the whole page (`body::before`, `bg-drift` keyframes) for continuous background motion.

Home page sections (src/sections/):
1. Hero.tsx + HeroCanvas.tsx — react-three-fiber hero centerpiece: an icosahedron with drei's `MeshDistortMaterial` that tilts/rotates toward the cursor (lerped in useFrame) under two colored point lights (violet + cyan), plus a drifting particle field that idles even without input; falls back to a static CSS gradient/grid on touch devices.
2. Terminal.tsx — hand-built interactive terminal: ASCII "AD" banner animates in on mount, typeable input with command history (up/down arrows), supports help, whoami, skills, education, experience, experience <company>, contact, `clt` (renders the compact Galton-board/CLT widget inline), sudo hire-me, clear.
3. DesktopOS.tsx — experience entries (ISRO, MITB AUV, Quinbay, AIExecute) as desktop icons; click/double-click opens a framer-motion draggable, closable window with full bullet detail, plus a taskbar of open windows.
4. FigTree.tsx — rebuilt as an actual 3D scene (react-three-fiber + OrbitControls): a hand-authored trunk + ~10 branch segments (cylinder meshes with varying angle/length/radius) carrying glowing emissive-sphere "figs" at the tips. Drag-rotatable with damping and a slow auto-rotate when idle; hovering a fig scales it up and shows a floating drei `<Html>` label, click opens the existing detail panel (Sylvia Plath / Bell Jar metaphor copy unchanged). Two figs ("PhD, maybe someday", "the startup I didn't start") render smaller/desaturated as withering paths-not-taken.
5. PublicationsStrip.tsx — publications/honors teaser strip linking into the dedicated pages, then a shared Footer.

GaltonBoard.tsx is no longer a standalone section — client feedback said the CLT was meant as "I like the theorem," not a whole section. It's now a ~300×180px compact widget embedded inline in the terminal, surfaced only when a visitor runs the `clt` command.

Global chrome: CustomCursor.tsx — small solid dot that tracks instantly + a larger outline ring that trails with lerp lag, `mix-blend-mode: difference`, and morphs (grows, shows a VIEW/OPEN/DRAG label) over interactive zones (data-cursor-drag / data-cursor-open hooks added to the fig-tree canvas and detail links); hidden on touch via (pointer: coarse). Nav.tsx, SmoothScroll.tsx (Lenis, disabled on touch devices), Reveal.tsx (framer-motion scroll-reveal wrapper), page-transition fades in App.tsx.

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
