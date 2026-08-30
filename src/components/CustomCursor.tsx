import { useEffect, useRef } from 'react';

const GLYPH_CHARS = '01ABCDEFXYZ$#@%&*';

function randomGlyph() {
  return GLYPH_CHARS[Math.floor(Math.random() * GLYPH_CHARS.length)];
}

/**
 * Two-part custom cursor: a small dot that follows the pointer instantly,
 * and a larger semi-transparent ring that lerps toward it with a slight
 * delay, scaling up and "magnetizing" toward the center of hovered
 * clickable elements. On hover-state change, a tiny scrambled glyph
 * flickers/decrypts inside the ring before settling — an Evervault-style
 * decrypt flourish rather than a plain scale tween.
 */
export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const glyphRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const dot = dotRef.current;
    const ring = ringRef.current;
    const glyph = glyphRef.current;
    if (!dot || !ring || !glyph) return;

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    let targetX = mouseX;
    let targetY = mouseY;
    let hovering = false;
    let raf = 0;
    let scrambleInterval = 0;
    let scrambleTimeout = 0;

    const runDecryptFlicker = (finalChar: string) => {
      window.clearInterval(scrambleInterval);
      window.clearTimeout(scrambleTimeout);
      glyph.style.opacity = '1';
      let ticks = 0;
      const maxTicks = 6;
      scrambleInterval = window.setInterval(() => {
        ticks += 1;
        glyph.textContent = ticks >= maxTicks ? finalChar : randomGlyph();
        if (ticks >= maxTicks) {
          window.clearInterval(scrambleInterval);
          scrambleTimeout = window.setTimeout(() => {
            glyph.style.opacity = '0';
          }, 500);
        }
      }, 40);
    };

    const setHoverState = (h: boolean) => {
      if (h === hovering) return;
      hovering = h;
      dot.classList.toggle('hovering', hovering);
      ring.classList.toggle('hovering', hovering);
      runDecryptFlicker(hovering ? '→' : '');
      if (!hovering) glyph.style.opacity = '0';
    };

    const onMove = (e: PointerEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;

      const target = document.elementFromPoint(e.clientX, e.clientY);
      const interactive = target?.closest('a, button, [role="button"], .cursor-hover');
      setHoverState(!!interactive);

      if (interactive) {
        const rect = interactive.getBoundingClientRect();
        // magnetize toward the element's center
        targetX = rect.left + rect.width / 2;
        targetY = rect.top + rect.height / 2;
      } else {
        targetX = mouseX;
        targetY = mouseY;
      }
    };

    (window as any).__setCursorHover = (h: boolean) => {
      setHoverState(h);
    };

    const tick = () => {
      // lerp the ring toward the (possibly magnetized) target
      const ease = hovering ? 0.25 : 0.15;
      ringX += (targetX - ringX) * ease;
      ringY += (targetY - ringY) * ease;
      ring.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
      raf = requestAnimationFrame(tick);
    };

    document.documentElement.style.cursor = 'none';
    window.addEventListener('pointermove', onMove);
    raf = requestAnimationFrame(tick);

    return () => {
      document.documentElement.style.cursor = '';
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
      window.clearInterval(scrambleInterval);
      window.clearTimeout(scrambleTimeout);
      delete (window as any).__setCursorHover;
    };
  }, []);

  return (
    <>
      <div ref={dotRef} className="cursor-dot" />
      <div ref={ringRef} className="cursor-ring">
        <span ref={glyphRef} className="cursor-glyph" />
      </div>
    </>
  );
}
