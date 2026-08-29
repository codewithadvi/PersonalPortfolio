import { useEffect, useRef, useState } from 'react';
import './CustomCursor.css';

function labelFor(el: Element | null): string {
  if (!el) return '';
  if (el.closest('[data-cursor-drag]')) return 'DRAG';
  if (el.closest('[data-cursor-open]')) return 'OPEN';
  if (el.closest('[data-cursor-view]')) return 'VIEW';
  if (el.closest('a, button, [role="button"]')) return 'VIEW';
  return '';
}

export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [hovering, setHovering] = useState(false);
  const [label, setLabel] = useState('');
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let ringX = window.innerWidth / 2;
    let ringY = window.innerHeight / 2;
    let targetX = ringX;
    let targetY = ringY;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      setVisible(true);
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      }
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const interactive = el?.closest('a, button, [role="button"], input, textarea, .cursor-hover, .cursor-magnet, [data-cursor-drag], [data-cursor-open], [data-cursor-view]');
      setHovering(!!interactive);
      setLabel(labelFor(interactive ?? null));
    };

    const onLeave = () => setVisible(false);

    const tick = () => {
      ringX += (targetX - ringX) * 0.16;
      ringY += (targetY - ringY) * 0.16;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      }
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove);
    document.addEventListener('mouseleave', onLeave);
    raf = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <div ref={dotRef} className={`cc-dot ${visible ? 'is-visible' : ''} ${hovering ? 'is-hidden' : ''}`} />
      <div ref={ringRef} className={`cc-ring ${hovering ? 'is-hovering' : ''} ${visible ? 'is-visible' : ''}`}>
        {label && <span className="cc-label">{label}</span>}
      </div>
    </>
  );
}
