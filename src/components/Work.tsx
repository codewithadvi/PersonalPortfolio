import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { projects, githubRepos } from '../data/resume';

const CATEGORIES: Record<string, string> = {
  deepfake: 'AI / Deepfake Detection',
  aletheia: 'Agentic AI / Fairness',
  aether: 'Full-Stack / Research Tools',
};

export default function Work() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    const isTouch = window.matchMedia('(pointer: coarse)').matches;

    const onWheel = (e: WheelEvent) => {
      if (isTouch) return;
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      const maxScroll = el.scrollWidth - el.clientWidth;
      if (maxScroll <= 0) return;
      e.preventDefault();
      el.scrollLeft += e.deltaY;
    };

    const onScroll = () => {
      const maxScroll = el.scrollWidth - el.clientWidth;
      setProgress(maxScroll > 0 ? el.scrollLeft / maxScroll : 0);
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('scroll', onScroll);
    };
  }, []);

  const scrollByCard = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>('[data-work-card]');
    const step = card ? card.getBoundingClientRect().width + 24 : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  return (
    <section id="work" className="relative overflow-hidden bg-bg px-6 py-24 sm:px-12 lg:px-24">
      <div className="mx-auto max-w-6xl">
        <div className="mb-12 flex items-end justify-between gap-6">
          <h2 className="font-display text-3xl font-semibold text-ink sm:text-4xl">
            My{' '}
            <span className="bg-gradient-to-r from-cyan via-purple to-pink bg-clip-text text-transparent">
              Work
            </span>
          </h2>

          <div className="hidden shrink-0 gap-3 sm:flex">
            <button
              type="button"
              aria-label="Scroll left"
              onClick={() => scrollByCard(-1)}
              className="cursor-hover flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-dim transition-colors hover:border-cyan/50 hover:text-cyan"
            >
              ←
            </button>
            <button
              type="button"
              aria-label="Scroll right"
              onClick={() => scrollByCard(1)}
              className="cursor-hover flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-dim transition-colors hover:border-cyan/50 hover:text-cyan"
            >
              →
            </button>
          </div>
        </div>
      </div>

      <div
        ref={trackRef}
        className="hide-scrollbar flex gap-6 overflow-x-auto pb-6 pl-6 pr-6 sm:pl-12 lg:pl-24"
        style={{ scrollSnapType: 'x mandatory' }}
      >
        {projects.map((p, i) => (
          <motion.div
            key={p.id}
            data-work-card
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.5, delay: i * 0.08 }}
            className="cursor-hover group relative w-[85vw] shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02] p-8 transition-all duration-300 hover:-translate-y-1 hover:border-cyan/40 hover:shadow-[0_0_30px_rgba(0,240,255,0.12)] sm:w-[420px]"
            style={{ scrollSnapAlign: 'start' }}
          >
            <div>
              <div className="mb-6 font-display text-6xl font-bold text-white/10">
                {String(i + 1).padStart(2, '0')}
              </div>
              <div className="mb-2 font-mono text-xs uppercase tracking-[0.2em] text-pink/80">
                {CATEGORIES[p.id] ?? 'Project'}
              </div>
              <h3 className="mb-3 font-display text-2xl font-semibold text-ink">{p.name}</h3>
              <p className="mb-6 text-sm leading-relaxed text-dim">{p.tagline}</p>
              <div className="mb-2 font-mono text-[11px] uppercase tracking-[0.15em] text-dim/70">
                Tools and features
              </div>
              <p className="text-sm leading-relaxed text-dim/90">{p.tech.join(', ')}</p>
            </div>
          </motion.div>
        ))}

        {githubRepos.map((r, i) => (
          <motion.a
            key={r.name}
            href={r.url}
            target="_blank"
            rel="noreferrer"
            data-work-card
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.4, delay: i * 0.04 }}
            className="cursor-hover group relative flex w-[70vw] shrink-0 flex-col justify-between overflow-hidden rounded-xl border border-white/10 bg-white/[0.02] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-cyan/40 hover:shadow-[0_0_24px_rgba(0,240,255,0.1)] sm:w-[280px]"
            style={{ scrollSnapAlign: 'start' }}
          >
            <div>
              <h4 className="mb-2 font-display text-lg font-semibold text-ink">{r.name}</h4>
              <p className="mb-4 text-xs leading-relaxed text-dim">
                {r.description ?? 'No description provided.'}
              </p>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] uppercase tracking-[0.15em] text-cyan/80">
                {r.language || '—'}
              </span>
              {r.demo && (
                <a
                  href={r.demo}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="cursor-hover font-mono text-[11px] text-pink/80 hover:text-pink"
                >
                  live demo ↗
                </a>
              )}
            </div>
          </motion.a>
        ))}

        <motion.a
          href="https://github.com/codewithadvi"
          target="_blank"
          rel="noreferrer"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5 }}
          className="cursor-hover flex w-[85vw] shrink-0 flex-col items-center justify-center gap-5 rounded-2xl border border-white/10 bg-white/[0.02] p-8 text-center sm:w-[420px]"
          style={{ scrollSnapAlign: 'start' }}
        >
          <div>
            <p className="font-display text-xl font-semibold text-ink">Want to see more?</p>
            <p className="mt-2 text-sm leading-relaxed text-dim">
              See all repos on GitHub
            </p>
          </div>
          <span className="rounded-full border border-cyan/40 bg-cyan/10 px-6 py-3 font-mono text-sm text-cyan transition-colors hover:bg-cyan/20">
            See all repos on GitHub →
          </span>
        </motion.a>
      </div>

      <div className="mx-auto mt-8 max-w-6xl px-6 sm:px-0">
        <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-cyan via-purple to-pink transition-[width] duration-150"
            style={{ width: `${Math.max(8, progress * 100)}%` }}
          />
        </div>
      </div>
    </section>
  );
}
