import { useEffect, useState } from 'react';

/**
 * ASCII text-art greeting rendered from a fixed block-letter string.
 * NOTE: this is TEXT ascii-art only — there is no source photo of the
 * client in this repo, so no photo-to-ASCII portrait is attempted here.
 * If a real headshot is supplied later, it could be converted to an ASCII
 * portrait (canvas -> luminance -> character ramp) and swapped in here.
 */
const ASCII_ART = String.raw`
 _    _ _____
| |  | |_   _|
| |__| | | |
|  __  | | |
| |  | |_| |_
|_|  |_|_____|

  ___ ___  __
 |_ _|  \/  |
  | || |\/| |
  | || |  | |
 |___|_|  |_|

    _   ______     _________ _   _ _______     __ _
   / \ |  _ \ \   / /_   _|_| |_| |_ _\ \   / /  / \
  / _ \| | | \ \ / /  | |  | |  _  || | \ \ / /  / _ \
 / ___ \ |_| |\ V /   | |  | | | | || |  \ V /  / ___ \
/_/   \_\____/  \_/    |_|  |_|_| |_|___|  \_/  /_/   \_\

 _____  _   _ ____  ____  _   _
|  __ \| | | |  _ \|  _ \| | | |
| |  | | | | | | | | | | | | | |
| |  | | |_| | |_| | |_| | |_| |
|_____/ \___/|____/|____/ \___/
`.trim();

export default function AsciiHero() {
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setRevealed(true), 300);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <section
      aria-label="Advithiya Duddu"
      className="relative overflow-hidden bg-bg px-6 py-16 sm:px-12 lg:px-24"
    >
      <div className="mx-auto max-w-6xl">
        <pre
          aria-hidden
          className={`hide-scrollbar overflow-x-auto whitespace-pre bg-gradient-to-r from-cyan via-purple to-pink bg-clip-text font-mono text-[6px] leading-[1.05] text-transparent transition-all duration-1000 ease-out sm:text-[9px] lg:text-[11px] ${
            revealed ? 'translate-y-0 opacity-100 blur-0' : 'translate-y-4 opacity-0 blur-sm'
          }`}
        >
          {ASCII_ART}
        </pre>
        <p className="sr-only">Hi, I'm Advithiya Duddu</p>
        <p
          className={`mt-4 font-mono text-xs uppercase tracking-[0.3em] text-dim transition-opacity duration-700 delay-500 ${
            revealed ? 'opacity-100' : 'opacity-0'
          }`}
        >
          hi, i&rsquo;m advithiya duddu &mdash; ascii://greeting
        </p>
      </div>
    </section>
  );
}
