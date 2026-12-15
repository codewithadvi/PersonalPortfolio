import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { projects, githubRepos } from '../data/resume';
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

// Cycling palette for repos so each gets a distinct colored swatch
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

export type UnifiedProject = {
  id: string;
  name: string;
  date: string;
  category: string;
  tagline: string;
  problem: string;
  approach: string;
  pipeline: string[];
  outcome: string;
  tech: string[];
  highlights?: string[];
  github: string;
  demo?: string;
  swatch: string;
  isFeatured: boolean;
};

function GitHubIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function ModelCardModal({ project, onClose }: { project: UnifiedProject; onClose: () => void }) {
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
        <div className="relative h-40 w-full sm:h-52" style={{ background: project.swatch }}>
          {project.github && (
            <a
              href={project.github}
              target="_blank"
              rel="noreferrer"
              className="cursor-hover absolute right-16 top-4 flex h-9 items-center gap-1.5 rounded-full bg-black/50 px-3.5 text-white backdrop-blur-sm hover:bg-black/75 transition-colors font-mono text-xs font-medium border border-white/20"
            >
              <GitHubIcon className="h-3.5 w-3.5" />
              <span>GitHub ↗</span>
            </a>
          )}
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
          <div className="mb-2 flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.2em] text-pink/80">
            <span>{project.category}</span>
            <span>·</span>
            <span>{project.date}</span>
            {project.isFeatured && (
              <span className="ml-1 rounded-full bg-amber/20 border border-amber/40 px-2 py-0.5 font-mono text-[10px] text-amber uppercase tracking-wider">
                Pinned Feature
              </span>
            )}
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
            <ol className="space-y-1.5 text-sm leading-relaxed text-dim">
              {project.pipeline.map((step, i) => (
                <li key={i} className="flex gap-2">
                  <span className="font-mono text-cyan/80 shrink-0">{String(i + 1).padStart(2, '0')}.</span>
                  <span>{step}</span>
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

          <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-white/10">
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noreferrer"
                className="cursor-hover inline-flex items-center gap-2.5 rounded-full border border-cyan/60 bg-cyan/15 px-6 py-3 font-mono text-xs font-semibold text-cyan transition hover:bg-cyan/25 hover:border-cyan shadow-md shadow-cyan/15"
              >
                <GitHubIcon className="h-4 w-4" />
                <span>See more on GitHub ↗</span>
              </a>
            )}
            {project.demo && (
              <a
                href={project.demo}
                target="_blank"
                rel="noreferrer"
                className="cursor-hover inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan to-amber px-6 py-3 font-mono text-xs font-semibold text-bg transition hover:opacity-90 shadow-md shadow-amber/20"
              >
                <span>Live Demo ↗</span>
              </a>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Work() {
  const [openItem, setOpenItem] = useState<UnifiedProject | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [viewMode, setViewMode] = useState<'grid' | 'deck'>('grid');
  const [filter, setFilter] = useState<'all' | 'featured' | 'repos'>('all');

  const scrollRef = useRef<HTMLDivElement>(null);
  const cardSwapRef = useRef<CardSwapRef | null>(null);

  const baseItems: UnifiedProject[] = [
    ...projects.map((project) => ({
      id: project.id,
      name: project.name,
      date: project.date,
      category: project.category ?? CATEGORIES[project.id] ?? 'Featured Project',
      tagline: project.tagline,
      problem: project.problem,
      approach: project.approach,
      pipeline: project.pipeline,
      outcome: project.outcome,
      tech: project.tech,
      github: project.github ?? 'https://github.com/codewithadvi',
      demo: project.demo,
      swatch: SWATCHES[project.id] ?? SWATCHES.deepfake,
      isFeatured: true,
    })),
    ...githubRepos.map((repo) => ({
      id: repo.name,
      name: repo.displayName ?? repo.name,
      date: repo.date ?? '2025',
      category: repo.category ?? repo.language ?? 'GitHub Repository',
      tagline: repo.tagline ?? repo.description,
      problem: repo.problem,
      approach: repo.approach,
      pipeline: repo.pipeline,
      outcome: repo.outcome,
      tech: repo.tech,
      highlights: repo.highlights,
      github: repo.url,
      demo: repo.demo,
      swatch: repoSwatch(repo.name),
      isFeatured: false,
    })),
  ];

  const [allItems, setAllItems] = useState<UnifiedProject[]>(baseItems);

  // Automatically fetch public repos from GitHub at runtime so new repos are added automatically!
  useEffect(() => {
    let isMounted = true;

    async function fetchLiveGithubRepos() {
      try {
        const cached = sessionStorage.getItem('codewithadvi_repos_cache');
        if (cached) {
          const { data, timestamp } = JSON.parse(cached);
          if (Date.now() - timestamp < 15 * 60 * 1000 && Array.isArray(data)) {
            processRepos(data);
            return;
          }
        }

        const res = await fetch('https://api.github.com/users/codewithadvi/repos?sort=updated&per_page=100');
        if (!res.ok) return;
        const repos = await res.json();
        if (Array.isArray(repos) && isMounted) {
          try {
            sessionStorage.setItem('codewithadvi_repos_cache', JSON.stringify({ data: repos, timestamp: Date.now() }));
          } catch {
            // ignore sessionStorage quota errors
          }
          processRepos(repos);
        }
      } catch {
        // Silently keep curated baseItems on network/quota failure
      }
    }

    function processRepos(repos: any[]) {
      if (!isMounted) return;
      const existingNames = new Set(baseItems.map((item) => item.id.toLowerCase()));
      const newItems: UnifiedProject[] = [];

      for (const r of repos) {
        if (r.fork) continue; // skip third-party forks
        const lowerName = r.name.toLowerCase();
        if (existingNames.has(lowerName)) continue;

        // Auto-format any new repository pushed to GitHub
        const cleanName = r.name.replace(/[-_]/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase());
        const createdDate = r.created_at
          ? new Date(r.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
          : '2026';
        const topics = Array.isArray(r.topics) && r.topics.length > 0 ? r.topics : [];
        const techList = topics.length > 0 ? topics : [r.language || 'Code'];

        newItems.push({
          id: r.name,
          name: cleanName,
          date: createdDate,
          category: r.language ? `${r.language} / Open Source` : 'Open Source',
          tagline: r.description || `Open-source software repository by Advithiya on GitHub.`,
          problem: `Engineering and open-source architecture for ${cleanName}.`,
          approach: `Built with ${r.language || 'modern software patterns'}${topics.length > 0 ? ` utilizing ${topics.join(', ')}` : ''}, organized for clean reproducibility.`,
          pipeline: [
            'Architecture design & repository initialization',
            'Core logic implementation & testing',
            'Continuous integration, documentation & public release on GitHub',
          ],
          outcome: `Published as open-source software on GitHub with version control and public codebase access.`,
          tech: techList,
          github: r.html_url,
          demo: r.homepage || undefined,
          swatch: repoSwatch(r.name),
          isFeatured: false,
        });
      }

      if (newItems.length > 0 && isMounted) {
        setAllItems([...baseItems, ...newItems]);
      }
    }

    fetchLiveGithubRepos();

    return () => {
      isMounted = false;
    };
  }, []);

  const items = allItems.filter((item) => {
    if (filter === 'featured') return item.isFeatured;
    if (filter === 'repos') return !item.isFeatured;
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

  const handleCardClick = (item: UnifiedProject, index: number) => {
    setActiveIndex(index);
    setOpenItem(item);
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
              Explore machine learning case studies and repositories. Click any card to inspect its full model card, or use the GitHub logo to view its source repo directly.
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
                Featured ({baseItems.filter(i => i.isFeatured).length})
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
                Repos ({allItems.filter(i => !i.isFeatured).length})
              </button>
            </div>
          </div>
        </div>

        {/* View Mode 1: Clean Showcase Grid + Active Highlight Banner */}
        {viewMode === 'grid' ? (
          <>
            {activeItem && (
              <motion.div
                key={activeItem.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="mb-8 relative overflow-hidden rounded-3xl border border-cyan/30 bg-gradient-to-r from-white/[0.06] to-white/[0.02] p-6 backdrop-blur-xl sm:p-8"
              >
                <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                  <div className="max-w-2xl">
                    <div className="mb-2 flex items-center gap-3">
                      <span className="font-mono text-xs uppercase tracking-[0.2em] text-pink/90 font-semibold">
                        {activeItem.category}
                      </span>
                      <span className="rounded-full bg-cyan/15 px-3 py-0.5 font-mono text-[11px] text-cyan border border-cyan/30">
                        Project {activeIndex + 1} of {items.length}
                      </span>
                    </div>
                    <h3 className="mb-3 font-display text-2xl font-bold text-ink sm:text-3xl">
                      {activeItem.name}
                    </h3>
                    <p className="text-sm leading-relaxed text-dim sm:text-base">
                      {activeItem.tagline}
                    </p>
                    <p className="mt-3 text-xs leading-relaxed text-dim/80 sm:text-sm">
                      <strong className="text-cyan/90 font-medium">Outcome:</strong> {activeItem.outcome}
                    </p>
                    {activeItem.tech.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {activeItem.tech.map((t) => (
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

                  <div className="flex shrink-0 flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setOpenItem(activeItem)}
                      className="cursor-hover flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan to-amber px-6 py-3 font-mono text-xs font-semibold text-bg transition hover:opacity-90 shadow-lg shadow-cyan/25"
                    >
                      Inspect Model Card →
                    </button>
                    <a
                      href={activeItem.github}
                      target="_blank"
                      rel="noreferrer"
                      className="cursor-hover flex items-center gap-2 rounded-full border border-cyan/50 bg-cyan/10 px-5 py-3 font-mono text-xs font-semibold text-cyan transition hover:bg-cyan/20"
                    >
                      <GitHubIcon className="h-4 w-4" />
                      <span>See more on GitHub ↗</span>
                    </a>
                    {activeItem.demo && (
                      <a
                        href={activeItem.demo}
                        target="_blank"
                        rel="noreferrer"
                        className="cursor-hover flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-3 font-mono text-xs font-medium text-ink transition hover:bg-white/10"
                      >
                        Live Demo ↗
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

                return (
                  <motion.div
                    key={item.id}
                    whileHover={{ y: -4 }}
                    onClick={() => handleCardClick(item, idx)}
                    className={`cursor-hover group relative flex w-[310px] shrink-0 snap-center flex-col justify-between rounded-2xl border p-6 text-left backdrop-blur-xl transition-all duration-300 ${
                      isSelected
                        ? 'border-cyan bg-white/[0.08] shadow-[0_0_30px_rgba(255,176,32,0.25)] ring-1 ring-cyan'
                        : 'border-white/10 bg-white/[0.03] opacity-85 hover:border-white/30 hover:opacity-100'
                    }`}
                  >
                    <div>
                      <div className="mb-3 flex items-center justify-between">
                        <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-pink/80 font-medium truncate max-w-[220px]">
                          {item.category}
                        </span>
                        <div className="h-2.5 w-2.5 rounded-full shrink-0" style={{ background: item.swatch }} />
                      </div>

                      <h4 className="mb-2 font-display text-lg font-semibold text-ink group-hover:text-cyan transition-colors">
                        {item.name}
                      </h4>
                      <p className="line-clamp-3 text-xs leading-relaxed text-dim">
                        {item.tagline}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 font-mono text-xs">
                      <span className="text-cyan/90 group-hover:text-cyan font-medium flex items-center gap-1">
                        Inspect model card →
                      </span>
                      <div className="flex items-center gap-2">
                        <a
                          href={item.github}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          title="See more on GitHub"
                          aria-label="See more on GitHub"
                          className="cursor-hover flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-white/5 text-dim hover:border-cyan hover:text-cyan hover:bg-cyan/10 transition-colors"
                        >
                          <GitHubIcon className="h-3.5 w-3.5" />
                        </a>
                        <span className="text-[10px] text-dim/70 font-mono">
                          #{idx + 1}
                        </span>
                      </div>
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
                  if (selected) {
                    setOpenItem(selected);
                  }
                }}
              >
                {items.map((item, idx) => (
                  <Card
                    key={item.id}
                    customClass="cursor-hover group flex flex-col justify-between p-6 backdrop-blur-2xl border border-white/15 text-left transition-colors hover:border-cyan/50"
                    style={{
                      background: 'rgba(12, 10, 16, 0.88)',
                      boxShadow: '0 20px 50px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.15)',
                    }}
                  >
                    <div>
                      <div className="mb-4 flex items-center justify-between">
                        <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-pink/80 truncate max-w-[280px]">
                          {item.category}
                        </span>
                        <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[10px] text-cyan">
                          #{idx + 1}
                        </span>
                      </div>

                      <div className="mb-4 h-12 w-12 rounded-xl" style={{ background: item.swatch }} />

                      <h3 className="mb-2 font-display text-xl font-semibold text-ink group-hover:text-cyan transition-colors">
                        {item.name}
                      </h3>
                      <p className="line-clamp-3 text-xs leading-relaxed text-dim sm:text-sm">
                        {item.tagline}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 font-mono text-xs">
                      <span className="text-cyan/80 group-hover:text-cyan font-medium">
                        Click to inspect model card →
                      </span>
                      <div className="flex items-center gap-2">
                        <a
                          href={item.github}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          title="See more on GitHub"
                          aria-label="See more on GitHub"
                          className="cursor-hover flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-white/5 text-dim hover:border-cyan hover:text-cyan hover:bg-cyan/10 transition-colors"
                        >
                          <GitHubIcon className="h-3.5 w-3.5" />
                        </a>
                        {item.demo && (
                          <a
                            href={item.demo}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="text-pink hover:underline text-xs"
                          >
                            live demo
                          </a>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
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
        {openItem && <ModelCardModal project={openItem} onClose={() => setOpenItem(null)} />}
      </AnimatePresence>
    </section>
  );
}
