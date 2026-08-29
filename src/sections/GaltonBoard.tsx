import { useEffect, useRef, useState } from 'react';
import './GaltonBoard.css';

const ROWS = 10;
const BINS = ROWS + 1;

type Ball = {
  x: number;
  y: number;
  row: number;
  vx: number;
  settled: boolean;
  bin: number;
};

// Compact Galton-board / CLT widget — tucked into the terminal's `clt` command,
// not a standalone section (client feedback: shrink drastically).
export default function GaltonBoard() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ballsRef = useRef<Ball[]>([]);
  const binsRef = useRef<number[]>(new Array(BINS).fill(0));
  const [ballCount, setBallCount] = useState(40);
  const [dropped, setDropped] = useState(0);

  const dims = { w: 300, h: 180 };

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

    const pegAreaTop = 14;
    const pegAreaBottom = dims.h - 54;
    const rowGap = (pegAreaBottom - pegAreaTop) / ROWS;
    const colGap = dims.w / (BINS + 1);
    let raf = 0;

    function draw() {
      if (!ctx) return;
      ctx.clearRect(0, 0, dims.w, dims.h);

      ctx.fillStyle = 'rgba(237,233,245,0.28)';
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c <= r; c++) {
          const rowWidth = colGap * (r + 1);
          const startX = dims.w / 2 - rowWidth / 2;
          const x = startX + c * colGap + colGap / 2;
          const y = pegAreaTop + r * rowGap;
          ctx.beginPath();
          ctx.arc(x, y, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      const maxBin = Math.max(1, ...binsRef.current);
      const binAreaTop = dims.h - 46;
      const binAreaHeight = 40;
      const binWidth = dims.w / BINS;
      for (let i = 0; i < BINS; i++) {
        const h = (binsRef.current[i] / maxBin) * binAreaHeight;
        ctx.fillStyle = 'rgba(139,92,246,0.8)';
        ctx.fillRect(i * binWidth + binWidth * 0.15, binAreaTop + binAreaHeight - h, binWidth * 0.7, h);
      }

      ctx.fillStyle = '#22d3ee';
      for (const b of ballsRef.current) {
        if (b.settled) continue;
        ctx.beginPath();
        ctx.arc(b.x, b.y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      ballsRef.current.forEach((b) => {
        if (b.settled) return;
        if (b.row < ROWS) {
          const rowY = pegAreaTop + b.row * rowGap;
          if (b.y < rowY) {
            b.y += 2.4;
          } else {
            b.row += 1;
            b.x += b.vx;
          }
        } else if (b.y < binAreaTop + binAreaHeight - (binsRef.current[b.bin] / maxBin) * binAreaHeight - 4) {
          b.y += 2.4;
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const dropBalls = () => {
    const colGap = dims.w / (BINS + 1);
    for (let i = 0; i < ballCount; i++) {
      setTimeout(() => {
        let col = 0;
        for (let r = 0; r < ROWS; r++) col += Math.random() < 0.5 ? 0 : 1;
        const bin = Math.min(BINS - 1, col);
        ballsRef.current.push({ x: dims.w / 2, y: 6, row: 0, vx: colGap / 2, settled: false, bin });
        setDropped((d) => d + 1);
      }, i * 30);
    }
  };

  const reset = () => {
    ballsRef.current = [];
    binsRef.current = new Array(BINS).fill(0);
    setDropped(0);
  };

  return (
    <div className="clt-widget">
      <div className="clt-widget-head">
        <span>clt — central limit theorem</span>
        <span className="clt-widget-count">n={dropped}</span>
      </div>
      <canvas ref={canvasRef} className="galton-canvas" />
      <div className="galton-controls">
        <label className="galton-slider">
          balls: <strong>{ballCount}</strong>
          <input type="range" min={10} max={100} value={ballCount} onChange={(e) => setBallCount(Number(e.target.value))} />
        </label>
        <div className="galton-buttons">
          <button className="hero-btn cursor-hover" onClick={dropBalls}>drop</button>
          <button className="hero-btn hero-btn-ghost cursor-hover" onClick={reset}>reset</button>
        </div>
      </div>
    </div>
  );
}
