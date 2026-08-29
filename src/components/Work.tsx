import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { projects } from '../data/resume';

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
          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.5 }}
            className="font-display text-3xl font-semibold text-ink sm:text-4xl"
          >
            My{' '}
            <span className="bg-gradient-to-r from-cyan via-purple to-pink bg-clip-text text-transparent">
              Work
            </span>
          </motion.h2>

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
            <Link to={`/projects#${p.id}`} className="block">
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
            </Link>
          </motion.div>
        ))}

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5, delay: projects.length * 0.08 }}
          className="flex w-[85vw] shrink-0 flex-col items-center justify-center gap-5 rounded-2xl border border-white/10 bg-white/[0.02] p-8 text-center sm:w-[420px]"
          style={{ scrollSnapAlign: 'start' }}
        >
          <div>
            <p className="font-display text-xl font-semibold text-ink">Want to see more?</p>
            <p className="mt-2 text-sm leading-relaxed text-dim">
              Explore all of my projects and creations
            </p>
          </div>
          <Link
            to="/projects"
            className="cursor-hover rounded-full border border-cyan/40 bg-cyan/10 px-6 py-3 font-mono text-sm text-cyan transition-colors hover:bg-cyan/20"
          >
            See All Works →
          </Link>
        </motion.div>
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
