import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { profile, experience, skills } from '../data/resume';
import Reveal from '../components/Reveal';
import GaltonBoard from './GaltonBoard';
import './Terminal.css';

const ASCII = String.raw`
   █████╗ ██████╗
  ██╔══██╗██╔══██╗
  ███████║██║  ██║
  ██╔══██║██║  ██║
  ██║  ██║██████╔╝
  ╚═╝  ╚═╝╚═════╝
`;

type Line = { type: 'out' | 'cmd' | 'err' | 'widget'; text: string };

const HELP = `available commands:
  help                 show this list
  whoami                who is Advithiya
  skills                dump the skills matrix
  education              degree + institution
  experience             list all roles
  experience <company>   detail one role (isro / auv / quinbay / aiexecute)
  contact                ways to reach me
  clt                    drop some balls, watch a bell curve form
  sudo hire-me           ???
  clear                  clear the screen`;

function whoami() {
  return `${profile.name} — AI/ML engineer & researcher.
${profile.education}
Based in ${profile.location}.
Currently: ML Intern @ ISRO, building a federated BERT-based WAF.
Also: Software Subsystem Lead on an autonomous underwater vehicle team.
Long-term direction: AI safety, alignment, mechanistic interpretability.`;
}

function skillsDump() {
  return Object.entries(skills)
    .map(([k, v]) => `  ${k.padEnd(10)} ${v.join(', ')}`)
    .join('\n');
}

function experienceList() {
  return experience
    .map((e) => `  ${e.id.padEnd(10)} ${e.title} @ ${e.org}  (${e.period})`)
    .join('\n');
}

function experienceDetail(id: string) {
  const e = experience.find((x) => x.id === id || x.org.toLowerCase().includes(id));
  if (!e) return `no such role "${id}". try: isro, auv, quinbay, aiexecute`;
  return `${e.title} @ ${e.org}  (${e.period})
${e.summary}

${e.bullets.map((b) => `  • ${b}`).join('\n')}

tags: ${e.tags.join(', ')}`;
}

function runCommand(raw: string): Line[] {
  const input = raw.trim();
  const [cmd, ...rest] = input.split(/\s+/);
  const arg = rest.join(' ').toLowerCase();

  switch (cmd?.toLowerCase()) {
    case '':
      return [];
    case 'help':
      return [{ type: 'out', text: HELP }];
    case 'whoami':
      return [{ type: 'out', text: whoami() }];
    case 'skills':
      return [{ type: 'out', text: skillsDump() }];
    case 'education':
      return [{ type: 'out', text: profile.education }];
    case 'experience':
      return [{ type: 'out', text: arg ? experienceDetail(arg) : experienceList() }];
    case 'contact':
      return [
        {
          type: 'out',
          text: `email    ${profile.email}
phone    ${profile.phone}
linkedin ${profile.links.linkedin}
github   ${profile.links.github}
medium   ${profile.links.medium}`,
        },
      ];
    case 'sudo':
      if (arg === 'hire-me') {
        return [
          {
            type: 'out',
            text: `[sudo] password for recruiter: ********
permission granted.
> spinning up onboarding.sh ...
> allocating desk, laptop, way too much coffee ...
> done. offer letter incoming. see contact for the real thing.`,
          },
        ];
      }
      return [{ type: 'err', text: `sudo: ${arg || '(nothing)'}: command not found` }];
    case 'clt':
      return [
        { type: 'out', text: 'each ball bounces left/right off every peg at random — enough of them, and it converges on a bell curve. that\'s the central limit theorem.' },
        { type: 'widget', text: 'clt' },
      ];
    case 'clear':
      return [];
    default:
      return [{ type: 'err', text: `command not found: ${cmd}. type "help" for a list.` }];
  }
}

export default function Terminal() {
  const [lines, setLines] = useState<Line[]>([]);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [histIndex, setHistIndex] = useState<number | null>(null);
  const [booted, setBooted] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setBooted(true);
      setLines([
        { type: 'out', text: ASCII },
        { type: 'out', text: `advithiya@portfolio:~$ welcome. type "help" to get started.` },
      ]);
    }, 350);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight });
  }, [lines]);

  const submit = () => {
    const cmdText = input;
    const result = runCommand(cmdText);
    if (cmdText.trim().toLowerCase() === 'clear') {
      setLines([]);
    } else {
      setLines((prev) => [...prev, { type: 'cmd', text: cmdText }, ...result]);
    }
    if (cmdText.trim()) setHistory((prev) => [...prev, cmdText]);
    setHistIndex(null);
    setInput('');
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      submit();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!history.length) return;
      const next = histIndex === null ? history.length - 1 : Math.max(0, histIndex - 1);
      setHistIndex(next);
      setInput(history[next]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histIndex === null) return;
      const next = histIndex + 1;
      if (next >= history.length) {
        setHistIndex(null);
        setInput('');
      } else {
        setHistIndex(next);
        setInput(history[next]);
      }
    }
  };

  return (
    <section className="section" id="terminal">
      <div className="container">
        <Reveal>
          <div className="eyebrow">02 — interactive</div>
          <h2 className="section-title">Poke around.</h2>
          <p className="section-sub">
            A real, typeable terminal. Try <code>whoami</code>, <code>experience isro</code>,
            <code>clt</code>, or take the shortcut with <code>sudo hire-me</code>.
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="term-window cursor-hover" onClick={() => inputRef.current?.focus()}>
            <div className="term-titlebar">
              <span className="term-dot term-dot-r" />
              <span className="term-dot term-dot-y" />
              <span className="term-dot term-dot-g" />
              <span className="term-title">advithiya@portfolio — zsh</span>
            </div>
            <div className="term-body" ref={bodyRef}>
              {booted &&
                lines.map((l, i) =>
                  l.type === 'widget' ? (
                    <div key={i} className="term-line">
                      <GaltonBoard />
                    </div>
                  ) : (
                    <div key={i} className={`term-line term-${l.type}`}>
                      {l.type === 'cmd' ? (
                        <>
                          <span className="term-prompt">➜ ~ </span>
                          {l.text}
                        </>
                      ) : (
                        l.text
                      )}
                    </div>
                  )
                )}
              <div className="term-line term-input-row">
                <span className="term-prompt">➜ ~ </span>
                <input
                  ref={inputRef}
                  className="term-input"
                  value={input}
                  autoComplete="off"
                  spellCheck={false}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={onKeyDown}
                  aria-label="terminal input"
                />
                <span className="term-caret">_</span>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
