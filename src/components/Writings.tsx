import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { SceneHome } from '../three/SceneHome.js';
import { profile, experience, skills } from '../data/resume';
import HoloPanel from './HoloPanel';

const SECTIONS = [
  { id: 'home', label: 'Home' },
  { id: 'projects', label: 'Projects' },
  { id: 'research', label: 'Research' },
  { id: 'writings', label: 'Writings' },
  { id: 'about', label: 'About' },
];

const WRITINGS_LINKS = [
  { title: 'Field notes from building', sub: 'Occasional write-ups on Medium', url: profile.links.medium },
  { title: 'ISRO internship, in progress', sub: 'Building in the open, imperfectly', url: profile.links.medium },
  { title: 'Everything else', sub: 'Full profile on Medium', url: profile.links.medium },
];

export default function Writings() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<SceneHome | null>(null);
  const navigate = useNavigate();
  const [panel, setPanel] = useState<string | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    const scene = new SceneHome(canvasRef.current, {
      labelContainer: labelRef.current || undefined,
      sections: SECTIONS,
      onHoverChange: (hovering: boolean) => {
        (window as any).__setCursorHover && (window as any).__setCursorHover(hovering);
      },
      onSectionOpen: (id: string) => {
        if (id === 'home') {
          setPanel(null);
          document.getElementById('hero')?.scrollIntoView({ behavior: 'smooth' });
          return;
        }
        if (id === 'projects') {
          navigate('/projects');
          return;
        }
        if (id === 'research') {
          navigate('/research');
          return;
        }
        if (id === 'about') {
          document.getElementById('experience')?.scrollIntoView({ behavior: 'smooth' });
          return;
        }
        setPanel(id);
      },
    });
    sceneRef.current = scene;

    return () => {
      scene.dispose();
      sceneRef.current = null;
    };
  }, [navigate]);

  const closePanel = () => {
    setPanel(null);
    sceneRef.current?.goHome();
  };

  return (
    <section id="writings" className="relative bg-bg px-6 py-24 sm:px-12 lg:px-24">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.5 }}
        className="mx-auto mb-10 max-w-4xl"
      >
        <h2 className="font-display text-3xl font-semibold text-ink sm:text-4xl">Explore</h2>
        <p className="mt-3 max-w-2xl text-sm text-dim sm:text-base">
          The circuit city &mdash; an interactive 3D scene wired to the rest of this site. Drag
          to orbit, click a node to jump to Projects or Research, or find the oracle at the
          center.
        </p>
      </motion.div>

      <div className="relative mx-auto h-[85vh] min-h-[560px] max-h-[880px] w-full max-w-6xl overflow-hidden rounded-2xl border border-white/10 bg-black/40">
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
        <div ref={labelRef} className="pointer-events-none absolute inset-0 z-[5]" />

        <div className="hud-hint hud-hint--local">
          type &quot;help&quot; for controls &middot; try the konami code &uarr;&uarr;&darr;&darr;&larr;&rarr;&larr;&rarr;BA
        </div>

        {panel === 'about' && (
          <HoloPanel title="About" onClose={closePanel}>
            <p>{profile.roles.join(' · ')}</p>
            <p>{profile.location} &mdash; {profile.education}</p>
            <h3>Experience</h3>
            {experience.map((e) => (
              <div key={e.id} className="project-block">
                <strong style={{ color: 'var(--text)' }}>{e.title} &middot; {e.org}</strong>
                <p>{e.period}</p>
                <p>{e.summary}</p>
                {e.tags.map((t) => (
                  <span className="tag" key={t}>{t}</span>
                ))}
              </div>
            ))}
            <h3>Skills</h3>
            {Object.entries(skills).map(([group, items]) => (
              <p key={group}>
                <strong style={{ color: 'var(--text)' }}>{group}:</strong> {items.join(', ')}
              </p>
            ))}
            <p>
              <a className="holo-link" href={profile.links.github} target="_blank" rel="noreferrer">github</a>
              {' · '}
              <a className="holo-link" href={profile.links.linkedin} target="_blank" rel="noreferrer">linkedin</a>
              {' · '}
              <a className="holo-link" href={profile.links.email}>email</a>
            </p>
          </HoloPanel>
        )}

        {panel === 'writings' && (
          <HoloPanel title="Writings" onClose={closePanel}>
            <p>No structured blog archive yet &mdash; writing happens on Medium. These are invitation cards, not fabricated post titles.</p>
            {WRITINGS_LINKS.map((w) => (
              <div className="project-block" key={w.title}>
                <strong style={{ color: 'var(--text)' }}>{w.title}</strong>
                <p>{w.sub}</p>
                <a className="holo-link" href={w.url} target="_blank" rel="noreferrer">open on medium &#8599;</a>
              </div>
            ))}
          </HoloPanel>
        )}
      </div>
    </section>
  );
}
