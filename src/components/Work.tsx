import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { projects, githubRepos, type Project } from '../data/resume';
import { useOutsideClick } from '../hooks/useOutsideClick';
import CardSwap, { Card, type CardSwapRef } from './CardSwap';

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

// Cycling palette for the 14 non-featured repos, so each gets a distinct
// colored swatch instead of one flat gray gradient for all of them.
const REPO_SWATCHES = [
  'linear-gradient(135deg, #ffb020, #e8590c)',
  'linear-gradient(135deg, #ff6b35, #ffd580)',
  'linear-gradient(135deg, #e8590c, #ffd580)',
  'linear-gradient(135deg, #ffd580, #ffb020)',
  'linear-gradient(135deg, #e8590c, #ffb020)',
  'linear-gradient(135deg, #ff6b35, #e8590c)',
];

function repoSwatch(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  return REPO_SWATCHES[hash % REPO_SWATCHES.length];
}

type CardKind =
  | { type: 'featured'; project: Project }
  | { type: 'repo'; repo: (typeof githubRepos)[number] };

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
      className="project-modal-backdrop z-50"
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
            className="cursor-hover absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-sm hover:bg-black/60 transition-colors"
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
          <div className="mb-6 flex flex-wrap gap-2">
            {project.tech.map((t) => (
              <span
                key={t}
                className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-[11px] text-dim"
              >
                {t}
              </span>
            ))}
          </div>

          {project.github && (
            <a
              href={project.github}
              target="_blank"
              rel="noreferrer"
              className="cursor-hover inline-flex items-center gap-2 rounded-full border border-cyan/50 bg-cyan/10 px-6 py-3 font-mono text-xs font-semibold text-cyan transition hover:bg-cyan/20"
            >
              View Code on GitHub ↗
            </a>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

function RepoModal({ repo, onClose }: { repo: (typeof githubRepos)[number]; onClose: () => void }) {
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

  const name = repo.displayName ?? repo.name;

  return (
    <motion.div
      className="project-modal-backdrop z-50"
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
        <div
          className="relative h-40 w-full sm:h-52"
          style={{ background: repoSwatch(repo.name) }}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="cursor-hover absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-sm hover:bg-black/60 transition-colors"
          >
            ✕
          </button>
        </div>
        <div className="p-6 sm:p-8">
          <div className="mb-2 font-mono text-xs uppercase tracking-[0.2em] text-pink/80">
            {repo.language || 'GitHub Repository'}
          </div>
          <h3 className="mb-4 font-display text-2xl font-semibold text-ink sm:text-3xl">{name}</h3>
          <p className="mb-6 text-base leading-relaxed text-cyan/90">{repo.description}</p>

          {repo.highlights.length > 0 && (
            <div className="mb-6">
              <div className="mb-2 font-mono text-[11px] uppercase tracking-[0.15em] text-dim/70">Highlights</div>
              <ul className="space-y-1.5 text-sm leading-relaxed text-dim">
                {repo.highlights.map((h) => (
                  <li key={h} className="flex gap-2">
                    <span className="mt-1 text-cyan/70">&raquo;</span>
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mb-6 flex flex-wrap gap-2">
            {repo.tech.map((t) => (
              <span
                key={t}
                className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-[11px] text-dim"
              >
                {t}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href={repo.url}
              target="_blank"
              rel="noreferrer"
              className="cursor-hover flex items-center gap-2 rounded-full border border-cyan/50 bg-cyan/10 px-6 py-3 font-mono text-xs font-semibold text-cyan transition hover:bg-cyan/20"
            >
              View Code on GitHub ↗
            </a>
            {repo.demo && (
              <a
                href={repo.demo}
                target="_blank"
                rel="noreferrer"
                className="cursor-hover flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan to-amber px-6 py-3 font-mono text-xs font-semibold text-bg transition hover:opacity-90"
              >
                Live Demo ↗
              </a>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Work() {
  const [openId, setOpenId] = useState<string | null>(null);
  const [openRepoName, setOpenRepoName] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [viewMode, setViewMode] = useState<'grid' | 'deck'>('grid');
  const [filter, setFilter] = useState<'all' | 'featured' | 'repos'>('all');

  const scrollRef = useRef<HTMLDivElement>(null);
  const cardSwapRef = useRef<CardSwapRef | null>(null);

  const openProject = projects.find((p) => p.id === openId) ?? null;
  const openRepo = githubRepos.find((r) => r.name === openRepoName) ?? null;

  const allItems: CardKind[] = [
    ...projects.map((project) => ({ type: 'featured' as const, project })),
    ...githubRepos.map((repo) => ({ type: 'repo' as const, repo })),
  ];

  const items = allItems.filter((item) => {
    if (filter === 'featured') return item.type === 'featured';
    if (filter === 'repos') return item.type === 'repo';
    return true;
  });

  const activeItem = items[activeIndex] || items[0];

  const jumpTo = (index: number) => {
    setActiveIndex(index);
    if (viewMode === 'grid') {
      const container = scrollRef.current;
      if (!container) return;
      const cardEl = container.children[index] as HTMLElement;
      if (cardEl) {
        cardEl.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    } else {
      cardSwapRef.current?.jumpTo(index);
    }
  };

  const handleCardClick = (item: CardKind, index: number) => {
    setActiveIndex(index);
    if (item.type === 'featured') {
      setOpenId(item.project.id);
    } else {
      setOpenRepoName(item.repo.name);
    }
  };

  return (
    <section id="work" className="relative overflow-hidden bg-bg/35 px-6 py-24 sm:px-12 lg:px-24">
      <div className="mx-auto max-w-6xl">
        {/* Section Header */}
        <div className="mb-8 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div>
            <h2 className="font-display text-3xl font-semibold text-ink sm:text-4xl">
              My{' '}
              <span className="bg-gradient-to-r from-cyan via-purple to-pink bg-clip-text text-transparent">
                Work
              </span>
            </h2>
            <p className="mt-3 max-w-xl text-sm text-dim">
              Explore machine learning case studies and repositories. Switch view mode to fit your preferred browsing style.
            </p>
          </div>

          {/* View Mode Switcher & Category Filter Tabs */}
          <div className="flex flex-wrap items-center gap-3">
            {/* View Mode Toggle */}
            <div className="flex items-center rounded-full border border-white/15 bg-white/[0.04] p-1 backdrop-blur-md">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`cursor-hover flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-xs transition-all ${
                  viewMode === 'grid'
                    ? 'bg-cyan text-bg font-semibold shadow-md shadow-cyan/20'
                    : 'text-dim hover:text-ink'
                }`}
              >
                Showcase Grid
              </button>
              <button
                type="button"
                onClick={() => setViewMode('deck')}
                className={`cursor-hover flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-xs transition-all ${
                  viewMode === 'deck'
                    ? 'bg-cyan text-bg font-semibold shadow-md shadow-cyan/20'
                    : 'text-dim hover:text-ink'
                }`}
              >
                3D Card Stack
              </button>
            </div>

            {/* Category Filter Tabs */}
            <div className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] p-1 backdrop-blur-md">
              <button
                type="button"
                onClick={() => { setFilter('all'); setActiveIndex(0); }}
                className={`cursor-hover rounded-full px-3 py-1.5 font-mono text-xs transition-all ${
                  filter === 'all'
                    ? 'bg-white/20 text-ink font-semibold'
                    : 'text-dim hover:text-ink'
                }`}
              >
                All ({allItems.length})
              </button>
              <button
                type="button"
                onClick={() => { setFilter('featured'); setActiveIndex(0); }}
                className={`cursor-hover rounded-full px-3 py-1.5 font-mono text-xs transition-all ${
                  filter === 'featured'
                    ? 'bg-white/20 text-ink font-semibold'
                    : 'text-dim hover:text-ink'
                }`}
              >
                Featured ({projects.length})
              </button>
              <button
                type="button"
                onClick={() => { setFilter('repos'); setActiveIndex(0); }}
                className={`cursor-hover rounded-full px-3 py-1.5 font-mono text-xs transition-all ${
                  filter === 'repos'
                    ? 'bg-white/20 text-ink font-semibold'
                    : 'text-dim hover:text-ink'
                }`}
              >
                Repos ({githubRepos.length})
              </button>
            </div>
          </div>
        </div>

        {/* View Mode 1: Clean Showcase Grid + Active Highlight Banner */}
        {viewMode === 'grid' ? (
          <>
            {activeItem && (
              <motion.div
                key={activeItem.type === 'featured' ? activeItem.project.id : activeItem.repo.name}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="mb-8 relative overflow-hidden rounded-3xl border border-cyan/30 bg-gradient-to-r from-white/[0.06] to-white/[0.02] p-6 backdrop-blur-xl sm:p-8"
              >
                <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                  <div className="max-w-2xl">
                    <div className="mb-2 flex items-center gap-3">
                      <span className="font-mono text-xs uppercase tracking-[0.2em] text-pink/90 font-semibold">
                        {activeItem.type === 'featured' ? CATEGORIES[activeItem.project.id] ?? 'Featured Project' : activeItem.repo.language || 'GitHub Repository'}
                      </span>
                      <span className="rounded-full bg-cyan/15 px-3 py-0.5 font-mono text-[11px] text-cyan border border-cyan/30">
                        Project {activeIndex + 1} of {items.length}
                      </span>
                    </div>
                    <h3 className="mb-3 font-display text-2xl font-bold text-ink sm:text-3xl">
                      {activeItem.type === 'featured' ? activeItem.project.name : activeItem.repo.displayName ?? activeItem.repo.name}
                    </h3>
                    <p className="text-sm leading-relaxed text-dim sm:text-base">
                      {activeItem.type === 'featured' ? activeItem.project.tagline : activeItem.repo.description}
                    </p>
                    {activeItem.type === 'repo' && activeItem.repo.highlights.length > 0 && (
                      <ul className="mt-4 space-y-1.5">
                        {activeItem.repo.highlights.map((h) => (
                          <li key={h} className="flex gap-2 text-xs leading-relaxed text-dim sm:text-sm">
                            <span className="mt-1 text-cyan/70">&raquo;</span>
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    {activeItem.type === 'repo' && activeItem.repo.tech.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {activeItem.repo.tech.map((t) => (
                          <span
                            key={t}
                            className="rounded-full border border-cyan/30 bg-cyan/10 px-3 py-1 font-mono text-[11px] text-cyan"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    {activeItem.type === 'featured' ? (
                      <button
                        type="button"
                        onClick={() => setOpenId(activeItem.project.id)}
                        className="cursor-hover flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan to-amber px-6 py-3 font-mono text-xs font-semibold text-bg transition hover:opacity-90 shadow-lg shadow-cyan/25"
                      >
                        Inspect Case Study →
                      </button>
                    ) : (
                      <a
                        href={activeItem.repo.url}
                        target="_blank"
                        rel="noreferrer"
                        className="cursor-hover flex items-center gap-2 rounded-full border border-cyan/50 bg-cyan/10 px-6 py-3 font-mono text-xs font-semibold text-cyan transition hover:bg-cyan/20"
                      >
                        View Code on GitHub ↗
                      </a>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Horizontal Project Carousel / Card Shelf */}
            <div
              ref={scrollRef}
              className="hide-scrollbar flex gap-5 overflow-x-auto py-2 snap-x snap-mandatory"
            >
              {items.map((item, idx) => {
                const isSelected = activeIndex === idx;
                const isFeatured = item.type === 'featured';
                const name = isFeatured ? item.project.name : item.repo.displayName ?? item.repo.name;
                const tagline = isFeatured ? item.project.tagline : item.repo.description;
                const eyebrow = isFeatured ? CATEGORIES[item.project.id] ?? 'Project' : item.repo.language || 'Repo';
                const swatch = isFeatured ? SWATCHES[item.project.id] ?? SWATCHES.deepfake : repoSwatch(item.repo.name);

                return (
                  <motion.div
                    key={isFeatured ? item.project.id : item.repo.name}
                    whileHover={{ y: -4 }}
                    onClick={() => handleCardClick(item, idx)}
                    className={`cursor-hover group relative flex w-[300px] shrink-0 snap-center flex-col justify-between rounded-2xl border p-6 text-left backdrop-blur-xl transition-all duration-300 ${
                      isSelected
                        ? 'border-cyan bg-white/[0.08] shadow-[0_0_30px_rgba(255,176,32,0.25)] ring-1 ring-cyan'
                        : 'border-white/10 bg-white/[0.03] opacity-80 hover:border-white/30 hover:opacity-100'
                    }`}
                  >
                    <div>
                      <div className="mb-3 flex items-center justify-between">
                        <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-pink/80 font-medium">
                          {eyebrow}
                        </span>
                        <div className="h-2 w-2 rounded-full" style={{ background: swatch }} />
                      </div>

                      <h4 className="mb-2 font-display text-lg font-semibold text-ink group-hover:text-cyan transition-colors">
                        {name}
                      </h4>
                      <p className="line-clamp-3 text-xs leading-relaxed text-dim">
                        {tagline}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 font-mono text-xs">
                      <span className="text-cyan/80 group-hover:text-cyan font-medium">
                        {isFeatured ? 'Open details →' : 'View repo ↗'}
                      </span>
                      <span className="text-[10px] text-dim font-mono">
                        #{idx + 1}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </>
        ) : (
          /* View Mode 2: Interactive 3D GSAP CardSwap Deck */
          <div className="relative my-12 flex flex-col items-center justify-center pb-8">
            <div className="relative flex h-[480px] w-full max-w-5xl items-center justify-center">
              <CardSwap
                ref={cardSwapRef}
                width="min(90vw, 480px)"
                height={340}
                cardDistance={40}
                verticalDistance={30}
                skewAmount={3}
                onCardChange={(idx) => setActiveIndex(idx)}
                onCardClick={(idx) => {
                  setActiveIndex(idx);
                  const selected = items[idx];
                  if (selected && selected.type === 'featured') {
                    setOpenId(selected.project.id);
                  } else if (selected && selected.type === 'repo') {
                    setOpenRepoName(selected.repo.name);
                  }
                }}
              >
                {items.map((item, idx) => {
                  const isFeatured = item.type === 'featured';
                  const name = isFeatured ? item.project.name : item.repo.displayName ?? item.repo.name;
                  const tagline = isFeatured ? item.project.tagline : item.repo.description;
                  const eyebrow = isFeatured ? CATEGORIES[item.project.id] ?? 'Project' : item.repo.language || 'Repo';
                  const swatch = isFeatured ? SWATCHES[item.project.id] ?? SWATCHES.deepfake : repoSwatch(item.repo.name);

                  return (
                    <Card
                      key={isFeatured ? item.project.id : item.repo.name}
                      customClass="cursor-hover group flex flex-col justify-between p-6 backdrop-blur-2xl border border-white/15 text-left transition-colors hover:border-cyan/50"
                      style={{
                        background: 'rgba(12, 10, 16, 0.88)',
                        boxShadow: '0 20px 50px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.15)',
                      }}
                    >
                      <div>
                        <div className="mb-4 flex items-center justify-between">
                          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-pink/80">{eyebrow}</span>
                          <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[10px] text-cyan">
                            #{idx + 1}
                          </span>
                        </div>

                        <div className="mb-4 h-12 w-12 rounded-xl" style={{ background: swatch }} />

                        <h3 className="mb-2 font-display text-xl font-semibold text-ink group-hover:text-cyan transition-colors">
                          {name}
                        </h3>
                        <p className="line-clamp-3 text-xs leading-relaxed text-dim sm:text-sm">
                          {tagline}
                        </p>
                      </div>

                      <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 font-mono text-xs">
                        <span className="text-cyan/80 group-hover:text-cyan font-medium">
                          {isFeatured ? 'Click front card to inspect →' : 'View repo ↗'}
                        </span>
                        {!isFeatured && item.repo.demo && (
                          <a
                            href={item.repo.demo}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="text-pink hover:underline"
                          >
                            live demo
                          </a>
                        )}
                      </div>
                    </Card>
                  );
                })}
              </CardSwap>
            </div>
          </div>
        )}

        {/* Global Jump-to Dot Bar Navigation & Arrow Buttons */}
        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 sm:flex-row">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Previous project"
              onClick={() => jumpTo((activeIndex - 1 + items.length) % items.length)}
              className="cursor-hover flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-dim transition-colors hover:border-cyan hover:text-cyan"
            >
              ←
            </button>
            <button
              type="button"
              aria-label="Next project"
              onClick={() => jumpTo((activeIndex + 1) % items.length)}
              className="cursor-hover flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-dim transition-colors hover:border-cyan hover:text-cyan"
            >
              →
            </button>
            <span className="font-mono text-xs text-dim">
              Project <strong className="text-cyan">{activeIndex + 1}</strong> of {items.length}
            </span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto max-w-full py-1">
            {items.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Jump to project ${idx + 1}`}
                onClick={() => jumpTo(idx)}
                className={`h-2.5 rounded-full transition-all duration-300 ${
                  activeIndex === idx ? 'w-8 bg-cyan' : 'w-2.5 bg-white/20 hover:bg-white/40'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {openProject && <ProjectModal project={openProject} onClose={() => setOpenId(null)} />}
        {openRepo && <RepoModal repo={openRepo} onClose={() => setOpenRepoName(null)} />}
      </AnimatePresence>
    </section>
  );
}
