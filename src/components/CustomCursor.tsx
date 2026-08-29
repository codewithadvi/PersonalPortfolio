import { useEffect, useRef } from 'react';

/**
 * Crosshair cursor used across the vanilla-Three.js scenes. Hover state is
 * driven either by DOM interactive elements (nav/panels) or by a global
 * `window.__setCursorHover` hook that InteractionManager-backed scenes call.
 */
export default function CustomCursor() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const onMove = (e: PointerEvent) => {
      el.style.left = `${e.clientX}px`;
      el.style.top = `${e.clientY}px`;
      const target = document.elementFromPoint(e.clientX, e.clientY);
      const interactive = target?.closest('a, button, [role="button"], .cursor-hover');
      el.classList.toggle('hovering', !!interactive);
    };

    (window as any).__setCursorHover = (hovering: boolean) => {
      el.classList.toggle('hovering', hovering);
    };

    window.addEventListener('pointermove', onMove);
    return () => {
      window.removeEventListener('pointermove', onMove);
      delete (window as any).__setCursorHover;
    };
  }, []);

  return <div ref={ref} className="crosshair-cursor" />;
}
