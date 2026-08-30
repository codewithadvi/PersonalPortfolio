import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { SceneHome } from '../three/SceneHome.js';
import { profile, experience, skills, blogPosts } from '../data/resume';
import HoloPanel from './HoloPanel';
import EvervaultCard from './EvervaultCard';

const SECTIONS = [
  { id: 'home', label: 'Home' },
  { id: 'projects', label: 'Projects' },
  { id: 'research', label: 'Research' },
  { id: 'writings', label: 'Writings' },
  { id: 'about', label: 'About' },
];

export default function Writings() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<SceneHome | null>(null);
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
          setPanel(null);
          document.getElementById('work')?.scrollIntoView({ behavior: 'smooth' });
          return;
        }
        if (id === 'research') {
          setPanel(null);
          document.getElementById('research-interests')?.scrollIntoView({ behavior: 'smooth' });
          return;
        }
        if (id === 'writings') {
          setPanel(null);
          document.getElementById('blog-posts')?.scrollIntoView({ behavior: 'smooth' });
          return;
        }
        if (id === 'about') {
          setPanel(null);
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
  }, []);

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
          The circuit city &mdash; an interactive 3D scene wired to the rest of this page. Drag
          to orbit, click a node to jump to a section, or find the oracle at the center.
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
      </div>

      <div id="blog-posts" className="mx-auto mt-16 max-w-6xl">
        <h3 className="mb-8 font-display text-2xl font-semibold text-ink sm:text-3xl">
          Writings on{' '}
          <span className="bg-gradient-to-r from-cyan via-purple to-pink bg-clip-text text-transparent">
            Medium
          </span>
        </h3>
        <div className="grid gap-6 sm:grid-cols-2">
          {blogPosts.map((post, i) => (
            <motion.a
              key={post.url}
              href={post.url}
              target="_blank"
              rel="noreferrer"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.5, delay: i * 0.06 }}
              className="cursor-hover group flex flex-col rounded-2xl border border-white/10 bg-white/[0.02] transition-all duration-300 hover:-translate-y-1 hover:border-cyan/40 hover:shadow-[0_0_30px_rgba(0,240,255,0.12)]"
            >
              <EvervaultCard className="flex flex-1 flex-col rounded-2xl p-6" radius={180}>
                <div className="mb-2 font-mono text-xs uppercase tracking-[0.2em] text-dim/70">
                  {post.date}
                </div>
                <h4 className="mb-2 font-display text-lg font-semibold text-ink group-hover:text-cyan">
                  {post.title}
                </h4>
                <p className="mb-4 text-sm leading-relaxed text-dim">{post.description}</p>
                {post.tags.length > 0 && (
                  <div className="mt-auto flex flex-wrap gap-2">
                    {post.tags.map((t) => (
                      <span
                        key={t}
                        className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-[11px] text-dim"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </EvervaultCard>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}
