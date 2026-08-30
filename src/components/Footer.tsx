import { Mail, Link2, Code2, PenLine } from 'lucide-react';
import { profile } from '../data/resume';

const LINKS = [
  { label: 'Email', href: profile.links.email, icon: Mail },
  { label: 'LinkedIn', href: profile.links.linkedin, icon: Link2 },
  { label: 'GitHub', href: profile.links.github, icon: Code2 },
  { label: 'Medium', href: profile.links.medium, icon: PenLine },
];

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-white/15 bg-bg/45 px-6 py-20 sm:mt-24 sm:px-12 lg:px-24">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-display text-xl font-semibold text-ink">{profile.name}</p>
          <p className="mt-1 font-mono text-sm text-dim">{profile.location}</p>
        </div>
        <div className="flex flex-wrap gap-4">
          {LINKS.map(({ label, href, icon: Icon }) => (
            <a
              key={label}
              href={href}
              target={href.startsWith('http') ? '_blank' : undefined}
              rel="noreferrer"
              className="cursor-hover flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 font-mono text-xs text-dim transition hover:border-cyan/40 hover:text-ink"
            >
              <Icon size={14} />
              {label}
            </a>
          ))}
        </div>
      </div>
      <p className="mx-auto mt-12 max-w-6xl font-mono text-xs text-dim/60">
        Built with React, Three.js, and an honest changelog. &copy; {new Date().getFullYear()}
      </p>
    </footer>
  );
}
