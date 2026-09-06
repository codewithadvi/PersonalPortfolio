import RippleDistortion from './RippleDistortion';
import { useIsTouch } from '../hooks/useIsTouch';

/**
 * Persistent, sitewide cursor/touch-reactive WebGL RippleDistortion background.
 * Uses golden amber/ochre glow colors without an overwhelming background image.
 * Runs on touch devices too (finger drags ripple it via pointermove), just at
 * a lighter quality tier for performance headroom.
 */
export default function SiteBackground() {
  const isTouch = useIsTouch();
  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reducedMotion) {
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
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden opacity-50">
      {/* Warm Golden / Ochre glow ambient radial highlights behind ripples */}
      <div
        className="absolute inset-0 z-0 opacity-60"
        style={{
          background:
            'radial-gradient(circle at 25% 25%, rgba(255,176,32,0.15), transparent 50%), radial-gradient(circle at 75% 75%, rgba(232,89,12,0.12), transparent 50%), radial-gradient(circle at 50% 50%, rgba(255,213,128,0.08), transparent 65%)',
        }}
      />

      <RippleDistortion
        brushSize={isTouch ? 190 : 160}
        strength={0.22}
        swirl={1.1}
        rings={4}
        grayscale={false}
        spread={5}
        fade={3}
        spacing={14}
        dispersion={0.04}
        glint={0.5}
        tint="#ffb020"
        tintAmount={0.4}
        highlightColor="#ffd580"
        trigger="hover"
        clickStrength={2.2}
        quality={isTouch ? 'medium' : 'high'}
        enabled={true}
        className="w-full h-full relative z-10"
      />
    </div>
  );
}



