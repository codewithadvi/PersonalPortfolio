import { motion } from 'framer-motion';
import { experience } from '../data/resume';

export default function Experience() {
  return (
    <section id="experience" className="relative bg-bg px-6 py-24 sm:px-12 lg:px-24">
      <motion.h2
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.5 }}
        className="mb-16 font-display text-3xl font-semibold text-ink sm:text-4xl"
      >
        Experience
      </motion.h2>

      <div className="mx-auto flex max-w-4xl flex-col gap-14">
        {experience.map((e, i) => (
          <motion.div
            key={e.id}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.5, delay: i * 0.08 }}
            className="grid grid-cols-1 gap-2 border-b border-white/10 pb-10 sm:grid-cols-[140px_1fr] sm:gap-8"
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
                    className="rounded-full border border-cyan/30 px-3 py-1 font-mono text-[11px] text-cyan/90"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
