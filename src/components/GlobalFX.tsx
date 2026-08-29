import { useEffect, useState } from 'react';
import { ASCIITerminal } from '../three/ASCIITerminal.js';

/**
 * Global, scene-independent fun-factor + polish layer:
 * - film grain + vignette overlays
 * - Konami-code ASCII terminal (mounted once, listens globally)
 * - typing "help" anywhere shows the controls/legend overlay
 */
export default function GlobalFX() {
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    const terminal = new ASCIITerminal();

    let buffer = '';
    const onKeydown = (e: KeyboardEvent) => {
      if (e.key.length === 1) {
        buffer = (buffer + e.key.toLowerCase()).slice(-4);
        if (buffer === 'help') setShowHelp((v) => !v);
      }
      if (e.key === 'Escape') setShowHelp(false);
    };
    window.addEventListener('keydown', onKeydown);

    return () => {
      terminal.dispose();
      window.removeEventListener('keydown', onKeydown);
    };
  }, []);

  return (
    <>
      <div className="grain-overlay" />
      <div className="vignette-overlay" />
      <div className="hud-hint">type "help" for controls · try the konami code ↑↑↓↓←→←→BA</div>
      {showHelp && (
        <div className="help-overlay" onClick={() => setShowHelp(false)}>
          <div className="help-overlay__card" onClick={(e) => e.stopPropagation()}>
            <div><b>drag</b> — orbit the scene</div>
            <div><b>scroll</b> — zoom in / out</div>
            <div><b>click a node</b> — open that section</div>
            <div><b>click the oracle's eyes ×5</b> — rainbow mode</div>
            <div><b>↑↑↓↓←→←→BA</b> — hidden terminal</div>
            <div><b>type "help"</b> — toggle this legend</div>
            <div style={{ marginTop: '0.6rem', opacity: 0.6 }}>click anywhere to close</div>
          </div>
        </div>
      )}
    </>
  );
}
