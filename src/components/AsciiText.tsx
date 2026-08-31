import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import './AsciiText.css';

/**
 * Real Three.js canvas-to-ASCII text renderer, ported from the client's
 * reference CodePen implementation. Draws `text` to an offscreen canvas,
 * uses it as a texture on a wavy plane rendered via WebGL, then reads the
 * rendered pixels back and maps luminance to an ASCII charset which is
 * written into a <pre> overlay. Mouse movement drives plane rotation and a
 * hue-rotate filter on the ASCII output.
 */

const CHARS =
  ' .\'`^",:;Il!i~+_-?][}{1)(|/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$';

class CanvasTxt {
  text: string;
  fontSize: number;
  fontFamily: string;
  color: string;
  font: string;
  canvas: HTMLCanvasElement;
  context: CanvasRenderingContext2D;
  width = 0;
  height = 0;

  constructor(
    text: string,
    { fontSize = 200, fontFamily = "'IBM Plex Mono', monospace", color = '#fdf9f3' } = {}
  ) {
    this.text = text;
    this.fontSize = fontSize;
    this.fontFamily = fontFamily;
    this.color = color;
    this.font = `600 ${this.fontSize}px ${this.fontFamily}`;
    this.canvas = document.createElement('canvas');
    this.context = this.canvas.getContext('2d')!;
  }

  // Supports multi-line text via literal "\n" in the source string (e.g.
  // "HI, I'M\nADVITHIYA DUDDU") so the longer greeting can wrap onto two
  // lines instead of overflowing/shrinking a single-line render.
  get lines() {
    return this.text.split('\n');
  }

  resize() {
    this.context.font = this.font;
    const lines = this.lines;
    const widest = Math.max(...lines.map((l) => this.context.measureText(l).width));
    const textWidth = Math.ceil(widest) + 40;
    const lineHeight = this.fontSize * 1.15;
    const textHeight = lineHeight * lines.length + this.fontSize * 0.3;
    this.canvas.width = textWidth;
    this.canvas.height = textHeight;
    this.width = textWidth;
    this.height = textHeight;
  }

  render() {
    this.context.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.context.font = this.font;
    this.context.fillStyle = this.color;
    this.context.textBaseline = 'middle';
    this.context.textAlign = 'center';
    const lines = this.lines;
    const lineHeight = this.fontSize * 1.15;
    const startY = this.canvas.height / 2 - (lineHeight * (lines.length - 1)) / 2;
    lines.forEach((line, i) => {
      this.context.fillText(line, this.canvas.width / 2, startY + i * lineHeight);
    });
  }

  get texture() {
    return this.canvas;
  }
}

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  uniform float uTime;
  uniform bool uEnableWaves;

  void main() {
    vUv = uv;
    float time = uTime * 5.0;

    vec3 pos = position;

    if (uEnableWaves) {
      // Client feedback: the text was "hard to read" because it kept
      // visibly flexing/rippling. Amplitudes cut ~90% further (from 0.15 /
      // 0.06) so this reads as a faint, barely-perceptible reactive shimmer
      // rather than a legibility-breaking wave.
      pos.x = pos.x + (sin(vUv.y * 10.0 + time) * 0.015);
      pos.y = pos.y + (cos(vUv.x * 10.0 + time) * 0.006);
    }

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const fragmentShader = /* glsl */ `
  varying vec2 vUv;
  uniform float uTime;
  uniform sampler2D uTexture;

  void main() {
    float time = uTime;
    vec2 pos = vUv;

    float r = texture2D(uTexture, pos + 0.003 * vec2(cos(time), sin(time))).r;
    float g = texture2D(uTexture, pos).g;
    float b = texture2D(uTexture, pos - 0.003 * vec2(cos(time), sin(time))).b;
    float a = texture2D(uTexture, pos).a;
    gl_FragColor = vec4(r, g, b, a);
  }
`;

class AsciiFilter {
  renderer: THREE.WebGLRenderer;
  domElement: HTMLDivElement;
  pre: HTMLPreElement;
  width = 0;
  height = 0;
  cols = 0;
  rows = 0;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  center = { x: 0, y: 0 };
  mouse = { x: 0, y: 0 };
  fontSize: number;
  charset: string;

  constructor(renderer: THREE.WebGLRenderer, { fontSize = 8, charset = CHARS } = {}) {
    this.renderer = renderer;
    this.fontSize = fontSize;
    this.charset = charset;

    this.domElement = document.createElement('div');
    this.domElement.style.position = 'absolute';
    this.domElement.style.inset = '0';
    this.domElement.style.pointerEvents = 'none';

    this.pre = document.createElement('pre');
    this.domElement.appendChild(this.pre);
    this.pre.classList.add('ascii-text-pre');

    this.canvas = document.createElement('canvas');
    this.ctx = this.canvas.getContext('2d')!;
    this.domElement.appendChild(this.canvas);
    this.canvas.style.display = 'none';
  }

  setSize(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.renderer.setSize(width, height);
    this.reset();
  }

  reset() {
    this.canvas.width = this.width;
    this.canvas.height = this.height;
    this.cols = Math.floor(this.width / (this.fontSize * 0.6));
    this.rows = Math.floor(this.height / this.fontSize);
    // The <pre> must actually render at `fontSize` px — without this it
    // stays at the browser default (16px), so the cols/rows grid computed
    // above (sized for `fontSize`-px cells) gets displayed roughly 2x too
    // large, overflows the container, and is clipped to an illegible
    // top-left fragment instead of the full letterforms.
    this.pre.style.fontSize = `${this.fontSize}px`;
    this.pre.style.lineHeight = `${this.fontSize}px`;
  }

  render(scene: THREE.Scene, camera: THREE.Camera) {
    this.renderer.render(scene, camera);

    const w = this.cols;
    const h = this.rows;
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.ctx.drawImage(this.renderer.domElement, 0, 0, w, h);

    let imgData: ImageData;
    try {
      imgData = this.ctx.getImageData(0, 0, w, h);
    } catch {
      return;
    }

    let str = '';
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        const r = imgData.data[i];
        const g = imgData.data[i + 1];
        const b = imgData.data[i + 2];
        const a = imgData.data[i + 3];
        const brightness = a === 0 ? 0 : (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        const charIdx = Math.min(
          this.charset.length - 1,
          Math.floor(brightness * (this.charset.length - 1))
        );
        str += this.charset[charIdx];
      }
      str += '\n';
    }
    this.pre.textContent = str;
  }
}

class CanvAscii {
  container: HTMLElement;
  width: number;
  height: number;
  text: string;
  asciiFontSize: number;
  textFontSize: number;
  textColor: string;
  planeBaseHeight: number;
  enableWaves: boolean;

  camera: THREE.PerspectiveCamera;
  scene: THREE.Scene;
  mesh!: THREE.Mesh;
  renderer: THREE.WebGLRenderer;
  filter: AsciiFilter;
  canvasTxt: CanvasTxt;
  mouse = { x: 0, y: 0 };
  animationFrameId = 0;
  time = 0;
  textAspect = 1;

  /**
   * Contain-fit the text plane inside the camera's visible frustum at its
   * fixed z-distance, for the given container width/height, instead of
   * relying on a fixed `planeBaseHeight` constant that only fit one
   * particular container aspect ratio. Without this, a wide single-line
   * string like "ADVITHIYA DUDDU" either got clipped left/right (plane
   * wider than the frustum) or under-filled the frame vertically
   * (plane shorter than the frustum), both of which destroy legibility.
   */
  fitPlaneToView(textAspect: number, width: number, height: number) {
    // Lowered from 0.92: at 92% fill there was only ~4% margin per side once
    // the width-based clamp branch kicked in (the common case for a wide
    // single-line string like "ADVITHIYA DUDDU"), and the vertex shader's
    // wave displacement (up to 0.5 world units on top of that) was enough to
    // push the leftmost glyphs outside the camera frustum, clipping "AD".
    // 0.82 leaves real breathing room on both edges.
    const fillFactor = 0.82;
    const visibleHeight =
      2 * this.camera.position.z * Math.tan((this.camera.fov * Math.PI) / 360);
    const visibleWidth = visibleHeight * (width / height);

    let planeHeight = visibleHeight * fillFactor;
    let planeWidth = planeHeight * textAspect;

    if (planeWidth > visibleWidth * fillFactor) {
      planeWidth = visibleWidth * fillFactor;
      planeHeight = planeWidth / textAspect;
    }

    return { planeWidth, planeHeight };
  }

  constructor(
    opts: {
      text: string;
      asciiFontSize: number;
      textFontSize: number;
      textColor: string;
      planeBaseHeight: number;
      enableWaves: boolean;
    },
    container: HTMLElement,
    width: number,
    height: number
  ) {
    this.text = opts.text;
    this.asciiFontSize = opts.asciiFontSize;
    this.textFontSize = opts.textFontSize;
    this.textColor = opts.textColor;
    this.planeBaseHeight = opts.planeBaseHeight;
    this.enableWaves = opts.enableWaves;
    this.container = container;
    this.width = width;
    this.height = height;

    this.camera = new THREE.PerspectiveCamera(45, this.width / this.height, 1, 1000);
    this.camera.position.z = 30;

    this.scene = new THREE.Scene();

    this.canvasTxt = new CanvasTxt(this.text, {
      fontSize: this.textFontSize,
      fontFamily: "'IBM Plex Mono', monospace",
      color: this.textColor,
    });
    this.canvasTxt.resize();
    this.canvasTxt.render();

    const texture = new THREE.CanvasTexture(this.canvasTxt.canvas);
    texture.needsUpdate = true;

    const textAspect = this.canvasTxt.width / this.canvasTxt.height;
    this.textAspect = textAspect;
    const { planeWidth, planeHeight } = this.fitPlaneToView(textAspect, width, height);

    const geometry = new THREE.PlaneGeometry(planeWidth, planeHeight, 36, 36);
    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uTexture: { value: texture },
        uEnableWaves: { value: this.enableWaves },
      },
      transparent: true,
    });

    this.mesh = new THREE.Mesh(geometry, material);
    this.scene.add(this.mesh);

    this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false });
    this.renderer.setClearColor(0x000000, 0);

    this.filter = new AsciiFilter(this.renderer, { fontSize: this.asciiFontSize, charset: CHARS });
    this.container.appendChild(this.filter.domElement);

    this.setSize(width, height);

    this.animate = this.animate.bind(this);
    this.animate();
  }

  setSize(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.filter.setSize(width, height);

    // Re-fit the plane to the new frustum so a viewport/container resize
    // (e.g. crossing a Tailwind breakpoint) doesn't leave the plane
    // clipped or shrunk relative to the newly sized frame.
    const { planeWidth, planeHeight } = this.fitPlaneToView(this.textAspect, width, height);
    this.mesh.geometry.dispose();
    this.mesh.geometry = new THREE.PlaneGeometry(planeWidth, planeHeight, 36, 36);
  }

  updateRotation() {
    const material = this.mesh.material as THREE.ShaderMaterial;
    // Client feedback: dramatic mouse-driven rotation made the text flip and
    // become hard to read, and a continuous hue-rotate filter kept cycling
    // its color. Both are toned way down / removed: rotation range cut from
    // +/-0.4 rad to a subtle +/-0.05 rad tilt, lerped much more slowly so it
    // never reads as a "flip" — just a faint reactive parallax. The color is
    // now a single fixed gold (see AsciiText.css) with no runtime filter.
    const clamp = (v: number) => Math.min(0.05, Math.max(-0.05, v));
    const x = clamp(this.mouse.y * 0.05);
    const y = clamp(this.mouse.x * 0.05);
    this.mesh.rotation.x += (x - this.mesh.rotation.x) * 0.02;
    this.mesh.rotation.y += (y - this.mesh.rotation.y) * 0.02;
    material.uniforms.uTime.value = this.time;
  }

  animate() {
    this.animationFrameId = requestAnimationFrame(this.animate);
    this.time += 0.016;
    this.updateRotation();
    this.filter.render(this.scene, this.camera);
  }

  updateMouse(x: number, y: number) {
    this.mouse.x = x;
    this.mouse.y = y;
  }

  dispose() {
    cancelAnimationFrame(this.animationFrameId);
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.ShaderMaterial).dispose();
    this.renderer.dispose();
    if (this.filter.domElement.parentElement === this.container) {
      this.container.removeChild(this.filter.domElement);
    }
  }
}

type AsciiTextProps = {
  text: string;
  asciiFontSize?: number;
  textFontSize?: number;
  textColor?: string;
  planeBaseHeight?: number;
  enableWaves?: boolean;
  className?: string;
};

export default function AsciiText({
  text,
  asciiFontSize = 8,
  textFontSize = 200,
  textColor = '#fdf9f3',
  planeBaseHeight = 8,
  enableWaves = true,
  className = '',
}: AsciiTextProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const instanceRef = useRef<CanvAscii | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let observer: IntersectionObserver | null = null;
    let resizeObserver: ResizeObserver | null = null;

    function init() {
      if (!container || instanceRef.current) return;
      const { width, height } = container.getBoundingClientRect();
      if (width === 0 || height === 0) return;
      instanceRef.current = new CanvAscii(
        {
          text,
          asciiFontSize,
          textFontSize,
          textColor,
          planeBaseHeight,
          enableWaves: enableWaves && !reducedMotion,
        },
        container,
        width,
        height
      );
    }

    function onPointerMove(e: PointerEvent) {
      if (!container || !instanceRef.current) return;
      // Fresh rect every event (stays correct across scroll/resize/layout
      // shifts). The listener is on `window` (so the tilt reacts even when
      // the pointer is slightly outside the small container), which means
      // clientX/Y can land far outside the container's bounds — without
      // clamping, x/y swing to 5-10x the intended [-1, 1] range whenever the
      // mouse is anywhere else on the page, and that huge target rotation
      // slowly lerping in is what read as random/erratic "sideways" drift.
      const rect = container.getBoundingClientRect();
      const rawX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const rawY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      const x = Math.min(1, Math.max(-1, rawX));
      const y = Math.min(1, Math.max(-1, rawY));
      instanceRef.current.updateMouse(x, y);
    }

    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            init();
          }
        });
      },
      { threshold: 0.01 }
    );
    observer.observe(container);

    resizeObserver = new ResizeObserver(() => {
      if (!container || !instanceRef.current) return;
      const { width, height } = container.getBoundingClientRect();
      if (width > 0 && height > 0) {
        instanceRef.current.setSize(width, height);
      }
    });
    resizeObserver.observe(container);

    window.addEventListener('pointermove', onPointerMove);

    return () => {
      observer?.disconnect();
      resizeObserver?.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      instanceRef.current?.dispose();
      instanceRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, asciiFontSize, textFontSize, textColor, planeBaseHeight, enableWaves]);

  return <div ref={containerRef} className={`ascii-text-container ${className}`} />;
}
