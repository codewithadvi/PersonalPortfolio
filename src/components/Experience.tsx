import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { experience } from '../data/resume';

gsap.registerPlugin(ScrollTrigger);

/**
 * Timeline structure/animation technique ported from the reference site's
 * Career.tsx + utils/GsapScroll.ts setAllTimeline(): a vertical line that
 * draws itself top-to-bottom as the section scrolls into view, entries
 * alternating slide-in direction left/right, and tag pills revealed with a
 * stagger once each entry lands.
 */
export default function Experience() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.exp-line',
        { scaleY: 0 },
        {
          scaleY: 1,
          transformOrigin: 'top',
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top 70%',
            end: 'bottom 60%',
            scrub: 1.2,
          },
        }
      );

      const rows = gsap.utils.toArray<HTMLElement>('.exp-row');
      rows.forEach((row, i) => {
        const fromX = i % 2 === 0 ? -36 : 36;
        gsap.fromTo(
          row,
          { opacity: 0, x: fromX },
          {
            opacity: 1,
            x: 0,
            duration: 0.7,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: row,
              start: 'top 82%',
              toggleActions: 'play none none reverse',
            },
          }
        );
        gsap.fromTo(
          row.querySelectorAll('.exp-tag'),
          { opacity: 0.35, y: 10 },
          {
            opacity: 1,
            y: 0,
            duration: 0.4,
            stagger: 0.06,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: row,
              start: 'top 78%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      });
    }, section);

    // Guard against triggers whose start position was already scrolled
    // past before layout/fonts finished settling (e.g. jumping straight
    // to #experience) — recalc positions once everything is measured so
    // rows already in view still animate to their visible end state.
    const refresh = () => ScrollTrigger.refresh();
    const raf = requestAnimationFrame(refresh);
    window.addEventListener('load', refresh);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('load', refresh);
      ctx.revert();
    };
  }, []);

  return (
    <section
      id="experience"
      ref={sectionRef}
      className="relative bg-bg px-6 py-24 sm:px-12 lg:px-24"
    >
      <h2 className="split-reveal mb-16 font-display text-3xl font-semibold text-ink sm:text-4xl">
        Experience
      </h2>

      <div className="relative mx-auto flex max-w-4xl flex-col gap-14">
        <div className="exp-line pointer-events-none absolute left-0 top-2 h-full w-px bg-gradient-to-b from-cyan via-purple to-pink sm:left-[132px]" />

        {experience.map((e) => (
          <div
            key={e.id}
            className="exp-row grid grid-cols-1 gap-2 border-b border-white/10 pb-10 pl-4 sm:grid-cols-[140px_1fr] sm:gap-8 sm:pl-0"
          >
            <div className="font-mono text-xs uppercase tracking-[0.2em] text-dim sm:pt-1">
              {e.period}
            </div>
            <div>
              <h3 className="font-display text-xl font-semibold text-ink sm:text-2xl">
                {e.title} <span className="text-dim">&middot; {e.org}</span>
              </h3>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-dim sm:text-base">
                {e.summary}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {e.tags.map((t) => (
                  <span
                    key={t}
                    className="exp-tag rounded-full border border-cyan/50 bg-cyan/10 px-3 py-1 font-mono text-[11px] text-cyan"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
