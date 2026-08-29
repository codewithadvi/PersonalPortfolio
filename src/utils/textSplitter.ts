// Lightweight text splitter (chars/words/lines), no paid GSAP plugin required.
// Ported technique from the reference site's src/utils/textSplitter.ts.
export class TextSplitter {
  chars: Element[] = [];
  words: Element[] = [];
  lines: Element[] = [];
  elements: Element[] = [];
  private originalHTML: Map<Element, string> = new Map();

  constructor(
    target: string | Element | NodeListOf<Element> | Element[],
    vars?: { type?: string; linesClass?: string }
  ) {
    const type = vars?.type || 'chars,words,lines';
    const linesClass = vars?.linesClass || 'split-line';

    let elements: Element[] = [];
    if (typeof target === 'string') {
      elements = Array.from(document.querySelectorAll(target));
    } else if (target instanceof NodeList) {
      elements = Array.from(target);
    } else if (Array.isArray(target)) {
      elements = target;
    } else {
      elements = [target];
    }
    this.elements = elements;

    elements.forEach((element) => {
      this.originalHTML.set(element, element.innerHTML);

      if (type.includes('chars') && type.includes('words')) {
        this.splitWords(element);
        this.splitCharsFromWords(element);
      } else if (type.includes('chars')) {
        this.splitChars(element);
      } else if (type.includes('words')) {
        this.splitWords(element);
      }

      if (type.includes('lines')) {
        this.splitLines(element, linesClass);
      }
    });
  }

  private splitChars(element: Element) {
    const text = element.textContent || '';
    element.innerHTML = text
      .split('')
      .map((char) =>
        char === ' '
          ? '<span class="split-char"> </span>'
          : char === '\n'
          ? '<br>'
          : `<span class="split-char">${char}</span>`
      )
      .join('');
    this.chars.push(...Array.from(element.querySelectorAll('.split-char')));
  }

  private splitWords(element: Element) {
    const text = element.textContent || '';
    element.innerHTML = text
      .split(/(\s+)/)
      .map((word) => (word.trim().length === 0 ? word : `<span class="split-word">${word}</span>`))
      .join('');
    this.words.push(...Array.from(element.querySelectorAll('.split-word')));
  }

  private splitCharsFromWords(element: Element) {
    const words = element.querySelectorAll('.split-word');
    words.forEach((word) => {
      const text = word.textContent || '';
      word.innerHTML = text
        .split('')
        .map((char) => `<span class="split-char">${char}</span>`)
        .join('');
      this.chars.push(...Array.from(word.querySelectorAll('.split-char')));
    });
  }

  private splitLines(element: Element, linesClass: string) {
    requestAnimationFrame(() => {
      const items = element.querySelectorAll('.split-word, .split-char');
      if (items.length === 0) return;

      let currentLine: Element[] = [];
      const lines: Element[][] = [];
      let currentTop = 0;

      items.forEach((item) => {
        const rect = item.getBoundingClientRect();
        if (currentTop === 0) currentTop = rect.top;
        if (Math.abs(rect.top - currentTop) > 5) {
          if (currentLine.length > 0) lines.push([...currentLine]);
          currentLine = [item];
          currentTop = rect.top;
        } else {
          currentLine.push(item);
        }
      });
      if (currentLine.length > 0) lines.push(currentLine);

      lines.forEach((line) => {
        if (line.length === 0) return;
        const wrapper = document.createElement('span');
        wrapper.className = linesClass;
        wrapper.style.display = 'block';
        const first = line[0];
        first.parentNode?.insertBefore(wrapper, first);
        line.forEach((item) => {
          if (item.parentNode === wrapper.parentNode) wrapper.appendChild(item);
        });
      });

      this.lines.push(...Array.from(element.querySelectorAll(`.${linesClass}`)));
    });
  }

  revert() {
    this.elements.forEach((element) => {
      const original = this.originalHTML.get(element);
      if (original !== undefined) element.innerHTML = original;
    });
    this.chars = [];
    this.words = [];
    this.lines = [];
    this.originalHTML.clear();
  }
}
