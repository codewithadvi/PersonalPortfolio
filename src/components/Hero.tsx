import { motion } from 'framer-motion';
import { profile } from '../data/resume';
import AsciiText from './AsciiText';
import { useIsTouch } from '../hooks/useIsTouch';

/**
 * The Hero IS the ASCII art — per client feedback there is no separate
 * "Hi, I'm Advithiya Duddu" text block stacked above/below a distinct ASCII
 * section. The real Three.js canvas-to-ASCII renderer (AsciiText) is the
 * primary landing content, alongside the client's real photo.
 */
export default function Hero() {
  const isTouch = useIsTouch();

  return (
    <section className="relative min-h-screen w-full overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-bg" />

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-7xl flex-col items-center justify-center gap-10 px-6 py-24 sm:px-12 lg:flex-row lg:gap-16 lg:px-16">
        {/* ASCII greeting — the landing page itself */}
        <div className="flex w-full flex-1 flex-col items-center lg:items-start">
          {isTouch ? (
            <div className="text-center lg:text-left">
              <h1 className="bg-gradient-to-r from-cyan via-pink to-amber bg-clip-text font-mono text-4xl font-bold uppercase tracking-tight text-transparent sm:text-6xl">
                Hi, I&apos;m
                <br />
                Advithiya Duddu
              </h1>
            </div>
          ) : (
            <div className="mb-6 h-[220px] w-full sm:h-[260px] lg:mb-8 lg:h-[300px]">
              <AsciiText
                text={"HI, I'M\nADVITHIYA DUDDU"}
                asciiFontSize={3}
                textFontSize={120}
                textColor="#fdf9f3"
                planeBaseHeight={7}
                enableWaves
              />
            </div>
          )}

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="font-mono text-xs uppercase tracking-[0.3em] text-cyan/80"
          >
            {profile.location}
          </motion.p>
          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25 }}
            className="mt-4 max-w-xl text-center font-mono text-base text-dim sm:text-lg lg:text-left"
          >
            Pre-final year CSE (AI) student who builds across the stack &mdash; AI/ML/DL,
            computer vision, agentic systems, and the software engineering it takes to
            actually ship them. I learn fast, self-teach faster, and like understanding
            what's happening inside the box, not just whether the output looks right.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="mt-8 flex flex-wrap justify-center gap-4 lg:justify-start"
          >
            <a
              href="#experience"
              className="cursor-hover rounded-full border border-cyan/40 px-6 py-3 font-mono text-sm text-ink transition hover:border-cyan hover:bg-cyan/10"
            >
              View experience
            </a>
            <a
              href={profile.links.email}
              className="cursor-hover rounded-full bg-ink px-6 py-3 font-mono text-sm text-bg transition hover:bg-cyan"
            >
              Get in touch
            </a>
          </motion.div>
        </div>

        {/* Real photo, framed, next to the ASCII art */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.15 }}
          className="relative flex w-full flex-shrink-0 items-center justify-center lg:w-[320px]"
        >
          <div className="relative h-64 w-64 overflow-hidden rounded-[2rem] border border-cyan/30 shadow-[0_0_50px_-10px_rgba(255,176,32,0.45)] sm:h-80 sm:w-80">
            <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-bg/40 via-transparent to-transparent" />
            <img
              src="/img/advithiya.png"
              alt="Advithiya Duddu"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="pointer-events-none absolute -inset-3 -z-10 rounded-[2.5rem] border border-cyan/10 bg-cyan/5 blur-2xl" />
        </motion.div>
      </div>

      <div className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2 font-mono text-xs uppercase tracking-[0.3em] text-dim">
        scroll
      </div>
    </section>
  );
}
