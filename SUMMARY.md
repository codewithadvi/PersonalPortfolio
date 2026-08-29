# Portfolio — Single-Page Consolidated Flow + Circuit City

The site is now a single consolidated page at `/` (no more `/projects` or
`/research` routes) built in **React + TypeScript + Tailwind CSS +
framer-motion**, with the original vanilla-Three.js "Neural Circuit Board
City" scene kept intact in a bounded section, its 5 nav nodes now
smooth-scrolling to in-page sections instead of routing to deleted pages.

## 2026-08-30 consolidation pass

- **Removed** the `projects`/`research` nav tabs (`src/components/Nav.tsx`),
  the `/projects` and `/research` routes (`src/App.tsx`), and deleted
  `src/pages/Projects.tsx` and `src/pages/Research.tsx` outright. The AI
  safety/alignment/mech-interp framing text from the old Research page was
  preserved verbatim in a new "Research Interests" block.
- **Removed** the Tech Stack section entirely — deleted
  `src/components/TechStack.tsx` and its usage in `src/pages/Home.tsx`.
- **Added `src/components/Honors.tsx`** — an Honors & Awards grid (SIH
  ISRO 1st place, Google Cloud Gen AI Exchange Hackathon, HackSky/Kaspersky,
  all from `resume.ts`'s `honors`), plus the folded-in Research Interests
  block, styled to match the Work carousel's card language.
- **Rebuilt `src/components/Writings.tsx`**: the circuit-city 3D scene is
  untouched, but its node clicks now `scrollIntoView` to real page sections
  (`#hero`, `#work`, `#research-interests`, `#blog-posts`, `#experience`)
  instead of `useNavigate`-ing to deleted routes. Below the scene, a real
  grid of the 6 actual Medium posts (title, date, description, tag chips,
  opens the real Medium URL in a new tab) replaced the old placeholder
  "check my Medium" invitation cards — sourced from `resume.ts`'s new
  `blogPosts`.
- **Extended `src/components/Work.tsx`**: the 3 curated case-study cards
  (Deepfake Detection, Aletheia, Aether) remain the large featured cards;
  14 additional public GitHub repos (from `resume.ts`'s new `githubRepos`)
  were appended as smaller compact cards (name, description, language, live
  demo link where one exists) in the same horizontal carousel, ending with a
  "See all repos on GitHub →" CTA card linking to
  `https://github.com/codewithadvi`, replacing the old `/projects` link.
- **Verified contact links**: LinkedIn corrected to
  `https://www.linkedin.com/in/advithiya-duddu/` in `resume.ts` (was missing
  `www.` and trailing slash); GitHub was already
  `https://github.com/codewithadvi`. Both `Footer.tsx` and `Writings.tsx`'s
  About panel read these from `resume.ts`, so no further changes needed
  there.

The sections below describing the original build (Hero → Experience → Work
→ Writings → Footer flow, cursor, loading intro, GSAP timeline, etc.) still
apply except where superseded above.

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

## Reference-site port (redoyanulhaque.me structure/interaction patterns)

A fresh clone of the reference site (`ref-portfolio`) was read section-by-section
and its **structural/animation techniques** — not its content — were ported
into this repo, using only real data from `src/data/resume.ts`:

1. **Loading intro** (`src/components/Loading.tsx`, wired in `src/App.tsx`) —
   ports the reference's `Loading.tsx` + `LoadingProvider.tsx` "LOADING XX%"
   signature moment: a randomized percentage counter, a marquee strip, and a
   progress bar, fading out into the hero. Simplified to local component
   state instead of a full context provider (not needed at our scope), and
   skipped under 768px width exactly like the reference does.
2. **Cursor** — `src/components/CustomCursor.tsx` was already a dot + lerped,
   magnetizing ring (same technique as reference `Cursor.tsx`'s
   `mousePos`/`cursorPos` lerp-toward-target loop and hover-triggered
   `data-cursor` style state); left as-is, confirmed equivalent.
3. **Hero rhythm** — added `src/components/SocialRail.tsx`, a fixed
   left-edge vertical icon rail (LinkedIn/GitHub/Medium from `resume.ts`),
   echoing the reference's `icons-section` beside its `Landing.tsx`. Existing
   `Nav.tsx` already carries the top bar (mark / route links / "say hi"
   mailto CTA) in the same rhythm as the reference `Navbar.tsx`.
4. **3D centerpiece** — no `.glb` asset is available, so `Hero.tsx`'s
   `@react-three/fiber` particle field remains the procedural centerpiece.
   It already implements the same *technique* as the reference's
   `Character/Scene.tsx` + `mouseUtils.ts`: continuous idle motion each
   frame (`useFrame`) plus pointer-driven rotation/tilt
   (`pointer.x`/`pointer.y` drive `rotation.y`/`rotation.x`). A real `.glb`
   character can be dropped in later the same way `OracleFigure.js` was
   built procedurally in `src/three/` — swap `ParticleField` for a loaded
   `useGLTF` mesh and reuse the same pointer-driven rotation lines.
5. **Experience timeline** — `src/components/Experience.tsx` was rebuilt to
   match `Career.tsx` + `utils/GsapScroll.ts`'s `setAllTimeline()` exactly:
   a vertical line (`.exp-line`) that draws top-to-bottom via
   `scaleY: 0 → 1` scrubbed to scroll position, each entry (`.exp-row`)
   alternating slide-in direction (even rows from the left, odd from the
   right), and tag pills (`.exp-tag`) staggering in after each row lands —
   all via `gsap` + `ScrollTrigger` inside a `gsap.context` for clean
   teardown.
6. **Work/Projects section** — compared against reference `Work.tsx` /
   `WorkImage.tsx`: our existing horizontal-scroll track, `0N` index
   numbering, category tag, "Tools and features" label, and "See All Works"
   CTA card already matched the reference's card anatomy; the heading was
   switched from a `framer-motion` fade to the shared GSAP split-reveal
   (`.split-reveal`) for consistency with the rest of the page.
7. **Tech stack section** — new `src/components/TechStack.tsx`, added to
   `Home.tsx` between Work and Writings. Structurally mirrors the reference
   `TechStackNew.tsx` grouped-grid/hover-lift pattern, using real skill
   categories from `resume.ts` (`languages`, `ml`, `nlp`, `agents`,
   `vision`, `infra`, `robotics`) instead of a devicon pyramid we have no
   asset set for.
8. **GSAP ScrollTrigger + text-splitting** — ported the reference's
   `utils/textSplitter.ts` verbatim as `src/utils/textSplitter.ts` (a plain
   chars/words/lines splitter — GSAP's real `SplitText` is a paid Club
   GreenSock plugin we don't have a license for, so this open equivalent is
   used everywhere, same as the reference does). A new
   `src/hooks/useSplitReveal.ts` reproduces the reference's
   `utils/splitText.ts` char-reveal-on-scroll technique (`ScrollTrigger`
   `start: 'top 85%'`, `toggleActions: 'play none none reverse'`, blur+y
   fade-in, per-char stagger) and is applied to every `.split-reveal`
   heading in `Home.tsx` (Experience, Tech Stack). `Experience.tsx`'s line
   draw and `Work.tsx`'s existing scroll interactions were left as scoped
   local `gsap.context`/manual scroll handlers rather than folded into the
   generic hook, matching how the reference keeps `Career`/`Work` timelines
   separate from its generic `splitText.ts`.
9. **Circuit-city Writings section** — left untouched per instructions;
   only verified its section spacing still reads consistently against the
   newly GSAP-driven sections above and below it.
10. **Dependencies** — no new packages were required. `gsap` (with
    `ScrollTrigger`, both free) and `@react-three/fiber`/`drei` were already
    installed; nothing in the reference's `package.json` beyond those (and
    the paid `SplitText`, deliberately not installed) was needed.

### What matches the reference vs. what's an adaptation
- **Matches the technique closely**: cursor lerp/magnetize, loading
  percentage-counter intro, timeline line-draw + alternating slide +
  staggered tags, GSAP ScrollTrigger char-split heading reveals, Work card
  anatomy, left social rail.
- **Deliberate adaptations**: no real `.glb` character model (procedural
  particle field instead, same pointer-reactive technique); our own
  cyan/purple/pink accent palette (already established, not the reference's
  colors); tech stack is a grouped-by-category list from real skills rather
  than a 44-logo devicon pyramid; loading screen uses local component state
  instead of a full React context provider (same visual/timing behavior,
  less ceremony for our simpler needs); Lenis smooth-scroll was not added —
  native `scroll-behavior: smooth` was kept to avoid destabilizing the
  existing vanilla-Three.js Writings scene's scroll-position assumptions.

## Running it

```
npm install
npm run dev      # local dev server
npm run build    # tsc -b && vite build
npm run preview  # preview the production build
```
