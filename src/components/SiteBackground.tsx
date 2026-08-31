import CursorRipples from './CursorRipples';
import { useIsTouch } from '../hooks/useIsTouch';

/**
 * Persistent, sitewide cursor-reactive ripple background.
 *
 * Replaces the earlier LiquidEther (raw WebGL Navier-Stokes fluid sim) and
 * RippleDistortion (ogl-based) attempts, both of which kept washing out or
 * rendering invisibly. This uses `@react-three/fiber` — the same, proven
 * rendering path already used elsewhere in this codebase — driving a small
 * pool of reusable ring meshes that expand and fade from the cursor
 * position, in the site's gold/amber accent colors at high opacity so the
 * effect reads clearly against the dark background.
 *
 * `pointer-events: none` on the mounting div is safe: CursorRipples tracks
 * the pointer via a `window`-level `pointermove` listener, not anything on
 * the canvas element itself, so page content above it stays fully
 * clickable/scrollable.
 */
export default function SiteBackground() {
  const isTouch = useIsTouch();
  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (isTouch || reducedMotion) {
    return (
      <div
        className="pointer-events-none fixed inset-0 z-0 opacity-40"
        style={{
          background:
            'radial-gradient(ellipse at 30% 20%, rgba(255,176,32,0.18), transparent 60%), radial-gradient(ellipse at 75% 80%, rgba(255,107,53,0.14), transparent 55%)',
        }}
      />
    );
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-0">
      <CursorRipples />
    </div>
  );
}
