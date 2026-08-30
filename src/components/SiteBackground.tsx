import LiquidEther from './LiquidEther';
import { useIsTouch } from '../hooks/useIsTouch';

/**
 * Persistent, sitewide gold LiquidEther WebGL fluid-simulation background.
 * Mounted once at the App root, fixed behind all page content. Replaces the
 * earlier RippleDistortion (ripple-on-static-texture) approach per client
 * request for a real, continuously-reactive fluid effect that follows the
 * cursor everywhere on the page.
 *
 * `pointer-events: none` on the mounting div is safe: LiquidEther's
 * `MouseClass.init()` attaches its move/touch listeners to the container's
 * `ownerDocument.defaultView` (effectively `window`), not the container
 * element itself, so the container never needs to receive pointer events
 * for the simulation to track the cursor — and page content above it stays
 * fully clickable/scrollable.
 *
 * This is a genuinely heavier, continuously-running GPU simulation than the
 * previous ripple effect, so it's gated off entirely on touch devices and
 * for users who've requested reduced motion, falling back to a simple
 * static gradient in both cases instead of mounting the WebGL canvas.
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
    <div className="pointer-events-none fixed inset-0 z-0 opacity-70">
      <LiquidEther
        colors={['#ffb020', '#ff6b35', '#ffd580']}
        mouseForce={14}
        cursorSize={90}
        isViscous
        viscous={22}
        iterationsViscous={20}
        iterationsPoisson={20}
        resolution={0.4}
        autoDemo
        autoSpeed={0.35}
        autoIntensity={1.6}
        takeoverDuration={0.25}
        autoResumeDelay={3000}
        autoRampDuration={1}
      />
    </div>
  );
}
