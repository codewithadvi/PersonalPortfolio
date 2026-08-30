import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue } from 'framer-motion';
import { projects, githubRepos, type Project } from '../data/resume';
import { useOutsideClick } from '../hooks/useOutsideClick';

const CATEGORIES: Record<string, string> = {
  deepfake: 'AI / Deepfake Detection',
  aletheia: 'Agentic AI / Fairness',
  aether: 'Full-Stack / Research Tools',
};

const SWATCHES: Record<string, string> = {
  deepfake: 'linear-gradient(135deg, #ffb020, #e8590c)',
  aletheia: 'linear-gradient(135deg, #e8590c, #ff6b35)',
  aether: 'linear-gradient(135deg, #ff6b35, #ffd580)',
};

type CardKind =
  | { type: 'featured'; project: Project }
  | { type: 'repo'; repo: (typeof githubRepos)[number] };

function GlassCard({ item, index, onOpen }: { item: CardKind; index: number; onOpen?: () => void }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(50);
  const my = useMotionValue(50);

  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = (e.currentTarget as HTMLElement)?.getBoundingClientRect();
    if (!rect) return;
    mx.set(((e.clientX - rect.left) / rect.width) * 100);
    my.set(((e.clientY - rect.top) / rect.height) * 100);
  };

  const isFeatured = item.type === 'featured';
  const name = isFeatured ? item.project.name : item.repo.name;
  const tagline = isFeatured ? item.project.tagline : item.repo.description ?? 'No description provided.';
  const eyebrow = isFeatured ? CATEGORIES[item.project.id] ?? 'Project' : item.repo.language || 'Repo';
  const href = isFeatured ? undefined : item.repo.url;
  const swatch = isFeatured ? SWATCHES[item.project.id] ?? SWATCHES.deepfake : undefined;

  const Wrapper = href ? motion.a : motion.button;

  return (
    <Wrapper
      ref={cardRef as any}
      {...(href ? { href, target: '_blank', rel: 'noreferrer' } : { type: 'button' as const, onClick: onOpen })}
      onPointerMove={onPointerMove}
      data-work-card
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.03, 0.6) }}
      className={`cursor-hover group relative flex shrink-0 flex-col justify-between overflow-hidden rounded-2xl border border-white/10 p-5 text-left backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-cyan/40 ${
        isFeatured ? 'w-[80vw] sm:w-[360px]' : 'w-[70vw] sm:w-[280px]'
      }`}
      style={{
        scrollSnapAlign: 'start',
        background: 'rgba(255, 255, 255, 0.04)',
        boxShadow: 'inset 0 1px 0 0 rgba(255,255,255,0.08), 0 8px 30px rgba(0,0,0,0.35)',
      }}
    >
      {/* specular highlight that follows the pointer */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: `radial-gradient(220px circle at ${mx}% ${my}%, rgba(255,176,32,0.16), transparent 65%)`,
        }}
      />
      <div className="pointer-events-none absolute inset-0 rounded-2xl border border-white/10" />

      <div className="relative z-10">
        {isFeatured && (
          <div className="mb-3 h-10 w-10 rounded-lg" style={{ background: swatch }} aria-hidden />
        )}
        <div className="mb-2 font-mono text-[11px] uppercase tracking-[0.2em] text-pink/80">{eyebrow}</div>
        <h4 className="mb-2 font-display text-lg font-semibold text-ink">{name}</h4>
        <p className="text-xs leading-relaxed text-dim sm:text-sm">{tagline}</p>
      </div>

      {!isFeatured && item.repo.demo && (
        <a
          href={item.repo.demo}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="cursor-hover relative z-10 mt-4 font-mono text-[11px] text-pink/80 hover:text-pink"
        >
          live demo ↗
        </a>
      )}
    </Wrapper>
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
      <motion.div
        ref={ref}
        className="project-modal"
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
      >
        <div className="relative h-40 w-full sm:h-52" style={{ background: SWATCHES[project.id] ?? SWATCHES.deepfake }}>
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
          <div className="mb-2 font-mono text-xs uppercase tracking-[0.2em] text-pink/80">
            {CATEGORIES[project.id] ?? 'Project'} · {project.date}
          </div>
          <h3 className="mb-4 font-display text-2xl font-semibold text-ink sm:text-3xl">{project.name}</h3>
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

  const cards: CardKind[] = [
    ...projects.map((project) => ({ type: 'featured' as const, project })),
    ...githubRepos.map((repo) => ({ type: 'repo' as const, repo })),
  ];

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
    <section id="work" className="relative overflow-hidden bg-bg/35 px-6 py-24 sm:px-12 lg:px-24">
      <div className="mx-auto max-w-6xl">
        <div className="mb-4 flex items-end justify-between gap-6">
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
        <p className="mb-10 max-w-xl text-sm text-dim">
          Every project, one continuous glass shelf — drag or scroll through featured case
          studies and the rest of the GitHub catalogue.
        </p>
      </div>

      <div
        ref={trackRef}
        className="hide-scrollbar flex gap-6 overflow-x-auto pb-6 pl-6 pr-6 sm:pl-12 lg:pl-24"
        style={{ scrollSnapType: 'x mandatory' }}
      >
        {cards.map((item, i) => (
          <GlassCard
            key={item.type === 'featured' ? item.project.id : item.repo.name}
            item={item}
            index={i}
            onOpen={item.type === 'featured' ? () => setOpenId(item.project.id) : undefined}
          />
        ))}
      </div>

      <AnimatePresence>
        {openProject && <ProjectModal project={openProject} onClose={() => setOpenId(null)} />}
      </AnimatePresence>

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
