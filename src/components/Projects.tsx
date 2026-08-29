import { useRef, type MouseEvent } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { projects } from '../data/resume';

const CATEGORIES: Record<string, string> = {
  deepfake: 'AI / Deepfake Detection',
  aletheia: 'Agentic AI / Fairness',
  aether: 'Full-Stack / Research Tools',
};

function ProjectCard({ project, index }: { project: (typeof projects)[number]; index: number }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const onMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    el.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={onMouseMove}
      onClick={() => navigate(`/projects#${project.id}`)}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="project-card cursor-hover group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02] p-8 transition-colors hover:border-cyan/40"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            'radial-gradient(320px circle at var(--mx, 50%) var(--my, 50%), rgba(0,240,255,0.12), transparent 70%)',
        }}
      />
      <div className="relative">
        <div className="mb-6 font-display text-5xl font-bold text-white/10">
          {String(index + 1).padStart(2, '0')}
        </div>
        <div className="mb-2 font-mono text-xs uppercase tracking-[0.2em] text-pink/80">
          {CATEGORIES[project.id] ?? 'Project'}
        </div>
        <h3 className="mb-3 font-display text-2xl font-semibold text-ink">{project.name}</h3>
        <p className="mb-6 text-sm leading-relaxed text-dim">{project.tagline}</p>
        <div className="flex flex-wrap gap-2">
          {project.tech.map((t) => (
            <span
              key={t}
              className="rounded-full border border-white/10 px-3 py-1 font-mono text-[11px] text-dim"
            >
              {t}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

export default function Projects() {
  return (
    <section id="projects" className="relative bg-bg px-6 py-24 sm:px-12 lg:px-24">
      <motion.h2
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.5 }}
        className="mb-16 font-display text-3xl font-semibold text-ink sm:text-4xl"
      >
        Projects
      </motion.h2>

      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((p, i) => (
          <ProjectCard key={p.id} project={p} index={i} />
        ))}
      </div>
    </section>
  );
}
