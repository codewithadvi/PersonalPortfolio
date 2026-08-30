import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { SceneHome } from '../three/SceneHome.js';
import { profile, experience, skills, blogPosts, type BlogPost } from '../data/resume';
import HoloPanel from './HoloPanel';

function BlogFlipCard({ post, index }: { post: BlogPost; index: number }) {
  const [flipped, setFlipped] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, delay: index * 0.06 }}
      className="cursor-hover h-56 [perspective:1200px]"
      onMouseEnter={() => setFlipped(true)}
      onMouseLeave={() => setFlipped(false)}
      onClick={() => setFlipped((f) => !f)}
    >
      <motion.div
        className="relative h-full w-full"
        style={{ transformStyle: 'preserve-3d' }}
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* front face */}
        <div
          className="absolute inset-0 flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.02] p-6 [backface-visibility:hidden]"
        >
          <div>
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-full border border-cyan/40 bg-cyan/10 font-mono text-sm text-cyan">
              #
            </div>
            <h4 className="font-display text-lg font-semibold text-ink">{post.title}</h4>
          </div>
          <div className="font-mono text-xs uppercase tracking-[0.2em] text-dim/70">{post.date}</div>
        </div>

        {/* back face */}
        <div
          className="absolute inset-0 flex flex-col justify-between rounded-2xl border border-cyan/40 bg-[#120c06] p-6 [backface-visibility:hidden]"
          style={{ transform: 'rotateY(180deg)' }}
        >
          <div>
            <p className="text-sm leading-relaxed text-dim">{post.description}</p>
            {post.tags.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {post.tags.slice(0, 4).map((t) => (
                  <span
                    key={t}
                    className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-0.5 font-mono text-[10px] text-dim"
                  >
                    {t}
                  </span>
                ))}
              </div>
            )}
          </div>
          <a
            href={post.url}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="cursor-hover font-mono text-xs text-cyan hover:text-amber"
          >
            Read on Medium →
          </a>
        </div>
      </motion.div>
    </motion.div>
  );
}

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
    <section id="writings" className="relative bg-bg/40 px-6 py-24 sm:px-12 lg:px-24">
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

      <div className="relative mx-auto h-[85vh] min-h-[560px] max-h-[880px] w-full max-w-6xl overflow-hidden rounded-2xl border border-white/10 bg-black/25">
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
            <BlogFlipCard key={post.url} post={post} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
