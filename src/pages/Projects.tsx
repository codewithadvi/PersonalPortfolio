import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SceneProjects } from '../three/SceneProjects.js';
import { projects } from '../data/resume';
import HoloPanel from '../components/HoloPanel';

export default function Projects() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    const scene = new SceneProjects(canvasRef.current, {
      labelContainer: labelRef.current || undefined,
      projects,
      onProjectOpen: (id: string) => setOpenId(id),
    });
    return () => scene.dispose();
  }, []);

  const active = projects.find((p) => p.id === openId);

  return (
    <div style={{ position: 'fixed', inset: 0 }}>
      <canvas ref={canvasRef} style={{ position: 'fixed', inset: 0 }} />
      <div ref={labelRef} style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 5 }} />
      <div className="node-back-hit cursor-hover" onClick={() => navigate('/')}>← home</div>

      {active && (
        <HoloPanel title={active.name} onClose={() => setOpenId(null)}>
          <p><em>{active.tagline}</em></p>
          <h3>Problem</h3>
          <p>{active.problem}</p>
          <h3>Approach</h3>
          <p>{active.approach}</p>
          <h3>Pipeline</h3>
          <ul>{active.pipeline.map((step) => <li key={step}>{step}</li>)}</ul>
          <h3>Outcome</h3>
          <p>{active.outcome}</p>
          <h3>Tech</h3>
          <p>{active.tech.map((t) => <span className="tag" key={t}>{t}</span>)}</p>
        </HoloPanel>
      )}
    </div>
  );
}
