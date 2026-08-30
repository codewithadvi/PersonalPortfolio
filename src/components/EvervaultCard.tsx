import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useMotionValue } from 'framer-motion';

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()-_=+[]{}<>?/\\|~';

function randomChar() {
  return CHARS[Math.floor(Math.random() * CHARS.length)];
}

function generateGrid(cols: number, rows: number) {
  return Array.from({ length: cols * rows }, () => randomChar()).join('');
}

/**
 * Evervault-style hover-decrypt card: on mouse move, a radial-gradient mask
 * reveals a field of randomly scrambled monospace characters localized to
 * the cursor, while the rest of the card stays plain/dark.
 */
export default function EvervaultCard({
  children,
  className = '',
  radius = 220,
}: {
  children?: ReactNode;
  className?: string;
  radius?: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const [chars, setChars] = useState(() => generateGrid(28, 20));
  const [hovering, setHovering] = useState(false);

  useEffect(() => {
    if (!hovering) return;
    const id = setInterval(() => setChars(generateGrid(28, 20)), 70);
    return () => clearInterval(id);
  }, [hovering]);

  function onMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  }

  return (
    <div
      ref={containerRef}
      onMouseMove={onMouseMove}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      className={`evervault-card ${className}`}
    >
      <CornerMark className="left-2 top-2" />
      <CornerMark className="right-2 top-2" />
      <CornerMark className="bottom-2 left-2" />
      <CornerMark className="bottom-2 right-2" />

      <div className="evervault-card__content">{children}</div>

      <motion.div
        className="evervault-card__mask"
        style={{
          maskImage: `radial-gradient(${radius}px circle at ${mouseX.get()}px ${mouseY.get()}px, black, transparent)`,
          WebkitMaskImage: `radial-gradient(${radius}px circle at ${mouseX.get()}px ${mouseY.get()}px, black, transparent)`,
          opacity: hovering ? 1 : 0,
        }}
      >
        <MaskFollower mouseX={mouseX} mouseY={mouseY} radius={radius} chars={chars} />
      </motion.div>
    </div>
  );
}

function MaskFollower({
  mouseX,
  mouseY,
  radius,
  chars,
}: {
  mouseX: ReturnType<typeof useMotionValue<number>>;
  mouseY: ReturnType<typeof useMotionValue<number>>;
  radius: number;
  chars: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsubX = mouseX.on('change', (x) => {
      if (!ref.current) return;
      const y = mouseY.get();
      ref.current.style.maskImage = `radial-gradient(${radius}px circle at ${x}px ${y}px, black, transparent)`;
      ref.current.style.setProperty(
        '-webkit-mask-image',
        `radial-gradient(${radius}px circle at ${x}px ${y}px, black, transparent)`,
      );
    });
    const unsubY = mouseY.on('change', (y) => {
      if (!ref.current) return;
      const x = mouseX.get();
      ref.current.style.maskImage = `radial-gradient(${radius}px circle at ${x}px ${y}px, black, transparent)`;
      ref.current.style.setProperty(
        '-webkit-mask-image',
        `radial-gradient(${radius}px circle at ${x}px ${y}px, black, transparent)`,
      );
    });
    return () => {
      unsubX();
      unsubY();
    };
  }, [mouseX, mouseY, radius]);

  return (
    <div ref={ref} className="evervault-card__chars">
      {chars}
    </div>
  );
}

function CornerMark({ className = '' }: { className?: string }) {
  return (
    <span className={`evervault-card__corner ${className}`} aria-hidden>
      +
    </span>
  );
}
