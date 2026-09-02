import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function ResearchTeaser() {
  return (
    <section id="research" className="relative bg-bg/40 px-6 py-24 sm:px-12 lg:px-24">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.5 }}
        className="mx-auto max-w-5xl rounded-3xl border border-white/10 bg-white/[0.02] p-8 sm:p-12"
      >
        <div className="mb-3 font-mono text-xs uppercase tracking-[0.25em] text-cyan font-semibold">
          Research
        </div>
        <h2 className="font-display text-3xl font-semibold text-ink sm:text-4xl">
          I want to turn neural networks from{' '}
          <span className="text-dim line-through decoration-2">black boxes</span>{' '}
          into{' '}
          <span className="bg-gradient-to-r from-cyan via-purple to-pink bg-clip-text text-transparent">
            glass boxes
          </span>
          .
        </h2>
        <p className="mt-5 max-w-3xl text-sm leading-relaxed text-dim sm:text-base">
          I want to know what a neural network is actually tracking when it fires — what
          feature a neuron represents, which circuit just activated, what's controlling it,
          and whether I can reach in and tinker with it on purpose. That's{' '}
          <span className="text-ink">mechanistic interpretability</span>,{' '}
          <span className="text-ink">AI alignment</span>,{' '}
          <span className="text-ink">scalable oversight</span>, and{' '}
          <span className="text-ink">induction circuits</span> to a reviewer — to me it's just
          making sure I actually understand the thing I built, not just that it works.
          Alongside that, 6 publications across computer vision, edge/IoT systems, and
          reinforcement learning.
        </p>
        <Link
          to="/research"
          className="cursor-hover mt-8 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan to-amber px-6 py-3 font-mono text-sm font-bold text-bg shadow-lg shadow-cyan/25 transition hover:opacity-90"
        >
          See a deep dive into my research
          <span>↗</span>
        </Link>
      </motion.div>
    </section>
  );
}
