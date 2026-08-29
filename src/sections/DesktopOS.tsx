import { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { experience, type ExperienceEntry } from '../data/resume';
import Reveal from '../components/Reveal';
import './DesktopOS.css';

const ICONS: Record<string, string> = {
  satellite: '🛰️',
  submarine: '🚤',
  server: '🗄️',
  mic: '🎙️',
};

type OpenWindow = {
  id: string;
  entry: ExperienceEntry;
  z: number;
  offset: { x: number; y: number };
};

export default function DesktopOS() {
  const [windows, setWindows] = useState<OpenWindow[]>([]);
  const zRef = useRef(10);
  const desktopRef = useRef<HTMLDivElement>(null);

  const openWindow = (entry: ExperienceEntry) => {
    setWindows((prev) => {
      if (prev.some((w) => w.id === entry.id)) {
        return bringToFront(prev, entry.id);
      }
      zRef.current += 1;
      return [
        ...prev,
        {
          id: entry.id,
          entry,
          z: zRef.current,
          offset: { x: prev.length * 24, y: prev.length * 22 },
        },
      ];
    });
  };

  const bringToFront = (list: OpenWindow[], id: string) => {
    zRef.current += 1;
    const z = zRef.current;
    return list.map((w) => (w.id === id ? { ...w, z } : w));
  };

  const closeWindow = (id: string) => {
    setWindows((prev) => prev.filter((w) => w.id !== id));
  };

  return (
    <section className="section" id="desktop">
      <div className="container">
        <Reveal>
          <div className="eyebrow">03 — experience</div>
          <h2 className="section-title">A desktop full of jobs.</h2>
          <p className="section-sub">
            Double-click an icon to open the role. Drag the windows around — nothing here bites.
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="os-frame" ref={desktopRef}>
            <div className="os-icons">
              {experience.map((e) => (
                <button
                  key={e.id}
                  className="os-icon cursor-hover"
                  onDoubleClick={() => openWindow(e)}
                  onClick={() => openWindow(e)}
                >
                  <span className="os-icon-glyph">{ICONS[e.icon] ?? '📁'}</span>
                  <span className="os-icon-label">{e.org}</span>
                </button>
              ))}
            </div>

            <AnimatePresence>
              {windows.map((w) => (
                <motion.div
                  key={w.id}
                  className="os-window"
                  style={{ zIndex: w.z, left: `calc(6% + ${w.offset.x}px)`, top: `calc(8% + ${w.offset.y}px)` }}
                  drag
                  dragConstraints={desktopRef}
                  dragMomentum={false}
                  dragElastic={0.05}
                  onPointerDown={() => setWindows((prev) => bringToFront(prev, w.id))}
                  initial={{ opacity: 0, scale: 0.9, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                >
                  <div className="os-window-bar">
                    <div className="os-window-dots">
                      <button
                        className="term-dot term-dot-r os-close cursor-hover"
                        onClick={() => closeWindow(w.id)}
                        aria-label="close"
                      />
                      <span className="term-dot term-dot-y" />
                      <span className="term-dot term-dot-g" />
                    </div>
                    <span className="os-window-title">{w.entry.title}.app</span>
                  </div>
                  <div className="os-window-body">
                    <h3>{w.entry.title}</h3>
                    <div className="os-window-meta">{w.entry.org} · {w.entry.period}</div>
                    <p className="os-window-summary">{w.entry.summary}</p>
                    <ul>
                      {w.entry.bullets.map((b, i) => (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>
                    <div className="os-window-tags">
                      {w.entry.tags.map((t) => (
                        <span key={t}>{t}</span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            <div className="os-taskbar">
              <span className="os-taskbar-label">open:</span>
              {windows.length === 0 && <span className="os-taskbar-empty">nothing yet</span>}
              {windows.map((w) => (
                <button
                  key={w.id}
                  className="os-taskbar-item cursor-hover"
                  onClick={() => setWindows((prev) => bringToFront(prev, w.id))}
                >
                  {w.entry.org}
                </button>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
