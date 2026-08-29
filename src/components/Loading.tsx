import { useEffect, useState } from 'react';

/**
 * Percentage-counter loading intro, matching the reference site's
 * "LOADING XX%" signature moment (see reference Loading.tsx / LoadingProvider.tsx),
 * simplified to a self-contained component (no context needed for our scope).
 * Skipped on touch/small-mobile like the reference does.
 */
export default function Loading({ onDone }: { onDone: () => void }) {
  const [percent, setPercent] = useState(0);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (window.innerWidth <= 768) {
      onDone();
      return;
    }

    let value = 0;
    const interval = setInterval(() => {
      value += value < 60 ? Math.round(Math.random() * 9) + 2 : Math.round(Math.random() * 4) + 1;
      if (value >= 100) {
        value = 100;
        clearInterval(interval);
        setPercent(100);
        setTimeout(() => setLeaving(true), 350);
        setTimeout(() => onDone(), 1100);
      } else {
        setPercent(value);
      }
    }, 90);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className={`loading-screen ${leaving ? 'loading-screen--out' : ''}`}>
      <div className="loading-marquee">
        <span>ADVITHIYA DUDDU &nbsp;&bull;&nbsp; AI/ML ENGINEER &nbsp;&bull;&nbsp; </span>
        <span>ADVITHIYA DUDDU &nbsp;&bull;&nbsp; AI/ML ENGINEER &nbsp;&bull;&nbsp; </span>
      </div>
      <div className="loading-count">
        <span className="loading-count__label">Loading</span>
        <span className="loading-count__num">{percent}%</span>
      </div>
      <div className="loading-bar">
        <div className="loading-bar__fill" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
