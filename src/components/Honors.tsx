import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { honors } from '../data/resume';
import EvervaultCard from './EvervaultCard';

/**
 * Honors & Awards grid + a compact "Research Interests" block folded in
 * from the now-deleted /research page's honest framing text.
 */
export default function Honors() {
  return (
    <section id="honors" className="relative bg-bg/40 px-6 py-24 sm:px-12 lg:px-24">
      <motion.h2
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.5 }}
        className="mb-16 font-display text-3xl font-semibold text-ink sm:text-4xl"
      >
        Honors{' '}
        <span className="bg-gradient-to-r from-cyan via-purple to-pink bg-clip-text text-transparent">
          &amp; Awards
        </span>
      </motion.h2>

      <div className="mx-auto grid max-w-5xl gap-6 sm:grid-cols-3">
        {honors.map((h, i) => (
          <motion.div
            key={h.event}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.5, delay: i * 0.08 }}
            className="relative rounded-2xl border border-white/10 bg-white/[0.02] transition-all duration-300 hover:-translate-y-1 hover:border-cyan/40 hover:shadow-[0_0_30px_rgba(0,240,255,0.12)]"
          >
            <EvervaultCard className="rounded-2xl p-6" radius={160}>
              <div className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-pink/80">
                {h.date}
              </div>
              <h3 className="mb-2 font-display text-lg font-semibold text-ink">{h.title}</h3>
              <p className="text-sm leading-relaxed text-dim">{h.event}</p>
              {h.scale && (
                <p className="mt-3 border-t border-white/10 pt-3 text-xs leading-relaxed text-dim/70">
                  {h.scale}
                </p>
              )}
              {h.link && (
                <a
                  href={h.link}
                  target="_blank"
                  rel="noreferrer"
                  className="cursor-hover mt-3 inline-flex items-center gap-1 font-mono text-xs text-cyan transition hover:text-ink after:absolute after:inset-0"
                >
                  {h.link.includes('/in/') ? 'View LinkedIn profile' : h.link.includes('linkedin.com') ? 'View LinkedIn post' : 'Official portal'} ↗
                </a>
              )}
            </EvervaultCard>
          </motion.div>
        ))}
      </div>

      <motion.div
        id="research-interests"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.5 }}
        className="mx-auto mt-16 max-w-5xl rounded-2xl border border-white/10 bg-white/[0.02] p-8"
      >
        <div className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-cyan/80">
          Research Interests
        </div>
        <p className="max-w-3xl text-sm leading-relaxed text-dim sm:text-base">
          Mechanistic interpretability, AI alignment, scalable oversight. Turning neural
          networks from black boxes into glass ones. More on{' '}
          <Link to="/research" className="cursor-hover text-cyan hover:text-ink">
            the research page
          </Link>
          .
        </p>
      </motion.div>
    </section>
  );
}
