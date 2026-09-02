import { useEffect, useRef, useState } from 'react';
import { SceneResearch } from '../three/SceneResearch.js';
import { PATTERN_LABELS } from '../three/ResearchViz.js';

const PATTERNS: Array<keyof typeof PATTERN_LABELS> = ['attention', 'feature', 'circuit'];

/**
 * A real 3D visualization for the Research page: an instanced neuron grid
 * animating through hand-authored "activation" patterns (attention sweep,
 * feature flicker, circuit trace) that tie directly into the mechanistic
 * interpretability framing. Not real model data, a plausible stand-in.
 */
export default function ResearchViz3D() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<SceneResearch | null>(null);
  const [pattern, setPattern] = useState<keyof typeof PATTERN_LABELS>('attention');

  useEffect(() => {
    if (!canvasRef.current) return;
    const scene = new SceneResearch(canvasRef.current, {});
    sceneRef.current = scene;
    return () => {
      scene.dispose();
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    sceneRef.current?.setPattern(pattern);
  }, [pattern]);

  return (
    <div className="relative mx-auto h-[50vh] min-h-[360px] max-h-[520px] w-full max-w-5xl overflow-hidden rounded-3xl border border-white/10 bg-black/25">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between p-4 sm:p-6">
        <span className="rounded-full border border-white/10 bg-black/40 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.2em] text-dim backdrop-blur-md">
          {PATTERN_LABELS[pattern]}
        </span>
      </div>
      <div className="pointer-events-auto absolute inset-x-0 bottom-0 flex justify-center gap-2 p-4 sm:p-6">
        {PATTERNS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPattern(p)}
            className={`cursor-hover rounded-full border px-4 py-1.5 font-mono text-xs transition ${
              pattern === p
                ? 'border-cyan bg-cyan/15 text-cyan'
                : 'border-white/15 bg-black/30 text-dim hover:text-ink'
            }`}
          >
            {PATTERN_LABELS[p]}
          </button>
        ))}
      </div>
    </div>
  );
}
