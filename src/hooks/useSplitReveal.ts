import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TextSplitter } from '../utils/textSplitter';

gsap.registerPlugin(ScrollTrigger);

/**
 * Splits every heading/paragraph matching `selector` inside `containerRef`
 * into chars, then reveals them word-by-word on scroll via GSAP
 * ScrollTrigger. Mirrors the reference site's utils/splitText.ts technique,
 * built on the open TextSplitter rather than the paid GSAP SplitText plugin.
 */
export function useSplitReveal(
  containerRef: React.RefObject<HTMLElement | null>,
  selector = '.split-reveal',
  deps: unknown[] = []
) {
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    if (window.innerWidth < 640) return; // skip on small mobile for perf

    const targets = Array.from(root.querySelectorAll<HTMLElement>(selector));
    if (targets.length === 0) return;

    const splitters: TextSplitter[] = [];
    const triggers: ScrollTrigger[] = [];

    targets.forEach((el) => {
      const split = new TextSplitter(el, { type: 'chars,lines', linesClass: 'split-line' });
      splitters.push(split);

      const anim = gsap.fromTo(
        split.chars,
        { opacity: 0, y: 40, filter: 'blur(4px)' },
        {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          duration: 0.9,
          ease: 'power3.out',
          stagger: 0.015,
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            toggleActions: 'play none none reverse',
          },
        }
      );
      if (anim.scrollTrigger) triggers.push(anim.scrollTrigger);
    });

    return () => {
      triggers.forEach((t) => t.kill());
      splitters.forEach((s) => s.revert());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
