import { Mail, Link2, Code2, PenLine } from 'lucide-react';
import { profile } from '../data/resume';

const CHANNELS = [
  {
    label: 'Email',
    handle: profile.email,
    blurb: 'Fastest way to reach me — recruiter or not.',
    href: profile.links.email,
    icon: Mail,
  },
  {
    label: 'LinkedIn',
    handle: '/in/advithiya-duddu',
    blurb: 'Experience, endorsements, the professional face of things.',
    href: profile.links.linkedin,
    icon: Link2,
  },
  {
    label: 'GitHub',
    handle: '@codewithadvi',
    blurb: 'Every project on this site, plus the ones that never made the cut.',
    href: profile.links.github,
    icon: Code2,
  },
  {
    label: 'Medium',
    handle: '@learnwithadvi',
    blurb: 'Where I actually explain how the models work.',
    href: profile.links.medium,
    icon: PenLine,
  },
];

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-white/15 bg-bg/45 px-6 py-20 sm:mt-24 sm:px-12 lg:px-24">
      <div className="mx-auto max-w-6xl">
        <div className="mb-12">
          <div className="mb-2 font-mono text-xs uppercase tracking-[0.25em] text-cyan font-semibold">
            Get in touch
          </div>
          <h2 className="font-display text-3xl font-semibold text-ink sm:text-4xl">
            Pick a channel &mdash;{' '}
            <span className="bg-gradient-to-r from-cyan via-purple to-pink bg-clip-text text-transparent">
              I actually check all of these.
            </span>
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CHANNELS.map(({ label, handle, blurb, href, icon: Icon }) => (
            <a
              key={label}
              href={href}
              target={href.startsWith('http') ? '_blank' : undefined}
              rel="noreferrer"
              className="cursor-hover group flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.02] p-6 transition hover:-translate-y-1 hover:border-cyan/50 hover:bg-white/[0.04]"
            >
              <div>
                <Icon size={22} className="text-cyan transition group-hover:scale-110" />
                <p className="mt-4 font-display text-lg font-semibold text-ink">{label}</p>
                <p className="mt-1 break-all font-mono text-xs text-dim">{handle}</p>
              </div>
              <p className="mt-4 text-xs leading-relaxed text-dim">{blurb}</p>
              <span className="mt-4 inline-flex items-center gap-1 font-mono text-xs text-cyan opacity-0 transition group-hover:opacity-100">
                Open ↗
              </span>
            </a>
          ))}
        </div>

        <div className="mt-16 flex flex-col gap-2 border-t border-white/10 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-display text-lg font-semibold text-ink">{profile.name}</p>
            <p className="mt-1 font-mono text-xs text-dim">{profile.location}</p>
          </div>
          <p className="font-mono text-xs text-dim/60">
            Built with React, Three.js, and an honest changelog. &copy; {new Date().getFullYear()}
          </p>
        </div>
      </div>
    </footer>
  );
}
