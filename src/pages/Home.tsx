import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SceneHome } from '../three/SceneHome.js';
import { profile, experience, skills } from '../data/resume';
import HoloPanel from '../components/HoloPanel';

const SECTIONS = [
  { id: 'home', label: 'Home' },
  { id: 'projects', label: 'Projects' },
  { id: 'research', label: 'Research' },
  { id: 'writings', label: 'Writings' },
  { id: 'about', label: 'About' },
];

const WRITINGS = [
  { title: 'Field notes from building', sub: 'Occasional write-ups on Medium', url: profile.links.medium },
  { title: 'ISRO internship, in progress', sub: 'Building in the open, imperfectly', url: profile.links.medium },
  { title: 'Everything else', sub: 'Full profile on Medium', url: profile.links.medium },
];

export default function Home() {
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
    <div style={{ position: 'fixed', inset: 0 }}>
      <canvas ref={canvasRef} style={{ position: 'fixed', inset: 0 }} />
      <div ref={labelRef} style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 5 }} />

      {panel === 'about' && (
        <HoloPanel title="About" onClose={closePanel}>
          <p>{profile.roles.join(' · ')}</p>
          <p>{profile.location} — {profile.education}</p>
          <h3>Experience</h3>
          {experience.map((e) => (
            <div key={e.id} className="project-block">
              <strong style={{ color: 'var(--text)' }}>{e.title} · {e.org}</strong>
              <p>{e.period}</p>
              <p>{e.summary}</p>
              {e.tags.map((t) => <span className="tag" key={t}>{t}</span>)}
            </div>
          ))}
          <h3>Skills</h3>
          {Object.entries(skills).map(([group, items]) => (
            <p key={group}><strong style={{ color: 'var(--text)' }}>{group}:</strong> {items.join(', ')}</p>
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
          <p>No structured blog archive yet — writing happens on Medium. These are invitation cards, not fabricated post titles.</p>
          {WRITINGS.map((w) => (
            <div className="project-block" key={w.title}>
              <strong style={{ color: 'var(--text)' }}>{w.title}</strong>
              <p>{w.sub}</p>
              <a className="holo-link" href={w.url} target="_blank" rel="noreferrer">open on medium ↗</a>
            </div>
          ))}
        </HoloPanel>
      )}
    </div>
  );
}
