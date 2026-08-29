import { useEffect, useRef } from 'react';

/**
 * Two-part custom cursor: a small dot that follows the pointer instantly,
 * and a larger semi-transparent ring that lerps toward it with a slight
 * delay, scaling up and "magnetizing" toward the center of hovered
 * clickable elements.
 */
export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    let targetX = mouseX;
    let targetY = mouseY;
    let hovering = false;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;

      const target = document.elementFromPoint(e.clientX, e.clientY);
      const interactive = target?.closest('a, button, [role="button"], .cursor-hover');
      hovering = !!interactive;
      dot.classList.toggle('hovering', hovering);
      ring.classList.toggle('hovering', hovering);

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
      hovering = h;
      dot.classList.toggle('hovering', h);
      ring.classList.toggle('hovering', h);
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
      delete (window as any).__setCursorHover;
    };
  }, []);

  return (
    <>
      <div ref={dotRef} className="cursor-dot" />
      <div ref={ringRef} className="cursor-ring" />
    </>
  );
}
