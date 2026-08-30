import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { projects, githubRepos, type Project } from '../data/resume';
import { useOutsideClick } from '../hooks/useOutsideClick';

const CATEGORIES: Record<string, string> = {
  deepfake: 'AI / Deepfake Detection',
  aletheia: 'Agentic AI / Fairness',
  aether: 'Full-Stack / Research Tools',
};

const SWATCHES: Record<string, string> = {
  deepfake: 'linear-gradient(135deg, #00f0ff, #9d00ff)',
  aletheia: 'linear-gradient(135deg, #9d00ff, #ff00aa)',
  aether: 'linear-gradient(135deg, #ff00aa, #ff9d00)',
};

function ProjectSwatch({ id, size = 56 }: { id: string; size?: number }) {
  return (
    <div
      className="shrink-0 rounded-lg"
      style={{
        width: size,
        height: size,
        background: SWATCHES[id] ?? SWATCHES.deepfake,
      }}
      aria-hidden
    />
  );
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden>
      <path d="M8 5v14l11-7z" />
    </svg>
  );
}

function ProjectRow({ project, index, onOpen }: { project: Project; index: number; onOpen: () => void }) {
  return (
    <motion.button
      type="button"
      layoutId={`project-card-${project.id}`}
      onClick={onOpen}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      className="cursor-hover group flex w-full items-center gap-4 rounded-xl border border-white/10 bg-white/[0.02] p-4 text-left transition-all duration-300 hover:border-cyan/40 hover:bg-white/[0.04] sm:p-5"
    >
      <motion.div layoutId={`project-swatch-${project.id}`}>
        <ProjectSwatch id={project.id} />
      </motion.div>
      <div className="min-w-0 flex-1">
        <motion.div
          layoutId={`project-eyebrow-${project.id}`}
          className="mb-1 font-mono text-[11px] uppercase tracking-[0.2em] text-pink/80"
        >
          {CATEGORIES[project.id] ?? 'Project'}
        </motion.div>
        <motion.h3
          layoutId={`project-title-${project.id}`}
          className="truncate font-display text-lg font-semibold text-ink sm:text-xl"
        >
          {project.name}
        </motion.h3>
        <p className="mt-1 truncate text-sm text-dim">{project.tagline}</p>
      </div>
      <span className="play-pill shrink-0 opacity-80 transition-opacity group-hover:opacity-100">
        <PlayIcon />
      </span>
    </motion.button>
  );
}

function ProjectModal({ project, onClose }: { project: Project; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useOutsideClick(ref, onClose);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <motion.div
      className="project-modal-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div layoutId={`project-card-${project.id}`} ref={ref} className="project-modal">
        <div className="relative h-40 w-full sm:h-52" style={{ background: SWATCHES[project.id] ?? SWATCHES.deepfake }}>
          <motion.div layoutId={`project-swatch-${project.id}`} className="absolute inset-0" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="cursor-hover absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-sm"
          >
            ✕
          </button>
        </div>
        <div className="p-6 sm:p-8">
          <motion.div
            layoutId={`project-eyebrow-${project.id}`}
            className="mb-2 font-mono text-xs uppercase tracking-[0.2em] text-pink/80"
          >
            {CATEGORIES[project.id] ?? 'Project'} · {project.date}
          </motion.div>
          <motion.h3
            layoutId={`project-title-${project.id}`}
            className="mb-4 font-display text-2xl font-semibold text-ink sm:text-3xl"
          >
            {project.name}
          </motion.h3>
          <p className="mb-6 text-base leading-relaxed text-cyan/90">{project.tagline}</p>

          <div className="mb-6">
            <div className="mb-2 font-mono text-[11px] uppercase tracking-[0.15em] text-dim/70">Problem</div>
            <p className="text-sm leading-relaxed text-dim">{project.problem}</p>
          </div>
          <div className="mb-6">
            <div className="mb-2 font-mono text-[11px] uppercase tracking-[0.15em] text-dim/70">Approach</div>
            <p className="text-sm leading-relaxed text-dim">{project.approach}</p>
          </div>
          <div className="mb-6">
            <div className="mb-2 font-mono text-[11px] uppercase tracking-[0.15em] text-dim/70">Pipeline</div>
            <ol className="space-y-1 text-sm leading-relaxed text-dim">
              {project.pipeline.map((step, i) => (
                <li key={i}>
                  <span className="text-cyan/70">{String(i + 1).padStart(2, '0')}.</span> {step}
                </li>
              ))}
            </ol>
          </div>
          <div className="mb-6">
            <div className="mb-2 font-mono text-[11px] uppercase tracking-[0.15em] text-dim/70">Outcome</div>
            <p className="text-sm leading-relaxed text-dim">{project.outcome}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {project.tech.map((t) => (
              <span
                key={t}
                className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-[11px] text-dim"
              >
                {t}
              </span>
            ))}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Work() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [openId, setOpenId] = useState<string | null>(null);
  const openProject = projects.find((p) => p.id === openId) ?? null;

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
        <div className="mb-4 flex items-end justify-between gap-6">
          <h2 className="font-display text-3xl font-semibold text-ink sm:text-4xl">
            My{' '}
            <span className="bg-gradient-to-r from-cyan via-purple to-pink bg-clip-text text-transparent">
              Work
            </span>
          </h2>
        </div>
        <p className="mb-10 max-w-xl text-sm text-dim">
          Featured projects — click a row to play the full case study.
        </p>

        <div className="mb-16 flex flex-col gap-3">
          {projects.map((p, i) => (
            <ProjectRow key={p.id} project={p} index={i} onOpen={() => setOpenId(p.id)} />
          ))}
        </div>

        <AnimatePresence>
          {openProject && <ProjectModal project={openProject} onClose={() => setOpenId(null)} />}
        </AnimatePresence>

        <div className="mb-6 flex items-end justify-between gap-6">
          <h3 className="font-display text-xl font-semibold text-ink sm:text-2xl">More on GitHub</h3>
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
