const KONAMI = [
  'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown',
  'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight',
  'b', 'a',
];

const ASCII_PORTRAIT = `
                    .:-=+*##%%%%##*+=-:.
               .-+#%@@@@@@@@@@@@@@@@@@%#+-.
            :+%@@@@@@@@@@@@@@@@@@@@@@@@@@%+:
         .=%@@@@@@%#*+=-:....:-=+*#%@@@@@@@%=.
        =%@@@@%+-.                .-+%@@@@@%=
      .#@@@@#-      .:=+**##**+=:.     -#@@@@#.
     -%@@@@=      -*%@@@@@@@@@@@@%*-      =@@@@%-
    =@@@@@-     .#@@@@@@@@@@@@@@@@@@#.     -@@@@@=
   =@@@@@:     :@@@@@@#*+==++*#@@@@@@:     :@@@@@=
  .@@@@@+     .@@@@@#.   AD    .#@@@@@.     +@@@@@.
  +@@@@@.     #@@@@#  o=O F=F I=I C=C E     #@@@@@.
  +@@@@@.     %@@@@=                        =@@@@%.
  .@@@@@+     .@@@@@#.                    .#@@@@@.
   =@@@@@:     :%@@@@@#-                -#@@@@@%:
    =@@@@@-      :*%@@@@@%#+==-::-=+#%@@@@@%*:
     -%@@@@=        :=*%@@@@@@@@@@@@@@%*=:
      .#@@@@#-           .:-==++==-:.
        =%@@@@%+-.                .-+%@@@@@%=
         .=%@@@@@@%#*+=-:....:-=+*#%@@@@@@@%=.
            :+%@@@@@@@@@@@@@@@@@@@@@@@@@@%+:
               .-+#%@@@@@@@@@@@@@@@@@@%#+-.
                    .:-=+*##%%%%##*+=-:.
`;

const MANIFESTO = `> whoami
advithiya duddu / builder + ml intern @ isro

> cat manifesto.txt
I got here through building things: a federated BERT firewall for
satellite ground segments, a fairness auditor that never sees your
data leave its sandbox, a pipeline that reads a pulse to catch a
deepfake. Every one of those systems can fail in ways that are hard
to see from outside — a classifier confident on the wrong input, an
agent quietly doing the wrong thing well.

That's the part I keep getting pulled back to. Not just "does it
work" but "what is it actually doing internally, and would I notice
if it started lying to me." Increasingly that means spending less
time shipping the model and more time trying to understand it —
mechanistic interpretability, robustness under distribution shift,
systems that stay honest when the input is trying to trick them.

No overclaiming here: I'm early in this, an intern and a student,
not a safety researcher with a publication record in the field. But
it's the direction I keep reaching for, on purpose.

> echo $STATUS
still building. still reading. still asking what's inside the box.

> _
`;

/**
 * Hidden Konami-code overlay: CRT scanlines, typewriter ASCII portrait,
 * then a typewriter "research manifesto". ESC or close hitbox dismisses it.
 */
export class ASCIITerminal {
  constructor() {
    this.buffer = [];
    this.el = null;
    this.onKeydown = this.onKeydown.bind(this);
    window.addEventListener('keydown', this.onKeydown);
  }

  onKeydown(e) {
    if (this.isOpen) {
      if (e.key === 'Escape') this.close();
      return;
    }
    this.buffer.push(e.key);
    if (this.buffer.length > KONAMI.length) this.buffer.shift();
    if (this.buffer.length === KONAMI.length && this.buffer.every((k, i) => k === KONAMI[i])) {
      this.open();
      this.buffer = [];
    }
  }

  open() {
    if (this.isOpen) return;
    this.isOpen = true;
    this.buildDOM();
    this.typewrite();
  }

  buildDOM() {
    const el = document.createElement('div');
    el.className = 'ascii-terminal-overlay';
    el.innerHTML = `
      <div class="ascii-terminal-overlay__scanlines"></div>
      <div class="ascii-terminal-overlay__close" title="close (Esc)">✕</div>
      <pre class="ascii-terminal-overlay__content"></pre>
    `;
    document.body.appendChild(el);
    el.querySelector('.ascii-terminal-overlay__close').addEventListener('click', () => this.close());
    this.el = el;
    this.contentEl = el.querySelector('.ascii-terminal-overlay__content');
  }

  async typewrite() {
    const full = ASCII_PORTRAIT + '\n' + MANIFESTO;
    let i = 0;
    const step = () => {
      if (!this.isOpen) return;
      // portrait renders in bigger chunks per frame for speed, manifesto char-by-char
      const inPortrait = i < ASCII_PORTRAIT.length;
      const chunk = inPortrait ? 3 : 1;
      i = Math.min(full.length, i + chunk);
      this.contentEl.textContent = full.slice(0, i);
      if (i < full.length) {
        this.timeoutId = setTimeout(step, inPortrait ? 4 : 12);
      }
    };
    step();
  }

  close() {
    this.isOpen = false;
    clearTimeout(this.timeoutId);
    if (this.el) {
      this.el.remove();
      this.el = null;
    }
  }

  dispose() {
    window.removeEventListener('keydown', this.onKeydown);
    this.close();
  }
}
