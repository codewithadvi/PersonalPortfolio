import { useEffect, type ReactNode } from 'react';
import Lenis from 'lenis';
import { useIsTouch } from '../hooks/useIsTouch';

export default function SmoothScroll({ children }: { children: ReactNode }) {
  const isTouch = useIsTouch();

  useEffect(() => {
    if (isTouch) return;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t: number) => 1 - Math.pow(1 - t, 3),
      smoothWheel: true,
    });

    let raf = 0;
    function loop(time: number) {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, [isTouch]);

  return <>{children}</>;
}
