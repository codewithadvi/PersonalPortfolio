import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  profile,
  experience,
  projects,
  publications,
  honors,
  blogPosts,
  skills,
} from '../data/resume';

type Line = { type: 'input' | 'output'; text: string };

const HELP_TEXT = `Available commands:
  help          show this list
  about         who is Advithiya
  experience    work history
  projects      featured projects + links
  research      research interests / AI safety framing
  publications  papers with DOI links
  honors        hackathon wins
  blog          Medium posts
  skills        tech stack
  contact       email / links
  clear         clear the screen

Try: about, projects, contact`;

function buildOutput(cmdRaw: string): string {
  const cmd = cmdRaw.trim().toLowerCase();
  switch (cmd) {
    case '':
      return '';
    case 'help':
      return HELP_TEXT;
    case 'about':
      return `${profile.name}

Pre-final year, B.Tech CSE (AI Specialization) @ Manipal Academy of
Higher Education, Bengaluru.

Give me a vision and I'll chase it until it's real. I build across the
stack — AI/ML/DL, computer vision, agentic systems, and the plain
software engineering it takes to actually ship any of that — because
a model is only as useful as the product wrapped around it.

I learn fast and self-teach faster, and the thing I care about most is
turning "I finally get it" into something someone else can get too —
that's basically why half this site exists.

Open to roles in AI / ML / DL / Computer Vision / Data Science /
Agentic AI / SDE / Full-Stack. Run "research" for what I want to spend
more of my time on, or "experience" / "projects" for the receipts.`;
    case 'experience':
      return experience
        .map(
          (e) =>
            `${e.org} — ${e.title} (${e.period})\n  ${e.summary}\n  tags: ${e.tags.join(', ')}`,
        )
        .join('\n\n');
    case 'projects':
      return projects
        .map((p, i) => `${i + 1}. ${p.name}\n   ${p.tagline}\n   tech: ${p.tech.join(', ')}`)
        .join('\n\n') + '\n\nSee the Work section below for full write-ups.';
    case 'research':
      return `Research Interests

I want to know what's actually happening inside the box. Not "the loss
went down" — I mean: what feature is this neuron tracking, which circuit
just fired, what's controlling that, and can I reach in and tinker with
it on purpose instead of by accident.

That's mechanistic interpretability, AI alignment, and scalable oversight
to a reviewer. To me it's just: neural networks should be glass boxes,
not black ones, and I want to help build the glass.

Day job: ML Intern at ISRO, building adversarial-robust, anomaly-detecting
transformer systems for satellite ground-segment traffic — which is where
this itch to actually understand what a model is doing started for real.
Run "publications" for the paper trail. Full version: /research.`;
    case 'publications':
      return publications
        .map(
          (p, i) =>
            `${i + 1}. ${p.title}\n   ${p.venue} — ${p.status}${
              p.doi ? `\n   doi: https://doi.org/${p.doi}` : ''
            }`,
        )
        .join('\n\n');
    case 'honors':
      return honors.map((h) => `${h.title} — ${h.event} (${h.date})`).join('\n');
    case 'blog':
      return blogPosts.map((b) => `${b.title} (${b.date})\n  ${b.url}`).join('\n\n');
    case 'skills':
      return Object.entries(skills)
        .map(([k, v]) => `${k}: ${v.join(', ')}`)
        .join('\n');
    case 'contact':
      return `email     ${profile.email}
linkedin  ${profile.links.linkedin}
github    ${profile.links.github}
medium    ${profile.links.medium}`;
    case 'sudo hire-me':
      return `[sudo] password for recruiter: ******

Permission granted. Running hire-me...

  ✓ fast learner, self-driven, does not need to be told twice
  ✓ actually understands the transformers under the hood, not just the API
  ✓ will explain the hard part back to you in a way that makes sense
  ✓ has more ideas than time and ships them anyway
  ✓ genuinely wants to make the black box a glass box

process exited 0. now email me: ${profile.email}`;
    default:
      return `command not found: ${cmdRaw}\ntype "help" for the list of commands`;
  }
}

const WELCOME_BANNER = `Advithiya Duddu — interactive terminal
type "help" for commands, or try "sudo hire-me" if you're in a hurry.
`;

export default function Terminal() {
  const [lines, setLines] = useState<Line[]>([]);
  const [booted, setBooted] = useState(false);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState<number | null>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-type welcome banner + demo commands on load.
  useEffect(() => {
    let cancelled = false;
    const typingSpeed = 18; // ms per char
    const delayBetweenCommands = 500;

    async function typeLine(text: string, asInput: boolean) {
      if (cancelled) return;
      let acc = '';
      setLines((prev) => [...prev, { type: asInput ? 'input' : 'output', text: '' }]);
      for (const ch of text) {
        if (cancelled) return;
        acc += ch;
        await new Promise((r) => setTimeout(r, typingSpeed));
        setLines((prev) => {
          const next = [...prev];
          next[next.length - 1] = { type: asInput ? 'input' : 'output', text: acc };
          return next;
        });
      }
    }

    async function boot() {
      await typeLine(WELCOME_BANNER.trim(), false);
      await new Promise((r) => setTimeout(r, delayBetweenCommands));
      await typeLine('about', true);
      await new Promise((r) => setTimeout(r, 150));
      await typeLine(buildOutput('about'), false);
      await new Promise((r) => setTimeout(r, delayBetweenCommands));
      await typeLine('help', true);
      await new Promise((r) => setTimeout(r, 150));
      await typeLine(HELP_TEXT, false);
      if (!cancelled) setBooted(true);
    }
    boot();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [lines]);

  function runCommand(raw: string) {
    const cmd = raw.trim();
    setLines((prev) => [...prev, { type: 'input', text: raw }]);
    if (cmd.toLowerCase() === 'clear') {
      setLines([]);
      return;
    }
    const out = buildOutput(cmd);
    if (out) setLines((prev) => [...prev, { type: 'output', text: out }]);
    if (cmd) setHistory((prev) => [...prev, raw]);
    setHistoryIdx(null);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      runCommand(input);
      setInput('');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      const idx = historyIdx === null ? history.length - 1 : Math.max(0, historyIdx - 1);
      setHistoryIdx(idx);
      setInput(history[idx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx === null) return;
      const idx = historyIdx + 1;
      if (idx >= history.length) {
        setHistoryIdx(null);
        setInput('');
      } else {
        setHistoryIdx(idx);
        setInput(history[idx]);
      }
    }
  }

  return (
    <section id="terminal" className="relative bg-bg/45 px-6 py-24 sm:px-12 lg:px-24">
      <motion.h2
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.5 }}
        className="mb-4 font-display text-3xl font-semibold text-ink sm:text-4xl"
      >
        Ask the{' '}
        <span className="bg-gradient-to-r from-cyan via-purple to-pink bg-clip-text text-transparent">
          Terminal
        </span>
      </motion.h2>
      <p className="mx-auto mb-10 max-w-2xl text-sm text-dim">
        A real command line, not a scripted demo. Type a command below — try{' '}
        <code className="text-cyan">help</code>.
      </p>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.5 }}
        className="mx-auto max-w-3xl"
      >
        <div className="terminal-window" onClick={() => inputRef.current?.focus()}>
          <div className="terminal-titlebar">
            <span className="terminal-dot" style={{ background: '#ff5f57' }} />
            <span className="terminal-dot" style={{ background: '#febc2e' }} />
            <span className="terminal-dot" style={{ background: '#28c840' }} />
            <span className="ml-2">advithiya@portfolio:~</span>
          </div>
          <div ref={bodyRef} className="terminal-body">
            {lines.map((l, i) =>
              l.type === 'input' ? (
                <div key={i}>
                  <span className="terminal-line-prompt">visitor@advithiya:~$ </span>
                  {l.text}
                </div>
              ) : (
                <div key={i} className="terminal-line-output">
                  {l.text}
                </div>
              ),
            )}
          </div>
          {booted && (
            <div className="terminal-input-row">
              <span className="terminal-line-prompt">visitor@advithiya:~$</span>
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={onKeyDown}
                className="terminal-input"
                autoComplete="off"
                spellCheck={false}
                aria-label="Terminal command input"
              />
              <span className="terminal-cursor" />
            </div>
          )}
        </div>
      </motion.div>
    </section>
  );
}
