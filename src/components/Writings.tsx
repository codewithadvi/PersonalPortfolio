import { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { blogPosts, type BlogPost } from '../data/resume';
import { useOutsideClick } from '../hooks/useOutsideClick';

export const CloseIcon = () => {
  return (
    <motion.svg
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.05 } }}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4 text-bg dark:text-ink"
    >
      <path stroke="none" d="M0 0h24v24H0z" fill="none" />
      <path d="M18 6l-12 12" />
      <path d="M6 6l12 12" />
    </motion.svg>
  );
};

export default function Writings() {
  const [active, setActive] = useState<BlogPost | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const modalRef = useRef<HTMLDivElement>(null);
  const id = useId();

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setActive(null);
      }
    }

    if (active) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [active]);

  useOutsideClick(modalRef, () => setActive(null));

  return (
    <section id="writings" className="relative bg-bg/40 px-6 py-24 sm:px-12 lg:px-24">
      <div id="blog-posts" className="mx-auto max-w-6xl">
        {/* Header & View Switcher */}
        <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end border-b border-white/10 pb-6">
          <div>
            <div className="mb-2 font-mono text-xs uppercase tracking-[0.25em] text-cyan font-semibold">
              ✦ Spotify Music Player &amp; Grid View
            </div>
            <h3 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
              Writings on{' '}
              <span className="bg-gradient-to-r from-cyan via-purple to-pink bg-clip-text text-transparent">
                Medium
              </span>
            </h3>
          </div>

          <div className="flex items-center gap-3">
            {/* View Mode Toggle */}
            <div className="flex items-center rounded-full border border-white/15 bg-white/[0.04] p-1 backdrop-blur-md">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`cursor-hover rounded-full px-4 py-1.5 font-mono text-xs transition-all ${
                  viewMode === 'grid'
                    ? 'bg-cyan text-bg font-semibold shadow-md shadow-cyan/20'
                    : 'text-dim hover:text-ink'
                }`}
              >
                Album Grid
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`cursor-hover rounded-full px-4 py-1.5 font-mono text-xs transition-all ${
                  viewMode === 'list'
                    ? 'bg-cyan text-bg font-semibold shadow-md shadow-cyan/20'
                    : 'text-dim hover:text-ink'
                }`}
              >
                Tracklist
              </button>
            </div>

            <div className="font-mono text-xs text-dim">
              {blogPosts.length} Track Releases
            </div>
          </div>
        </div>

        {/* Modal Backdrop & Expanded Card View */}
        <AnimatePresence>
          {active && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/70 backdrop-blur-md h-full w-full z-40"
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {active ? (
            <div className="fixed inset-0 grid place-items-center z-50 p-4 sm:p-6 overflow-y-auto">
              <motion.div
                layoutId={`card-${active.title}-${id}`}
                ref={modalRef}
                className="relative w-full max-w-[540px] h-fit max-h-[85vh] flex flex-col bg-[#120e1a] border border-cyan/40 shadow-[0_0_60px_rgba(255,176,32,0.3)] rounded-3xl overflow-hidden"
              >
                <motion.button
                  key={`button-close-${id}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute top-4 right-4 z-50 flex items-center justify-center bg-black/60 hover:bg-black/80 text-white rounded-full h-8 w-8 backdrop-blur-md transition-colors border border-white/20"
                  onClick={() => setActive(null)}
                >
                  <CloseIcon />
                </motion.button>

                {/* Expandable Image Cover */}
                <motion.div layoutId={`image-${active.title}-${id}`} className="relative h-64 sm:h-72 w-full overflow-hidden">
                  <img
                    src={active.image || '/img/lora.webp'}
                    alt={active.title}
                    className="w-full h-full object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#120e1a] via-[#120e1a]/40 to-transparent" />
                </motion.div>

                {/* Expandable Content Header */}
                <div className="p-6 sm:p-7 relative z-10 -mt-6">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
                    <div>
                      <motion.h3
                        layoutId={`title-${active.title}-${id}`}
                        className="font-display font-bold text-xl sm:text-2xl text-ink leading-tight mb-2"
                      >
                        {active.title}
                      </motion.h3>
                      <motion.p
                        layoutId={`description-${active.description}-${id}`}
                        className="font-mono text-xs text-pink/90 font-medium uppercase tracking-wider"
                      >
                        Medium Article &middot; {active.date}
                      </motion.p>
                    </div>

                    <motion.a
                      layout
                      href={active.url}
                      target="_blank"
                      rel="noreferrer"
                      className="shrink-0 px-6 py-3 text-xs rounded-full font-mono font-bold bg-gradient-to-r from-cyan to-amber hover:opacity-90 text-bg transition-all shadow-lg shadow-cyan/25 flex items-center justify-center gap-2"
                    >
                      <span>Read on Medium</span>
                      <span>↗</span>
                    </motion.a>
                  </div>

                  {/* Article Detailed Description */}
                  <motion.div
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-dim text-xs sm:text-sm leading-relaxed max-h-40 overflow-y-auto pr-2 space-y-3 font-mono border-t border-white/10 pt-4 mt-2"
                  >
                    <p>{active.description}</p>

                    {active.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-2">
                        {active.tags.map((t) => (
                          <span key={t} className="rounded-full border border-cyan/30 bg-cyan/10 px-3 py-1 text-[11px] font-mono text-cyan">
                            #{t}
                          </span>
                        ))}
                      </div>
                    )}
                  </motion.div>
                </div>
              </motion.div>
            </div>
          ) : null}
        </AnimatePresence>

        {/* Grid or Tracklist Layout */}
        {viewMode === 'grid' ? (
          /* Grid Approach - Album Cards */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {blogPosts.map((card) => (
              <motion.div
                layoutId={`card-${card.title}-${id}`}
                key={card.title}
                onClick={() => setActive(card)}
                className="group cursor-hover p-4 flex flex-col justify-between border border-white/10 hover:border-cyan/50 bg-[#0e0b14]/80 hover:bg-[#161120] rounded-2xl transition-all duration-300 backdrop-blur-xl shadow-lg hover:shadow-[0_0_30px_rgba(255,176,32,0.18)]"
              >
                <div className="flex gap-4 flex-col w-full">
                  {/* Album Cover Art */}
                  <motion.div layoutId={`image-${card.title}-${id}`} className="relative h-48 w-full rounded-xl overflow-hidden border border-white/10 bg-black/40">
                    <img
                      src={card.image || '/img/lora.webp'}
                      alt={card.title}
                      className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                    {/* Play Overlay */}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                      <div className="h-12 w-12 rounded-full bg-cyan flex items-center justify-center text-bg font-bold text-sm shadow-xl transform group-hover:scale-110 transition-transform">
                        ▶
                      </div>
                    </div>
                  </motion.div>

                  {/* Album Details */}
                  <div className="flex flex-col gap-1 mt-1">
                    <motion.h3
                      layoutId={`title-${card.title}-${id}`}
                      className="font-display font-semibold text-ink text-base line-clamp-2 leading-snug group-hover:text-cyan transition-colors"
                    >
                      {card.title}
                    </motion.h3>
                    <motion.p
                      layoutId={`description-${card.description}-${id}`}
                      className="font-mono text-xs text-dim line-clamp-2 mt-1 leading-relaxed"
                    >
                      {card.description}
                    </motion.p>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3 font-mono text-xs">
                  <span className="text-pink/80 font-medium">{card.date}</span>
                  <span className="px-3 py-1 text-xs rounded-full font-bold bg-cyan/15 group-hover:bg-cyan group-hover:text-bg text-cyan transition-colors border border-cyan/30">
                    Stream Article ↗
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          /* Tracklist Approach - Spotify Song Rows */
          <div className="flex flex-col gap-3">
            {blogPosts.map((card, index) => (
              <motion.div
                layoutId={`card-${card.title}-${id}`}
                key={`card-${card.title}-${id}`}
                onClick={() => setActive(card)}
                className="cursor-hover group p-4 flex items-center justify-between gap-4 border border-white/10 hover:border-cyan/40 bg-[#0e0b14]/80 hover:bg-[#161120] rounded-2xl transition-all duration-300 backdrop-blur-xl"
              >
                <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
                  <span className="font-mono text-xs font-semibold text-dim/60 w-5 text-center shrink-0">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <motion.div layoutId={`image-${card.title}-${id}`} className="relative h-12 w-12 sm:h-14 sm:w-14 shrink-0 rounded-xl overflow-hidden border border-white/10 bg-black/40">
                    <img
                      src={card.image || '/img/lora.webp'}
                      alt={card.title}
                      className="h-full w-full object-cover object-center"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="text-cyan text-xs font-bold">▶</span>
                    </div>
                  </motion.div>
                  <div className="min-w-0 flex-1">
                    <motion.h3
                      layoutId={`title-${card.title}-${id}`}
                      className="font-display font-semibold text-ink text-sm sm:text-base truncate leading-snug group-hover:text-cyan transition-colors"
                    >
                      {card.title}
                    </motion.h3>
                    <motion.p
                      layoutId={`description-${card.description}-${id}`}
                      className="font-mono text-xs text-dim truncate mt-0.5 leading-normal"
                    >
                      {card.description}
                    </motion.p>
                  </div>
                </div>

                <div className="flex items-center gap-3 sm:gap-4 shrink-0">
                  <span className="font-mono text-xs text-dim/70 hidden md:inline">{card.date}</span>
                  <span className="px-3 py-1.5 text-xs rounded-full font-bold bg-cyan/15 group-hover:bg-cyan group-hover:text-bg text-cyan transition-colors border border-cyan/30">
                    Stream Article ↗
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
