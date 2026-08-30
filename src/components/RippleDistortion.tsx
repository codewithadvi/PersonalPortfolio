import { useEffect, useRef } from 'react';
import { Renderer, Camera, Transform, Triangle, Program, Mesh, Texture, Flowmap, Vec2 } from 'ogl';
import './RippleDistortion.css';

/**
 * Ripple-distortion interactive background built on the `ogl` WebGL
 * library. Two render passes:
 *  1. a Flowmap pass that accumulates a mouse/pointer velocity field
 *     (the "wave/displacement field")
 *  2. a composite fragment shader that samples the source texture with
 *     that displacement field applied, producing the ripple.
 *
 * The source image is generated at runtime as a canvas-drawn abstract dark
 * gold/orange gradient-mesh texture — there is no client photo asset in
 * this repo, so no external portrait/photo URL is used here. (If a real
 * headshot is supplied later, it can be dropped in as the `src` prop
 * instead of `generateAbstractTexture()` to get an ASCII/ripple treatment
 * of an actual photo.)
 */
type RippleDistortionProps = {
  src?: string;
  tint?: [number, number, number];
  grayscale?: boolean;
  className?: string;
  trigger?: 'hover' | 'click';
  quality?: 'low' | 'medium' | 'high';
};

function generateAbstractTexture(): string {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.fillStyle = '#0a0708';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const blobs: [number, number, number, string][] = [
    [280, 300, 520, 'rgba(255,176,32,0.55)'],
    [760, 220, 460, 'rgba(232,89,12,0.5)'],
    [520, 760, 560, 'rgba(255,107,53,0.45)'],
    [880, 820, 380, 'rgba(255,213,128,0.35)'],
    [120, 820, 340, 'rgba(232,89,12,0.4)'],
  ];

  for (const [x, y, r, color] of blobs) {
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, color);
    grad.addColorStop(1, 'rgba(10,7,8,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // subtle noise for texture
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < imgData.data.length; i += 4) {
    const n = (Math.random() - 0.5) * 14;
    imgData.data[i] = Math.min(255, Math.max(0, imgData.data[i] + n));
    imgData.data[i + 1] = Math.min(255, Math.max(0, imgData.data[i + 1] + n));
    imgData.data[i + 2] = Math.min(255, Math.max(0, imgData.data[i + 2] + n));
  }
  ctx.putImageData(imgData, 0, 0);

  return canvas.toDataURL('image/png');
}

const vertex = /* glsl */ `
  attribute vec2 uv;
  attribute vec2 position;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 0, 1);
  }
`;

const fragment = /* glsl */ `
  precision highp float;
  uniform sampler2D tMap;
  uniform sampler2D tFlow;
  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uImageResolution;
  uniform vec3 uTint;
  uniform float uGrayscale;
  varying vec2 vUv;

  void main() {
    vec3 flow = texture2D(tFlow, vUv).rgb;

    vec2 ratio = vec2(
      min(uResolution.x / uResolution.y / (uImageResolution.x / uImageResolution.y), 1.0),
      min(uResolution.y / uResolution.x / (uImageResolution.y / uImageResolution.x), 1.0)
    );
    vec2 uv = vec2(
      vUv.x * ratio.x + (1.0 - ratio.x) * 0.5,
      vUv.y * ratio.y + (1.0 - ratio.y) * 0.5
    );

    uv += flow.xy * 0.12;

    vec4 tex = texture2D(tMap, uv);
    vec3 color = tex.rgb;

    float grey = dot(color, vec3(0.299, 0.587, 0.114));
    vec3 tinted = mix(vec3(0.02, 0.015, 0.01), uTint, grey);
    color = mix(color, tinted, uGrayscale);

    float ripple = length(flow.xy);
    color += uTint * ripple * 0.8;

    gl_FragColor = vec4(color, 1.0);
  }
`;

const QUALITY_SCALE: Record<'low' | 'medium' | 'high', number> = {
  low: 0.5,
  medium: 0.75,
  high: 1,
};

export default function RippleDistortion({
  src,
  tint = [1.0, 0.69, 0.13],
  grayscale = true,
  className = '',
  trigger = 'hover',
  quality = 'high',
}: RippleDistortionProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let raf = 0;
    let destroyed = false;
    let active = trigger === 'hover';

    const qualityScale = QUALITY_SCALE[quality] ?? 1;
    const renderer = new Renderer({
      dpr: Math.min(window.devicePixelRatio, 2) * qualityScale,
      alpha: true,
    });
    const gl = renderer.gl;
    container.appendChild(gl.canvas);
    gl.clearColor(0, 0, 0, 0);

    const camera = new Camera(gl);
    camera.position.z = 1;
    const scene = new Transform();

    const flowmap = new Flowmap(gl, {
      falloff: 0.28,
      alpha: 0.35,
      dissipation: 0.94,
      size: Math.round(128 * qualityScale),
    });

    const image = new Image();
    image.crossOrigin = 'anonymous';
    const texture = new Texture(gl);
    const imageResolution = new Vec2(1024, 1024);
    image.onload = () => {
      texture.image = image;
      imageResolution.set(image.naturalWidth || 1024, image.naturalHeight || 1024);
    };
    image.src = src || generateAbstractTexture();

    const geometry = new Triangle(gl);
    const program = new Program(gl, {
      vertex,
      fragment,
      uniforms: {
        tMap: { value: texture },
        tFlow: { value: flowmap.uniform },
        uTime: { value: 0 },
        uResolution: { value: new Vec2(container.clientWidth, container.clientHeight) },
        uImageResolution: { value: imageResolution },
        uTint: { value: tint },
        uGrayscale: { value: grayscale ? 1 : 0 },
      },
    });
    const mesh = new Mesh(gl, { geometry, program });
    mesh.setParent(scene);

    const mouse = new Vec2(-1, -1);
    const velocity = new Vec2();
    let velocityNeedsUpdate = false;
    let lastTime = performance.now();
    let lastMouse = new Vec2();

    function resize() {
      if (!container) return;
      renderer.setSize(container.clientWidth, container.clientHeight);
      program.uniforms.uResolution.value.set(container.clientWidth, container.clientHeight);
    }
    window.addEventListener('resize', resize);
    resize();

    function updateMouse(clientX: number, clientY: number) {
      const rect = container!.getBoundingClientRect();
      const x = (clientX - rect.left) / rect.width;
      const y = 1 - (clientY - rect.top) / rect.height;

      if (!lastMouse.x && !lastMouse.y) {
        lastMouse.set(x, y);
      }

      const deltaX = x - lastMouse.x;
      const deltaY = y - lastMouse.y;
      lastMouse.set(x, y);

      const time = performance.now();
      const delta = Math.max(14, time - lastTime);
      lastTime = time;

      velocity.set(deltaX / delta, deltaY / delta);
      velocityNeedsUpdate = true;

      mouse.set(x, y);
    }

    function onPointerMove(e: PointerEvent) {
      if (!active) return;
      updateMouse(e.clientX, e.clientY);
    }
    function onPointerDown(e: PointerEvent) {
      if (trigger === 'click') {
        active = true;
        updateMouse(e.clientX, e.clientY);
      }
    }
    function onPointerUp() {
      if (trigger === 'click') active = false;
    }
    // Listeners attach to `window`, not the container, so a
    // `pointer-events: none` mounting div (used for the sitewide
    // background layer) still tracks the cursor correctly.
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);

    function update() {
      if (destroyed) return;
      raf = requestAnimationFrame(update);

      if (velocityNeedsUpdate) {
        velocityNeedsUpdate = false;
      } else {
        velocity.set(velocity.x * 0.9, velocity.y * 0.9);
      }

      flowmap.mouse.copy(mouse);
      flowmap.velocity.lerp(velocity, velocity.len() ? 1 : 0.1);
      flowmap.update();

      program.uniforms.uTime.value = performance.now() * 0.001;
      renderer.render({ scene, camera });
    }
    raf = requestAnimationFrame(update);

    return () => {
      destroyed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      if (gl.canvas.parentElement === container) {
        container.removeChild(gl.canvas);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, grayscale, trigger, quality]);

  return <div ref={containerRef} className={`ripple-distortion ${className}`} />;
}
