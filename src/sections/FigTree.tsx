import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { figs } from '../data/resume';
import Reveal from '../components/Reveal';
import './FigTree.css';

const FIG_POSITIONS: Record<string, { x: number; y: number }> = {
  aisafety: { x: 300, y: 60 },
  deepfake: { x: 150, y: 110 },
  aletheia: { x: 450, y: 100 },
  aether: { x: 90, y: 200 },
  isro: { x: 510, y: 190 },
  phd: { x: 230, y: 190 },
  startup: { x: 380, y: 220 },
};

export default function FigTree() {
  const [active, setActive] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const activeFig = figs.find((f) => f.id === active);

  return (
    <section className="section" id="figtree">
      <div className="container">
        <Reveal>
          <div className="eyebrow">05 — a metaphor I stole</div>
          <h2 className="section-title">The fig tree.</h2>
          <p className="section-sub fig-quote">
            “I saw my life branching out before me like the green fig tree… I saw myself sitting
            in the crotch of this fig tree, starving to death, just because I couldn't make up my
            mind which of the figs I would choose.” — Sylvia Plath, <em>The Bell Jar</em>
          </p>
          <p className="section-sub">
            I don't starve in the crotch of the tree — I just pick more than one fig at a time and
            watch some of them shrivel. Hover a fig, click for the story.
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="tree-wrap">
            <svg viewBox="0 0 600 420" className="tree-svg" role="img" aria-label="fig tree of projects">
              <defs>
                <linearGradient id="trunkGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3a2f22" />
                  <stop offset="100%" stopColor="#241c14" />
                </linearGradient>
              </defs>

              <path
                d="M300 420 C298 340 302 300 300 260"
                stroke="url(#trunkGrad)"
                strokeWidth="14"
                fill="none"
                strokeLinecap="round"
              />

              {/* branches */}
              <path d="M300 260 C280 220 220 190 150 110" stroke="#3a2f22" strokeWidth="5" fill="none" strokeLinecap="round" />
              <path d="M300 260 C295 200 300 130 300 60" stroke="#3a2f22" strokeWidth="6" fill="none" strokeLinecap="round" />
              <path d="M300 260 C330 210 400 150 450 100" stroke="#3a2f22" strokeWidth="5" fill="none" strokeLinecap="round" />
              <path d="M300 260 C230 240 150 220 90 200" stroke="#3a2f22" strokeWidth="4" fill="none" strokeLinecap="round" />
              <path d="M300 260 C340 240 420 220 510 190" stroke="#3a2f22" strokeWidth="4.5" fill="none" strokeLinecap="round" />
              <path d="M300 260 C280 235 250 210 230 190" stroke="#2c2318" strokeWidth="3" fill="none" strokeLinecap="round" />
              <path d="M300 260 C330 240 360 230 380 220" stroke="#2c2318" strokeWidth="3" fill="none" strokeLinecap="round" />

              {/* leaves, soft blobs */}
              {[[150,90],[300,45],[450,80],[90,175],[510,165],[220,150],[380,140],[260,110],[340,95]].map(([x,y],i)=> (
                <ellipse key={i} cx={x} cy={y} rx={26} ry={16} fill="rgba(111,179,160,0.08)" />
              ))}

              {figs.map((f) => {
                const pos = FIG_POSITIONS[f.id];
                const isHover = hovered === f.id;
                const r = 12 * f.size * (isHover ? 1.25 : 1);
                const withering = f.kind === 'withering';
                return (
                  <g
                    key={f.id}
                    transform={`translate(${pos.x} ${pos.y})`}
                    className="fig-node cursor-hover"
                    onMouseEnter={() => setHovered(f.id)}
                    onMouseLeave={() => setHovered(null)}
                    onClick={() => setActive(f.id)}
                  >
                    <circle
                      r={r}
                      fill={withering ? 'rgba(168,159,143,0.35)' : 'rgba(232,163,61,0.9)'}
                      stroke={withering ? 'var(--text-faint)' : 'var(--accent)'}
                      strokeWidth={1}
                      style={{ transition: 'r 0.25s ease' }}
                    />
                    <circle r={r * 0.45} fill={withering ? 'rgba(168,159,143,0.5)' : '#f4c878'} />
                    {isHover && (
                      <text y={-r - 10} textAnchor="middle" className="fig-label">
                        {f.title}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        </Reveal>

        <AnimatePresence>
          {activeFig && (
            <motion.div
              className="fig-panel-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActive(null)}
            >
              <motion.div
                className="fig-panel"
                initial={{ opacity: 0, y: 30, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 20, scale: 0.96 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                onClick={(e) => e.stopPropagation()}
              >
                <button className="fig-panel-close cursor-hover" onClick={() => setActive(null)}>close ✕</button>
                <div className={`fig-panel-badge ${activeFig.kind === 'withering' ? 'is-withering' : ''}`}>
                  {activeFig.kind === 'withering' ? 'not chosen (yet)' : 'a fig I picked'}
                </div>
                <h3>{activeFig.title}</h3>
                <p>{activeFig.description}</p>
                {activeFig.link && (
                  <Link to={activeFig.link} className="fig-panel-link cursor-hover" onClick={() => setActive(null)}>
                    read more ↗
                  </Link>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
