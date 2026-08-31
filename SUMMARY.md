## 2026-08-31 pass 6 — replaced washed-out LiquidEther fluid sim with reliable gold cursor ripples; replaced "LOADING XX%" screen with a 3D wormhole intro

Client feedback: the LiquidEther/RippleDistortion hand-rolled WebGL fluid
sims kept washing out / rendering invisibly across multiple prior passes,
and the plain "LOADING XX%" percentage screen was disliked outright in
favor of "something that looks amazingly cool like a 3D wormhole." Per
explicit client direction, both hand-rolled raw-WebGL/`ogl` approaches were
abandoned rather than further hand-debugged, in favor of the already-proven
`@react-three/fiber` rendering path used elsewhere in this codebase.

- **New `src/components/CursorRipples.tsx`** — sitewide cursor-reactive
  background, mounted via `SiteBackground.tsx` in place of `LiquidEther`.
  Renders a full-viewport `@react-three/fiber` orthographic `<Canvas>` with
  a reusable pool of 28 flat `RingGeometry` meshes ("ripple pool"). A
  `window`-level `pointermove` listener (so `pointer-events: none` on the
  mounting wrapper doesn't break tracking, same pattern as before) converts
  cursor position to NDC and, throttled to ~45ms, claims the next pool slot
  round-robin and repositions/resets it to spawn an expanding ring at the
  cursor. Each active ring's `useFrame` loop eases its scale from 0.2 → ~14
  and fades its opacity from 0.9 → 0 over ~0.85s (randomized ±). Rings use
  `THREE.AdditiveBlending` and cycle through the site's actual gold/amber
  tokens (`#ffb020` / `#ff6b35` / `#ffd580`, matching `--cyan`/`--pink`/
  `--amber` in `src/index.css`) at high opacity — deliberately erring toward
  "clearly visible" per the client's repeated washed-out complaints, not
  subtle. A few ambient ripples auto-spawn at random screen positions every
  ~2.2-3.4s so the background has motion even when the cursor is idle. This
  simple mesh-pool approach (vs. a per-particle field or another fluid
  simulation) was chosen specifically for robustness/guaranteed visibility
  after two prior fluid-sim attempts failed.
- **`SiteBackground.tsx` now mounts `CursorRipples`** instead of
  `LiquidEther`, at the same fixed/full-viewport/`z-0`/`pointer-events:none`
  App-root mount point, still gated off (falling back to a static gradient)
  for touch devices and `prefers-reduced-motion`, per the existing
  `useIsTouch` pattern.
- **Removed dead files**: `LiquidEther.tsx`/`.css` and
  `RippleDistortion.tsx`/`.css` deleted outright (confirmed unreferenced
  anywhere else in `src/`) rather than left as unused dead code, since both
  were fully superseded and not worth preserving for future debugging.
- **Section background transparency verified unchanged**: `Terminal.tsx`,
  `Experience.tsx`, `Work.tsx`, `Writings.tsx`, `Honors.tsx`, `Footer.tsx`
  all still use their translucent `bg-bg/NN` classes (`/45`, `/40`, `/35`,
  `/40`, `/40`, `/45` respectively) from the prior pass — confirmed via
  grep, nothing had reverted — so the new ripple background reads through
  every section, not just the Hero.
- **New `src/components/WormholeIntro.tsx`** replaces
  `src/components/Loading.tsx` (deleted; no longer referenced anywhere) as
  the app's intro screen, swapped into `src/App.tsx` in the same
  `isLoading` gate (`{isLoading && <WormholeIntro onDone={...} />}`) that
  previously rendered `<Loading onDone={...} />`, preserving the same
  mount/reveal mechanism for the rest of the app. Built as a `@react-three/
  fiber` scene: ~26 gold/amber `TorusGeometry` rings spaced along -Z,
  additively blended and slowly counter-rotating as a group, recycled
  forward past the camera each frame (classic infinite-tunnel loop) plus a
  700-point additive starfield that streaks radially outward and forward
  from center for a "warp speed" layer; the camera itself creeps forward in
  Z and rolls slightly for the sensation of flying into the tunnel. Runs
  for ~2.2s, then `framer-motion`'s `AnimatePresence` crossfades/zooms the
  whole overlay out (opacity → 0, scale → 1.4) to reveal the real page
  underneath, calling `onDone()` after the exit transition completes.
  Respects `prefers-reduced-motion`: skips the Canvas/3D animation entirely
  and does a quick ~0.3-0.55s fade over a static radial-gradient fallback
  instead. New CSS in `src/index.css` (`.wormhole-intro` and children)
  replaces the old `.loading-screen`/`.loading-marquee`/`.loading-count`/
  `.loading-bar` rules, which were removed as dead since `Loading.tsx` no
  longer exists.
- **Verified with a real build**: `npm run build` (`tsc -b && vite build`)
  passes clean with zero TypeScript errors after all of the above changes.

## 2026-08-30 pass 5 — static gold ASCII text, "Hi, I'm Advithiya Duddu" greeting, sitewide LiquidEther fluid background

- **ASCII text is now single fixed gold, no more color-cycling.**
  `src/components/AsciiText.tsx`'s `AsciiFilter`/`CanvAscii.updateRotation()`
  used to compute an angle from mouse position and apply a CSS
  `hue-rotate(${deg}deg)` filter to the `<pre>` every frame — removed
  entirely. The `<pre>` now renders purely in the single fixed gold defined
  in `AsciiText.css` (`color: #ffb020; text-shadow: 0 0 18px rgba(255,176,32,0.35)`),
  unchanged and un-filtered at all times.
- **Rotation/wave toned way down, not removed.** Per "keep it so it doesn't
  flip so it's hard to read but still reactive": `updateRotation()`'s
  mouse-driven mesh tilt range cut from `±0.4` rad to `±0.05` rad and its
  lerp speed slowed from `0.06` to `0.02`, so any tilt reads as a faint
  parallax rather than a flip. The vertex shader's sine/cosine wave
  displacement amplitudes were cut ~90% (`0.15 → 0.015`, `0.06 → 0.006`).
  Net effect: the text reads as static/stable at a glance, with only a
  barely-perceptible reactive shimmer/tilt remaining.
- **Greeting text updated.** `CanvasTxt` (in `AsciiText.tsx`) now supports
  multi-line input via literal `"\n"` in the `text` prop (splits into lines,
  sizes the canvas to the widest line × line count, centers each line).
  `Hero.tsx` now passes `"HI, I'M\nADVITHIYA DUDDU"` (two lines) to
  `AsciiText`, and the touch-device fallback `<h1>` was updated to
  "Hi, I'm / Advithiya Duddu" to match. The ASCII container height was
  increased (`180px/220px/260px → 220px/260px/300px` across breakpoints) to
  fit the extra line without cropping, using the existing
  `fitPlaneToView()` contain-fit logic unchanged (it already re-derives
  plane size from the canvas's actual text aspect ratio, so it adapted to
  the new two-line aspect without further changes).
- **New `src/components/LiquidEther.tsx` + `.css`** — a faithful TypeScript
  port of the client-pasted real WebGL fluid-simulation background (built
  directly on `three`, which was already a direct `package.json`
  dependency). Ported pipeline: `Common` (renderer/clock/sizing),
  `MouseClass` (pointer tracking, listeners on
  `container.ownerDocument.defaultView`, i.e. effectively `window` — not
  the container element), `AutoDriver` (idle auto-animation with
  ramp/resume timing), and the shader pass chain — Advection (with BFECC),
  External Force (mouse impulse), Viscous diffusion, Divergence, Poisson
  pressure solve, Pressure-gradient subtraction — composited through an
  `Output` pass that samples a `THREE.DataTexture` color-ramp palette built
  from a `colors` array. Recolored from the client's pasted purple/pink
  example (`#5227FF`/`#FF9FFC`/`#B497CF`) to the site's actual gold tokens:
  `['#ffb020', '#ff6b35', '#ffd580']` (`--cyan`/`--pink`/`--amber` from
  `src/index.css` and `tailwind.config.js`). Gated by `IntersectionObserver`
  (pauses when off-screen) and `ResizeObserver` (resizes FBOs on container
  resize), with full dispose-on-unmount cleanup.
- **`SiteBackground.tsx` now mounts `LiquidEther` instead of
  `RippleDistortion`** at the same fixed, full-viewport, `z-0`,
  `pointer-events: none` App-root mount point as before —
  `pointer-events: none` remains safe because `MouseClass.init()`'s
  listeners are window-scoped, confirmed by reading the ported code, so
  page content above the background stays fully clickable/scrollable.
  Touch devices and `prefers-reduced-motion` users skip the WebGL mount
  entirely and get a simple static two-blob CSS radial-gradient instead
  (this is a heavier, continuously-running simulation than the previous
  ripple effect, so these guards matter more here). `RippleDistortion.tsx`/
  `.css` are left in the repo, now unused, in case a lighter effect is
  wanted again later.
- **Perf tuning for a sitewide continuous instance:** `resolution: 0.4`,
  `iterationsViscous: 20`, `iterationsPoisson: 20` (down from the
  reference's heavier `32`), `mouseForce: 14`, `cursorSize: 90`,
  `isViscous: true` (kept for the ink-like trail look), `autoDemo: true`
  with a gentle `autoSpeed: 0.35` / `autoIntensity: 1.6` so the background
  has ambient life even without cursor movement.
- Verified with `npm run build` (`tsc -b && vite build`) — clean TypeScript
  compile, production bundle built successfully.

## 2026-08-30 pass 4 — real Three.js ASCII hero, client photo, sitewide gold ripple background

- **Hero IS the ASCII art now.** Deleted `src/components/AsciiHero.tsx` (the
  old hand-built block-letter `<pre>` ASCII greeting stacked as its own
  section below Hero) and its usage in `src/pages/Home.tsx`. Rewrote
  `src/components/Hero.tsx` so the full-viewport landing section's primary
  content *is* the ASCII text art — no separate "Hi, I'm Advithiya Duddu"
  block stacked above/below a distinct ASCII section anymore.
- **New `src/components/AsciiText.tsx` + `AsciiText.css`** — a real
  Three.js canvas-to-ASCII renderer (not pre-formatted strings): a
  `CanvasTxt` class draws the text to an offscreen canvas (IBM Plex Mono,
  added via the Google Fonts `<link>` in `index.html`), a `CanvAscii` class
  builds a `THREE.PerspectiveCamera`/`Scene`, a `PlaneGeometry(_, _, 36, 36)`
  textured with a `THREE.CanvasTexture` of that canvas, and a
  `THREE.ShaderMaterial` whose vertex shader applies sine/cosine wave
  displacement driven by `uTime` (gated by `uEnableWaves`) and whose
  fragment shader does a chromatic-aberration-style RGB channel offset
  sample. An `AsciiFilter` class renders the WebGL scene to a hidden
  canvas, reads back pixel luminance via `getImageData`, maps it onto the
  charset `' .'\`^",:;Il!i~+_-?][}{1)(|/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$'`,
  and writes the ASCII grid into a `<pre>` overlay. Mouse movement (tracked
  via `window` pointermove) drives both mesh rotation and a `hue-rotate()`
  CSS filter on the `<pre>` based on angle-from-center. Lazy-inits only
  when visible (`IntersectionObserver`) and resizes via `ResizeObserver`,
  with full dispose-on-unmount cleanup. Props: `text`, `asciiFontSize`
  (default 8), `textFontSize` (default 200), `textColor` (default
  `#fdf9f3`), `planeBaseHeight` (default 8), `enableWaves` (default true).
  The `<pre>`'s gradient text-fill (`AsciiText.css`) uses
  `mix-blend-mode: difference` with a radial gradient recolored to the
  site's existing gold tokens — `#ffb020 → #ff6b35 → #ffd580` (`--cyan`,
  `--pink`, `--amber`) — instead of the client-pasted pink/coral/yellow
  reference values, to stay consistent with the site's gold/orange palette.
  `prefers-reduced-motion` disables `enableWaves`.
- **Real photo placed in the Hero.** `Hero.tsx` now renders a two-column
  layout on desktop (stacked on mobile): the `AsciiText` "ADVITHIYA DUDDU"
  greeting on one side, and the client's real photo —
  `public/img/advithiya.png`, referenced at runtime as `/img/advithiya.png`
  — framed in a rounded, bordered, gold-glow card on the other, plus the
  location subtitle and the "View experience"/"Get in touch" CTAs kept
  underneath the ASCII/CTA column. Touch devices fall back to a static
  gold gradient-text heading (no WebGL/canvas readback cost) via the
  existing `useIsTouch` hook.
- **Sitewide gold ripple background.** New `src/components/SiteBackground.tsx`
  mounts a single `RippleDistortion` instance once at the `App.tsx` root,
  in a `position: fixed; inset: 0; z-index: 0; pointer-events: none` layer
  behind `<Home />` (wrapped in `position: relative; z-index: 10`), so the
  gold ripple is visible sitewide, in the gaps around/behind every section,
  not just within the old Hero-local mount (which has been removed — one
  `ogl` WebGL context is used for the whole site rather than two). Removed
  `bg-bg` from `Home.tsx`'s root wrapper and from `Hero.tsx`'s section so
  the ripple shows through in the hero; other sections keep their existing
  near-opaque backgrounds per-section as designed. `RippleDistortion.tsx`
  was extended with `trigger` (`'hover' | 'click'`) and `quality`
  (`'low' | 'medium' | 'high'`, scaling both the renderer DPR and the
  Flowmap displacement RenderTarget size) props, and its pointer listeners
  were moved from the container element to `window` so a
  `pointer-events: none` mounting div still tracks the cursor everywhere on
  the page. `SiteBackground` uses `src="/img/advithiya.png"` (the client's
  real photo) as the ripple's source texture, `tint={[1.0, 0.69, 0.13]}`
  (`#ffb020` gold), `grayscale`, `trigger="hover"`, `quality="low"`, and is
  skipped entirely on touch devices and under `prefers-reduced-motion`.

# Portfolio — Single-Page Consolidated Flow + Circuit City

The site is now a single consolidated page at `/` (no more `/projects` or
`/research` routes) built in **React + TypeScript + Tailwind CSS +
framer-motion**, with the original vanilla-Three.js "Neural Circuit Board
City" scene kept intact in a bounded section, its 5 nav nodes now
smooth-scrolling to in-page sections instead of routing to deleted pages.

## 2026-08-30 pass 3 — gold/orange palette, Aceternity-style timeline, ripple-distortion hero, ASCII greeting, liquid-glass work carousel, 3D flip blog cards

- **Full palette replacement.** The four accent CSS custom properties in
  `src/index.css` (`--cyan`, `--pink`, `--purple`, `--amber`) and their
  matching Tailwind tokens in `tailwind.config.js` were repointed from the
  old cyan/pink/purple/amber neon set to a warm gold/orange family, keeping
  the same token *names* so every existing `text-cyan`, `border-cyan/40`,
  `bg-gradient-to-r from-cyan via-purple to-pink` etc. class across the
  codebase repaints automatically:
  - `--cyan` (primary): `#00f0ff` → `#ffb020` (rich amber/gold)
  - `--pink` (secondary): `#ff00aa` → `#ff6b35` (burnt orange)
  - `--purple` (tertiary): `#9d00ff` → `#e8590c` (deep burnt orange)
  - `--amber` (highlight): `#ff9d00` → `#ffd580` (warm cream/gold)
  - `--bg` deepened slightly to `#08060a`, `--text`/`--text-dim` warmed to
    `#fff3e6` / `#b8a892` (warm off-white / warm dim, near-black bg kept).
  - Every hardcoded `rgba(0, 240, 255, …)`, `rgba(255, 0, 170, …)`,
    `rgba(157, 0, 255, …)` in `src/index.css` (cursor ring, holo-panel glow,
    datastream card, scanlines, terminal borders, project modal, etc.) was
    swept to the matching new rgb triples. Hardcoded hex swatches in
    `src/components/Hero.tsx` (particle field `CYAN`/`PINK`/`PURPLE`
    `THREE.Color`s) and `src/components/Work.tsx` (`SWATCHES` gradients)
    were updated too. The loading-screen progress bar
    (`.loading-bar__fill` in `src/index.css`) already referenced the CSS
    vars, so it repaints automatically. The retro-green ASCII terminal
    overlay (`#00ff00`) was left as-is — it's a distinct hacker-terminal
    easter egg, not part of the accent trio.

- **Experience timeline rebuilt as an "Aceternity Timeline."**
  `src/components/Experience.tsx` no longer uses GSAP ScrollTrigger for the
  line-draw; it now uses framer-motion `useScroll`/`useTransform` against a
  `containerRef`, `offset: ['start 10%', 'end 50%']`, driving a
  `heightTransform` (0 → measured content height via `ResizeObserver`) and
  `opacityTransform` (0 → 1 over the first 10% of scroll) on an
  absolutely-positioned gradient line (`from-cyan via-purple to-transparent`)
  layered over a static full-height dim guide line
  (`linear-gradient` transparent→neutral→transparent, CSS `mask-image`).
  Each entry is `sticky top-32` period/dot on the left, content on the
  right. Still 100% real data from `src/data/resume.ts` (ISRO, MITB AUV
  Team, Quinbay, AIExecute) — now also surfaces each entry's `bullets`
  array, which the old version didn't render.

- **`RippleDistortion` component — real `ogl` WebGL background.** Added the
  `ogl` dependency (`npm install ogl`) plus
  `src/components/RippleDistortion.tsx` + `RippleDistortion.css`: a
  pointer-reactive ripple/displacement background built on `ogl`'s
  `Renderer`/`Camera`/`Triangle`/`Program`/`Mesh`/`Flowmap` primitives — a
  `Flowmap` pass accumulates a mouse-velocity displacement field, and a
  composite fragment shader samples the source texture through that field
  with a gold/orange tint (`grayscale: true` — luminance is remapped
  through the tint colour so the ripple reveals a golden-tinted texture)
  plus a ripple-magnitude glow. Since there's no client-supplied photo in
  this repo, the source texture is **generated at runtime on a `<canvas>`**
  (radial gold/orange gradient blobs + subtle noise, exported via
  `toDataURL`) instead of any external/stock photo — this is called out in
  a code comment as the spot to swap in a real headshot later if supplied.
  Mounted in `src/components/Hero.tsx` as the primary full-viewport hero
  background, replacing the old r3f particle field there; the particle
  field is kept as the touch-device fallback (gated on the existing
  `useIsTouch` hook) since ripple distortion needs a real pointer.

- **ASCII "Hi, I'm Advithiya Duddu" moment.** New
  `src/components/AsciiHero.tsx`, mounted directly after `<Hero />` in
  `src/pages/Home.tsx`. Renders a fixed block-letter ASCII-art string
  spelling "HI / I'M / ADVITHIYA DUDDU" inside a `<pre>`, gold/orange
  gradient-text (`bg-gradient-to-r from-cyan via-purple to-pink
  bg-clip-text`), with a blur+translate+opacity reveal on mount. A code
  comment notes this is TEXT ascii-art only (no ASCII photo-portrait —
  there's no source photo of the client in this repo to convert).

- **Work carousel rebuilt as a "liquid glass" shelf, GitHub CTA card
  removed.** `src/components/Work.tsx`'s `GlassCard` renders every item —
  all 3 featured case-study projects *and* all 14 GitHub repos — as one
  continuous horizontal set of frosted glass cards: `backdrop-blur-xl`,
  translucent `rgba(255,255,255,0.04)` panel fill, an inset top highlight
  border via `box-shadow`, and a pointer-tracked radial specular highlight
  (`useMotionValue` + `onPointerMove` driving a `radial-gradient` position)
  for the shimmer. Featured project cards stay slightly larger and open
  the existing detail modal; repo cards link straight out to GitHub /
  live demo. The old "See all repos on GitHub →" end card is gone — the
  client asked for it removed since every repo is now inline.

- **Blog cards → 3D flip cards.** `src/components/Writings.tsx`'s
  `BlogFlipCard` wraps each of the 6 real Medium posts in a
  `[perspective:1200px]` container; a framer-motion `rotateY` (0↔180,
  `transformStyle: 'preserve-3d'`) flips on hover (desktop) or click
  (mobile/tap) to reveal a back face (`backface-visibility: hidden`,
  pre-rotated 180deg) with the description, tag chips, and a real "Read on
  Medium →" link to the post's actual URL. Front face shows the title,
  date, and a small `#` accent mark. All 6 real posts/links/dates/tags are
  unchanged — only the interaction/visual treatment changed. The
  circuit-city Three.js scene above it in the same section was untouched.

## 2026-08-30 pass 2 — interactive terminal, expandable projects, Evervault decrypt cards, cooler cursor

- **Added `src/components/Terminal.tsx`**, a genuinely interactive CLI
  "About Me" section placed between Hero and Experience
  (`src/pages/Home.tsx`, section id `#terminal`). On mount it auto-types a
  welcome banner and two demo commands (`about`, `help`) using a
  configurable `typingSpeed` (18ms/char) and `delayBetweenCommands` (500ms),
  then hands control to the visitor. Supports real commands backed entirely
  by `src/data/resume.ts`: `help`, `about`, `experience`, `projects`,
  `research`, `publications` (all 6 papers with DOI links as text),
  `honors`, `blog` (all 6 real Medium posts + URLs), `skills`, `contact`,
  and `clear`. Has a text input with a blinking block cursor, up/down-arrow
  command history, and unknown-command feedback. Does not touch or replace
  the existing Konami-code ASCII terminal easter egg
  (`src/three/ASCIITerminal.js`) inside the circuit-city scene — that stays
  as-is.
- **Rebuilt the 3 featured project cards in `src/components/Work.tsx`**
  into a Spotify-style expandable list: each project is a row (gradient
  swatch "thumbnail" using the site's cyan/purple/pink accent palette, since
  no real project image assets exist, title, tagline, and a circular "Play"
  pill). Clicking a row triggers a framer-motion `layoutId` shared-layout
  expansion into a centered modal (backdrop, larger gradient header,
  full problem/approach/pipeline/outcome text and tech-stack chips pulled
  from `resume.ts`, scrollable body). Closes on ESC, on backdrop click via
  a new reusable `useOutsideClick` hook
  (`src/hooks/useOutsideClick.ts` — ref + mousedown/touchstart listener), or
  the mobile-visible ✕ button. The 14 GitHub repo cards keep their existing
  horizontal-scroll-carousel format unchanged, now under a "More on GitHub"
  sub-heading below the expandable list.
- **Added `src/components/EvervaultCard.tsx`**, a reusable hover-decrypt
  card: `onMouseMove` position is tracked with framer-motion's
  `useMotionValue`, driving a `radial-gradient` CSS mask
  (`mask-image`/`-webkit-mask-image`) that reveals a field of randomly
  scrambled monospace characters (re-randomized on a 70ms interval while
  hovering) localized to the cursor; the rest of the card stays plain. Four
  small "+" corner marks decorate each card. Applied to (a) the 3 Honors &
  Awards cards (`src/components/Honors.tsx`) and (b) the 6 Medium blog-post
  cards in the Writings section (`src/components/Writings.tsx`) — chosen as
  the two highest-impact, lowest-clutter placements rather than applying it
  site-wide.
- **Upgraded `src/components/CustomCursor.tsx`**: hover-state changes on
  the ring now run a short decrypt/glitch flicker (6 ticks of a random
  glyph from a small character set, cycling every 40ms) that settles into a
  "→" glyph rendered inside the ring while hovering an interactive element,
  then fades out on 500ms delay — replacing the previous plain scale tween
  with an Evervault-flavored reveal. Still hidden entirely on touch devices
  via the existing `useIsTouch` gate in `src/App.tsx`.
- New CSS added to `src/index.css`: `.evervault-card*` (mask/chars/corner
  marks), `.terminal-*` (window chrome, scrollable body, blinking input
  cursor), `.play-pill` / `.project-modal*` (expandable project rows +
  modal), and `.cursor-glyph` (decrypt flicker glyph inside the cursor
  ring). No new npm dependencies were needed — everything uses the
  already-installed `framer-motion` plus plain CSS/React state.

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
