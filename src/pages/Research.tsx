import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { publications } from '../data/resume';
import Footer from '../components/Footer';

const INTERESTS = [
  {
    name: 'Mechanistic Interpretability',
    blurb: 'Opening the box up and reading what a neuron or a head is actually tracking, instead of trusting the output.',
  },
  {
    name: 'AI Alignment',
    blurb: 'Making sure a capable system does what I actually meant, not just what I typed.',
  },
  {
    name: 'Scalable Oversight',
    blurb: 'Figuring out how to check work I might not be smart enough to check by hand anymore.',
  },
  {
    name: 'Induction Circuits',
    blurb: 'The small circuits inside a transformer that let it go "I\'ve seen this pattern before" mid-sentence — one of the few things in deep learning I feel like I can actually point at.',
  },
];

export default function Research() {
  return (
    <div className="relative w-full">
      <section className="relative bg-bg/40 px-6 pb-16 pt-32 sm:px-12 sm:pt-40 lg:px-24">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mx-auto max-w-4xl"
        >
          <Link
            to="/"
            className="cursor-hover mb-8 inline-flex items-center gap-2 font-mono text-xs text-dim transition hover:text-ink"
          >
            &larr; back home
          </Link>
          <div className="mb-3 font-mono text-xs uppercase tracking-[0.25em] text-cyan font-semibold">
            Research
          </div>
          <h1 className="font-display text-4xl font-semibold text-ink sm:text-5xl">
            Turning neural networks from{' '}
            <span className="text-dim line-through decoration-2">black boxes</span>{' '}
            into{' '}
            <span className="bg-gradient-to-r from-cyan via-purple to-pink bg-clip-text text-transparent">
              glass boxes
            </span>
            .
          </h1>
          <p className="mt-6 max-w-3xl text-sm leading-relaxed text-dim sm:text-base">
            I want to know what a neural network is actually doing when it works — which
            features a given neuron or head is tracking, which circuit just activated, what's
            controlling that, and whether I can reach in and tinker with it on purpose instead of
            by accident. Not "the loss went down," but an actual answer to "what just happened
            in there."
          </p>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-dim sm:text-base">
            Day job: ML Intern at ISRO, building adversarial-robust, anomaly-detecting transformer
            systems for satellite ground-segment traffic — pretraining BERT on a custom HTTP
            corpus, running classification and clustering heads on a frozen encoder to catch both
            known and zero-day attack patterns, and closing the loop with an LLM-in-the-loop
            continual-learning pipeline for low-confidence requests. That's the work that gave me
            this itch in the first place. This is an emerging direction for me, not a finished
            specialty — I'm early, and I'd rather say that honestly than dress it up.
          </p>
        </motion.div>
      </section>

      <section className="relative bg-bg/40 px-6 py-16 sm:px-12 lg:px-24">
        <div className="mx-auto max-w-5xl">
          <h2 className="mb-8 font-display text-2xl font-semibold text-ink sm:text-3xl">
            What I'm most interested in
          </h2>
          <div className="grid gap-5 sm:grid-cols-2">
            {INTERESTS.map((interest, i) => (
              <motion.div
                key={interest.name}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
                className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 transition hover:border-cyan/40"
              >
                <h3 className="font-display text-lg font-semibold text-ink">{interest.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-dim">{interest.blurb}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative bg-bg/40 px-6 py-16 sm:px-12 lg:px-24">
        <div className="mx-auto max-w-5xl">
          <h2 className="mb-2 font-display text-2xl font-semibold text-ink sm:text-3xl">
            Publications
          </h2>
          <p className="mb-8 text-sm text-dim">
            {publications.length} papers across computer vision, edge/IoT systems, and reinforcement learning.
          </p>
          <div className="flex flex-col gap-4">
            {publications.map((pub, i) => (
              <motion.div
                key={pub.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.4, delay: i * 0.04 }}
                className="group rounded-2xl border border-white/10 bg-white/[0.02] p-6 transition hover:border-cyan/40"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div className="flex-1">
                    <h3 className="font-display text-base font-semibold leading-snug text-ink sm:text-lg">
                      {pub.title}
                    </h3>
                    <p className="mt-2 font-mono text-xs text-dim sm:text-sm">{pub.venue}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full border px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider ${
                      pub.status === 'Published'
                        ? 'border-cyan/40 bg-cyan/10 text-cyan'
                        : 'border-amber/40 bg-amber/10 text-amber'
                    }`}
                  >
                    {pub.status}
                  </span>
                </div>
                {pub.doi && (
                  <a
                    href={`https://doi.org/${pub.doi}`}
                    target="_blank"
                    rel="noreferrer"
                    className="cursor-hover mt-4 inline-flex items-center gap-2 font-mono text-xs text-cyan transition hover:text-ink"
                  >
                    DOI: {pub.doi} ↗
                  </a>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
