# Portfolio — Neural Circuit Board City

A full rebuild of the portfolio on **vanilla Three.js** (no react-three-fiber /
drei), matching the "Neon Neural Networks" cyberpunk-interpretability concept.
React + React Router are kept only as thin shells that mount/unmount vanilla
Three.js "Experience" classes against a `<canvas>` ref — all 3D logic lives in
plain JS classes under `src/three/`.

## Stack

- **Three.js** (direct API, not R3F) — scene graph, raycasting, InstancedMesh
- **GSAP** — every camera transition, hover pulse, particle burst, rainbow mode
- **postprocessing** — `EffectComposer` + `RenderPass` + `UnrealBloomPass`
  (strength 1.5, radius 0.4, threshold 0.85) on all neon/emissive elements
- **CSS2DRenderer** — floating node labels, "Writings" cards, holographic panels
- **React Router** — `/`, `/projects`, `/research`, each mounting its own scene
- **Vite**

`react-three-fiber`, `@react-three/drei`, `framer-motion`, and `lenis` were
removed — they're no longer used anywhere in the codebase.

## Palette

Electric cyan `#00F0FF`, hot pink `#FF00AA`, neon purple `#9D00FF`, amber
`#FF9D00`, against deep space black `#050507`. Defined in
`src/three/palette.js` (`PALETTE` for Three.js hex, `PALETTE_HEX` for CSS) and
in `src/index.css` as custom properties.

## Architecture (`src/three/`)

| File | Role |
|---|---|
| `Experience.js` | Core scene wrapper: `Scene`, `PerspectiveCamera`, `WebGLRenderer(alpha, antialias)`, `EffectComposer` + bloom, `OrbitControls`, ambient + soft-shadow directional light, resize handling, the render/animate loop, and `detectPerformanceTier()` (cores, mobile UA, WebGL renderer-info, `prefers-reduced-motion`) which disables bloom and halves particle counts on low-end devices. |
| `CameraController.js` | `transitionTo(position, target, duration)` — GSAP timeline tweening camera position and orbit target together, disabling `enableRotate`/`enableZoom` mid-tween and restoring on complete. Also a small `shake()` for the subtle screen-shake on major transitions. |
| `InteractionManager.js` | Raycasting registry of `{mesh, onClick, onHoverIn, onHoverOut}`. Hover scales the mesh ~1.15–1.5x and bumps emissive intensity via GSAP; click fires the callback plus a `THREE.Points` particle burst that expands/fades. |
| `NeuralNetwork.js` | The always-visible hero background: 500–800 nodes as an `InstancedMesh` of small icosahedra (cyan to pink by random "activation"), `LineSegments` connecting nearby nodes, slow group rotation, per-node sine float, and cursor-repulsion via a raycast onto an invisible depth plane. |
| `CircuitNodes.js` | The 5 nav nodes (Home / Projects / Research / Writings / About): wireframe icosahedron shell + glowing inner core, invisible hitbox sphere, CSS2D label, idle rotation, hover = scale + emissive pulse (GSAP yoyo), click = `CameraController.transitionTo()` + opens the matching section. |
| `OracleFigure.js` | Procedural central figure — icosahedron core, nested wireframe shells, orbiting satellites, glowing "eye" points. Attempts `GLTFLoader.load('/oracle.glb')` first and falls back to the procedural build on error, so dropping a real model in later needs no code changes. Clicking the eyes 5x triggers ~3s of rainbow hue-cycling across its emissive materials. |
| `ResearchViz.js` | 12x8 `InstancedMesh` neuron grid with 3 hand-authored procedural patterns (`attention` / `feature` / `circuit`) — plausible-looking, explicitly **not** real activation data. |
| `DataStream.js` | Floating CSS2D "Writings" cards drifting slowly in 3D, linking out to `medium.com/@learnwithadvi`. |
| `ASCIITerminal.js` | Konami-code (`up up down down left right left right B A`) full-screen overlay: CRT scanlines, typewriter ASCII portrait, then a typewriter first-person research-interest note pulled from the site's own honest framing (no invented credentials). Esc or the close hitbox dismisses it. |
| `SceneHome.js` / `SceneProjects.js` / `SceneResearch.js` | Per-route orchestrators composing the pieces above. |
| `palette.js` | Shared palette constants + `detectPerformanceTier()`. |

## Routing

- **`/`** — full circuit-city scene: `NeuralNetwork` background + 5
  `CircuitNodes` + central `OracleFigure`. "About" and "Writings" open
  in-scene holographic panels; "Projects" and "Research" route out to their
  own lighter scenes (kept separate rather than crammed into one canvas, per
  the pragmatic call the spec allows).
- **`/projects`** — dimmer `NeuralNetwork` backdrop + one `CircuitNodes` node
  per project; clicking opens a holographic detail panel (problem / approach /
  pipeline / outcome / tech) sourced from `resume.ts`.
- **`/research`** — full-page `ResearchViz` grid with a 3-way pattern toggle
  and a "research context" panel pulling the ISRO internship summary and
  publications list straight from `resume.ts`.

## Fun-factor checklist

- Konami code -> ASCII terminal (`ASCIITerminal.js`, wired globally in `GlobalFX.tsx`)
- Click the oracle's eyes 5x -> temporary rainbow mode
- Typing "help" anywhere -> controls/legend overlay (`GlobalFX.tsx`)
- Custom crosshair cursor on interactive hitboxes (`CustomCursor.tsx`, toggled via `InteractionManager`'s `onHoverChange`)
- Particle burst on node click (`InteractionManager.burst`)
- Subtle screen-shake on major camera transitions (`CameraController.shake`, skipped on low-end/reduced-motion)
- Film grain + vignette overlay (`.grain-overlay` / `.vignette-overlay` in `index.css`)
- Scanlines on holographic panels (`.scanlines` class, reused on `HoloPanel` and separately on the ASCII terminal)

## Performance & accessibility

`detectPerformanceTier()` in `palette.js` checks `hardwareConcurrency`,
mobile UA, a WebGL software-renderer check, and `prefers-reduced-motion`. On
low-end/mobile: bloom is disabled, the neural network node count is roughly
halved, and cursor-repulsion raycasting is skipped. On
`prefers-reduced-motion`: idle float/rotation/pulse loops are skipped (nodes
lerp straight to rest position) and camera-transition screen shake is
suppressed.

## Content

All facts (experience, projects, publications, skills, contact links) come
from `src/data/resume.ts` — nothing above fabricates credentials or metrics.
The "Writings" section has no structured post list in `resume.ts`, so it
shows three honest invitation cards linking to the Medium profile rather than
invented post titles.

## Running it

```
npm install
npm run dev      # local dev server
npm run build    # tsc -b && vite build
npm run preview  # preview the production build
```

## Dropping in a real oracle model later

Place a `public/oracle.glb` file in the repo. `OracleFigure.js` already tries
`GLTFLoader.load('/oracle.glb')` on construction and only falls back to the
procedural primitives build if that load fails — no other code changes
needed.
