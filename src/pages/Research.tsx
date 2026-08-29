import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SceneResearch } from '../three/SceneResearch.js';
import { PATTERN_LABELS } from '../three/ResearchViz.js';
import { experience, publications } from '../data/resume';

const PATTERNS: Array<'attention' | 'feature' | 'circuit'> = ['attention', 'feature', 'circuit'];

export default function Research() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<SceneResearch | null>(null);
  const navigate = useNavigate();
  const [pattern, setPattern] = useState<keyof typeof PATTERN_LABELS>('attention');
  const [showInfo, setShowInfo] = useState(false);

  const isro = experience.find((e) => e.id === 'isro');

  useEffect(() => {
    if (!canvasRef.current) return;
    const scene = new SceneResearch(canvasRef.current, { labelContainer: labelRef.current || undefined });
    sceneRef.current = scene;
    return () => scene.dispose();
  }, []);

  useEffect(() => {
    sceneRef.current?.setPattern(pattern);
  }, [pattern]);

  return (
    <div style={{ position: 'fixed', inset: 0 }}>
      <canvas ref={canvasRef} style={{ position: 'fixed', inset: 0 }} />
      <div ref={labelRef} style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 5 }} />
      <div className="node-back-hit cursor-hover" onClick={() => navigate('/')}>← home</div>

      <div
        style={{
          position: 'fixed',
          bottom: '1.4rem',
          right: '1.4rem',
          zIndex: 30,
          display: 'flex',
          gap: '0.6rem',
        }}
      >
        {PATTERNS.map((p) => (
          <button
            key={p}
            className="cursor-hover"
            onClick={() => setPattern(p)}
            style={{
              border: `1px solid ${p === pattern ? 'var(--pink)' : 'var(--cyan)'}`,
              color: p === pattern ? 'var(--pink)' : 'var(--cyan)',
              padding: '0.4rem 0.8rem',
              fontSize: '0.72rem',
              letterSpacing: '0.04em',
              background: 'rgba(6,8,16,0.6)',
            }}
          >
            {PATTERN_LABELS[p]}
          </button>
        ))}
        <button
          className="cursor-hover"
          onClick={() => setShowInfo((v) => !v)}
          style={{
            border: '1px solid var(--amber)',
            color: 'var(--amber)',
            padding: '0.4rem 0.8rem',
            fontSize: '0.72rem',
            background: 'rgba(6,8,16,0.6)',
          }}
        >
          research context
        </button>
      </div>

      {showInfo && (
        <div className="holo-panel scanlines" style={{ maxWidth: 480 }}>
          <div className="close-hit cursor-hover" onClick={() => setShowInfo(false)}>✕</div>
          <h2>Research</h2>
          <p>
            Currently an ML Intern at ISRO building adversarial-robust, anomaly-detecting transformer
            systems for satellite ground-segment traffic. Increasingly oriented toward AI safety,
            alignment, and mechanistic interpretability — understanding what models are actually doing
            internally, not just whether their outputs look right.
          </p>
          {isro && (
            <>
              <h3>{isro.title} — {isro.org}</h3>
              <p>{isro.summary}</p>
              <ul>{isro.bullets.map((b) => <li key={b}>{b}</li>)}</ul>
            </>
          )}
          <h3>Publications</h3>
          <ul>
            {publications.map((p) => (
              <li key={p.title}>{p.title} — <em>{p.venue}</em> ({p.status})</li>
            ))}
          </ul>
          <p style={{ opacity: 0.7, fontSize: '0.8rem' }}>
            Note: the grid visualization above is a procedural stand-in — plausible-looking activation
            patterns, not real model internals.
          </p>
        </div>
      )}
    </div>
  );
}
