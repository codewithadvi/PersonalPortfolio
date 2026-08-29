import { useEffect, useRef, useState } from 'react';
import Reveal from '../components/Reveal';
import './GaltonBoard.css';

const ROWS = 12;
const BINS = ROWS + 1;

type Ball = {
  x: number;
  y: number;
  row: number;
  vx: number;
  vy: number;
  targetX: number;
  settled: boolean;
  bin: number;
};

export default function GaltonBoard() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const ballsRef = useRef<Ball[]>([]);
  const binsRef = useRef<number[]>(new Array(BINS).fill(0));
  const [ballCount, setBallCount] = useState(60);
  const [dropped, setDropped] = useState(0);
  const [dims, setDims] = useState({ w: 800, h: 480 });

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0].contentRect.width;
      setDims({ w, h: Math.min(520, Math.max(360, w * 0.55)) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = dims.w * dpr;
    canvas.height = dims.h * dpr;
    canvas.style.width = `${dims.w}px`;
    canvas.style.height = `${dims.h}px`;
    ctx.scale(dpr, dpr);

    const pegAreaTop = 40;
    const pegAreaBottom = dims.h - 130;
    const rowGap = (pegAreaBottom - pegAreaTop) / ROWS;
    const colGap = dims.w / (BINS + 1);

    let raf = 0;

    function pegPos(row: number, col: number) {
      const rowWidth = colGap * (row + 1);
      const startX = dims.w / 2 - rowWidth / 2;
      return { x: startX + col * colGap + colGap / 2, y: pegAreaTop + row * rowGap };
    }

    function draw() {
      if (!ctx) return;
      ctx.clearRect(0, 0, dims.w, dims.h);

      // pegs
      ctx.fillStyle = 'rgba(232,224,209,0.28)';
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c <= r; c++) {
          const p = pegPos(r, c);
          ctx.beginPath();
          ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // bins / histogram
      const maxBin = Math.max(1, ...binsRef.current);
      const binAreaTop = dims.h - 118;
      const binAreaHeight = 100;
      const binWidth = dims.w / BINS;
      for (let i = 0; i < BINS; i++) {
        const h = (binsRef.current[i] / maxBin) * binAreaHeight;
        ctx.fillStyle = 'rgba(232,163,61,0.75)';
        ctx.fillRect(i * binWidth + binWidth * 0.15, binAreaTop + binAreaHeight - h, binWidth * 0.7, h);
      }
      ctx.strokeStyle = 'rgba(232,224,209,0.15)';
      ctx.beginPath();
      ctx.moveTo(0, binAreaTop + binAreaHeight);
      ctx.lineTo(dims.w, binAreaTop + binAreaHeight);
      ctx.stroke();

      // balls
      ctx.fillStyle = '#e8a33d';
      for (const b of ballsRef.current) {
        if (b.settled) continue;
        ctx.beginPath();
        ctx.arc(b.x, b.y, 4, 0, Math.PI * 2);
        ctx.fill();
      }

      // step physics
      const binAreaTopVal = dims.h - 118;
      ballsRef.current.forEach((b) => {
        if (b.settled) return;
        if (b.row < ROWS) {
          const rowY = pegAreaTop + b.row * rowGap;
          if (b.y < rowY) {
            b.y += 3.2;
          } else {
            b.row += 1;
            b.x += b.vx;
          }
        } else if (b.y < binAreaTopVal + binAreaHeight - (binsRef.current[b.bin] / maxBin) * binAreaHeight - 6) {
          b.y += 3.2;
        } else {
          b.settled = true;
          binsRef.current[b.bin] += 1;
        }
      });

      ballsRef.current = ballsRef.current.filter((b) => !b.settled);

      raf = requestAnimationFrame(draw);
    }

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [dims]);

  const dropBalls = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const colGap = dims.w / (BINS + 1);
    for (let i = 0; i < ballCount; i++) {
      setTimeout(() => {
        let col = 0;
        let x = dims.w / 2;
        for (let r = 0; r < ROWS; r++) {
          if (Math.random() < 0.5) col += 0;
          else col += 1;
        }
        const bin = Math.min(BINS - 1, col);
        ballsRef.current.push({
          x,
          y: 10,
          row: 0,
          vx: colGap / 2,
          vy: 0,
          targetX: x,
          settled: false,
          bin,
        });
        setDropped((d) => d + 1);
      }, i * 45);
    }
  };

  const reset = () => {
    ballsRef.current = [];
    binsRef.current = new Array(BINS).fill(0);
    setDropped(0);
  };

  return (
    <section className="section" id="clt">
      <div className="container">
        <Reveal>
          <div className="eyebrow">04 — probability</div>
          <h2 className="section-title">Randomness, given enough tries, builds structure.</h2>
          <p className="section-sub">
            Each ball bounces left or right off every peg with a coin-flip's worth of randomness.
            No single ball's path is predictable — but drop enough of them and they collect into a
            bell curve every time. That's the Central Limit Theorem, and it's roughly how I think
            about most of my work: individually noisy signals, aggregated into something you can
            actually reason about.
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="galton-wrap" ref={wrapRef}>
            <canvas ref={canvasRef} className="galton-canvas" />
            <div className="galton-controls">
              <label className="galton-slider">
                balls per drop: <strong>{ballCount}</strong>
                <input
                  type="range"
                  min={10}
                  max={200}
                  value={ballCount}
                  onChange={(e) => setBallCount(Number(e.target.value))}
                />
              </label>
              <div className="galton-buttons">
                <button className="hero-btn cursor-hover" onClick={dropBalls}>drop balls</button>
                <button className="hero-btn hero-btn-ghost cursor-hover" onClick={reset}>reset</button>
              </div>
              <div className="galton-count">dropped so far: {dropped}</div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
