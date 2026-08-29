import { Link2, Code2, PenLine } from 'lucide-react';
import { profile } from '../data/resume';

const ICONS = [
  { label: 'LinkedIn', href: profile.links.linkedin, icon: Link2 },
  { label: 'GitHub', href: profile.links.github, icon: Code2 },
  { label: 'Medium', href: profile.links.medium, icon: PenLine },
];

/**
 * Fixed left-edge vertical social icon rail — structural echo of the
 * reference site's icons-section alongside its Landing hero.
 */
export default function SocialRail() {
  return (
    <div className="fixed left-6 top-1/2 z-20 hidden -translate-y-1/2 flex-col items-center gap-5 lg:flex">
      {ICONS.map(({ label, href, icon: Icon }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noreferrer"
          aria-label={label}
          className="cursor-hover text-dim transition-colors hover:text-cyan"
        >
          <Icon size={18} />
        </a>
      ))}
      <div className="h-16 w-px bg-white/15" />
    </div>
  );
}
