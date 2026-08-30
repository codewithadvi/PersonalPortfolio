import RippleDistortion from './RippleDistortion';
import { useIsTouch } from '../hooks/useIsTouch';

/**
 * Persistent, sitewide gold ripple-distortion background. Mounted once at
 * the App root, fixed behind all page content. Uses RippleDistortion's
 * runtime-generated abstract gold/orange gradient-mesh texture (no `src`
 * passed) — the client's real photo must never be used as the sitewide
 * ripple texture. `pointer-events: none` on the mounting div is safe
 * because RippleDistortion's pointer listeners are attached to `window`,
 * not the container.
 */
export default function SiteBackground() {
  const isTouch = useIsTouch();
  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (isTouch || reducedMotion) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-0 opacity-60">
      <RippleDistortion
        tint={[1.0, 0.69, 0.13]}
        grayscale
        trigger="hover"
        quality="low"
      />
    </div>
  );
}
