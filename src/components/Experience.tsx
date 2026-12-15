import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { experience } from '../data/resume';

/**
 * Timeline mechanic ported from the "Aceternity Timeline" pattern: a
 * containerRef tracks scroll progress via useScroll (offset from
 * "start 10%" to "end 50%"), driving a heightTransform (0 -> full content
 * height) and opacityTransform (0 -> 1 over the first 10% of scroll)
 * applied to an absolutely-positioned vertical line that visually "fills
 * in" as the user scrolls past it, layered over a static dim full-height
 * line (linear-gradient transparent -> neutral -> transparent). Each entry
 * is a sticky-positioned period/title on the left paired with content on
 * the right. Recolored from the reference's purple/blue to the site's
 * gold/orange tokens.
 */
export default function Experience({ onOpenResume }: { onOpenResume?: () => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [contentHeight, setContentHeight] = useState(0);

  useEffect(() => {
    if (!containerRef.current) return;
    const el = containerRef.current;
    const measure = () => setContentHeight(el.getBoundingClientRect().height);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 10%', 'end 50%'],
  });

  const heightTransform = useTransform(scrollYProgress, [0, 1], [0, contentHeight]);
  const opacityTransform = useTransform(scrollYProgress, [0, 0.1], [0, 1]);

  return (
    <section id="experience" className="relative bg-bg/40 px-6 py-24 sm:px-12 lg:px-24">
      <div className="mb-16 flex flex-wrap items-center justify-between gap-4">
        <h2 className="split-reveal font-display text-3xl font-semibold text-ink sm:text-4xl">
          Experience
        </h2>
        {onOpenResume && (
          <button
            type="button"
            onClick={onOpenResume}
            className="cursor-hover rounded-full border border-cyan/40 bg-cyan/10 px-5 py-2 font-mono text-xs uppercase tracking-[0.15em] text-cyan transition hover:bg-cyan hover:text-bg"
          >
            Open resume ↗
          </button>
        )}
      </div>

      <div ref={containerRef} className="relative mx-auto max-w-4xl">
        {experience.map((e) => (
          <div key={e.id} className="flex justify-start gap-6 pt-10 md:gap-10 md:pt-16">
            <div className="sticky top-32 z-40 flex max-w-xs flex-col items-start self-start md:w-[160px] md:flex-row lg:max-w-sm">
              <div className="absolute left-1 flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full border border-white/15 bg-bg md:left-3">
                <div className="h-2.5 w-2.5 rounded-full bg-cyan shadow-[0_0_10px_var(--cyan)]" />
              </div>
              <p className="hidden font-mono text-sm font-bold uppercase tracking-[0.15em] text-dim md:block md:pl-14">
                {e.period}
              </p>
            </div>

            <div className="relative w-full pl-14 pr-2 md:pl-4">
              <p className="mb-2 block font-mono text-sm font-bold uppercase tracking-[0.15em] text-dim md:hidden">
                {e.period}
              </p>
              <h3 className="font-display text-xl font-semibold text-ink sm:text-2xl">
                {e.title}{' '}
                <span className="text-dim">
                  &middot;{' '}
                  {e.link ? (
                    <a
                      href={e.link}
                      target="_blank"
                      rel="noreferrer"
                      className="cursor-hover text-dim underline decoration-dotted underline-offset-4 transition hover:text-cyan"
                    >
                      {e.org}
                    </a>
                  ) : (
                    e.org
                  )}
                </span>
              </h3>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-dim sm:text-base">
                {e.summary}
              </p>
              <ul className="mt-4 space-y-1.5">
                {e.bullets.map((b) => (
                  <li key={b} className="flex gap-2 text-sm leading-relaxed text-dim">
                    <span className="mt-1 text-cyan/70">&raquo;</span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap gap-2">
                {e.tags.map((t) => (
                  <span
                    key={t}
                    className="rounded-full border border-cyan/50 bg-cyan/10 px-3 py-1 font-mono text-[11px] text-cyan"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}

        {/* static dim full-height guide line */}
        <div
          style={{
            height: contentHeight ? `${contentHeight}px` : '100%',
            maskImage: 'linear-gradient(to bottom, transparent 0%, black 10%, black 90%, transparent 100%)',
            WebkitMaskImage:
              'linear-gradient(to bottom, transparent 0%, black 10%, black 90%, transparent 100%)',
          }}
          className="absolute left-5 top-0 w-[2px] overflow-hidden bg-[linear-gradient(to_bottom,transparent_0%,rgba(255,255,255,0.12)_10%,rgba(255,255,255,0.12)_90%,transparent_100%)] md:left-7"
        >
          {/* growing gold/orange gradient line, driven by scroll progress */}
          <motion.div
            style={{ height: heightTransform, opacity: opacityTransform }}
            className="absolute inset-x-0 top-0 w-[2px] rounded-full bg-gradient-to-t from-cyan via-purple to-transparent"
          />
        </div>
      </div>
    </section>
  );
}
