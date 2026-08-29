import { skills } from '../data/resume';

/**
 * Structural port of the reference site's TechStackNew.tsx grid/hover
 * pattern — grouped rows of pill items that lift/glow on hover — rebuilt
 * with our own real skill categories from resume.ts instead of a devicon
 * pyramid (we don't have that asset set), same interaction idea.
 */
const GROUPS: { label: string; items: string[] }[] = [
  { label: 'Languages', items: skills.languages },
  { label: 'ML / Deep Learning', items: skills.ml },
  { label: 'NLP', items: skills.nlp },
  { label: 'Agents & Orchestration', items: skills.agents },
  { label: 'Vision', items: skills.vision },
  { label: 'Infra', items: skills.infra },
  { label: 'Robotics', items: skills.robotics },
];

export default function TechStack() {
  return (
    <section id="tech" className="relative bg-bg px-6 py-24 sm:px-12 lg:px-24">
      <h2 className="split-reveal mb-16 font-display text-3xl font-semibold text-ink sm:text-4xl">
        Tech Stack
      </h2>

      <div className="mx-auto flex max-w-5xl flex-col gap-10">
        {GROUPS.map((group) => (
          <div key={group.label} className="flex flex-col gap-4 sm:flex-row sm:items-baseline sm:gap-8">
            <div className="w-full shrink-0 font-mono text-xs uppercase tracking-[0.2em] text-dim sm:w-44">
              {group.label}
            </div>
            <div className="flex flex-wrap gap-3">
              {group.items.map((item) => (
                <span
                  key={item}
                  className="cursor-hover rounded-full border border-white/10 bg-white/[0.02] px-4 py-2 font-mono text-sm text-ink/90 transition-all duration-300 hover:-translate-y-0.5 hover:border-cyan/40 hover:text-cyan hover:shadow-[0_0_16px_rgba(0,240,255,0.15)]"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
