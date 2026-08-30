import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import './LiquidEther.css';

/**
 * Real-time WebGL fluid simulation used as the sitewide background, ported
 * from the client's pasted reference implementation (three.js-based
 * Common/Mouse/AutoDriver + Advection/ExternalForce/Viscous/Divergence/
 * Poisson/Pressure shader pass pipeline, composited through a color-ramp
 * palette texture). Recolored to the site's gold/amber/orange tokens
 * instead of the reference's purple/pink palette.
 *
 * Internal simulation classes are kept as plain JS-style logic (typed
 * loosely) inside this file per the porting instructions — only the
 * exported component's props are meaningfully typed.
 */

type LiquidEtherProps = {
  colors?: string[];
  mouseForce?: number;
  cursorSize?: number;
  isViscous?: boolean;
  viscous?: number;
  iterationsViscous?: number;
  iterationsPoisson?: number;
  resolution?: number;
  dt?: number;
  BFECC?: boolean;
  autoDemo?: boolean;
  autoSpeed?: number;
  autoIntensity?: number;
  takeoverDuration?: number;
  autoResumeDelay?: number;
  autoRampDuration?: number;
  className?: string;
};

const face_vert = /* glsl */ `
  attribute vec3 position;
  uniform vec2 px;
  uniform vec2 boundarySpace;
  varying vec2 uv;
  precision highp float;
  void main(){
    vec3 pos = position;
    vec2 scale = 1.0 - boundarySpace * 2.0;
    pos.xy = pos.xy * scale;
    uv = vec2(0.5) + (pos.xy) * 0.5;
    gl_Position = vec4(pos, 1.0);
  }
`;

const line_vert = /* glsl */ `
  attribute vec3 position;
  uniform vec2 px;
  precision highp float;
  varying vec2 uv;
  void main(){
    vec3 pos = position;
    uv = 0.5 + pos.xy * 0.5;
    vec2 n = sign(pos.xy);
    pos.xy = abs(pos.xy) - px * 1.0;
    pos.xy *= n;
    gl_Position = vec4(pos, 1.0);
  }
`;

const advection_frag = /* glsl */ `
  precision highp float;
  uniform sampler2D velocity;
  uniform float dt;
  uniform bool isBFECC;
  uniform vec2 fboSize;
  uniform vec2 px;
  varying vec2 uv;

  void main(){
    vec2 ratio = max(fboSize.x, fboSize.y) / fboSize;
    if (isBFECC == false) {
      vec2 vel = texture2D(velocity, uv).xy;
      vec2 uv2 = uv - vel * dt * ratio;
      vec2 newVel = texture2D(velocity, uv2).xy;
      gl_FragColor = vec4(newVel, 0.0, 0.0);
    } else {
      vec2 spot_new = uv;
      vec2 vel_old = texture2D(velocity, uv).xy;
      vec2 spot_old = spot_new - vel_old * dt * ratio;
      vec2 vel_new1 = texture2D(velocity, spot_old).xy;
      vec2 spot_new2 = spot_old + vel_new1 * dt * ratio;
      vec2 error = spot_new2 - spot_new;
      vec2 spot_new3 = spot_new - error / 2.0;
      vec2 vel_2 = texture2D(velocity, spot_new3).xy;
      vec2 spot_old2 = spot_new3 - vel_2 * dt * ratio;
      vec2 newVel2 = texture2D(velocity, spot_old2).xy;
      gl_FragColor = vec4(newVel2, 0.0, 0.0);
    }
  }
`;

const color_frag = /* glsl */ `
  precision highp float;
  uniform sampler2D velocity;
  uniform sampler2D palette;
  uniform vec4 bgColor;
  varying vec2 uv;

  void main(){
    vec2 vel = texture2D(velocity, uv).xy;
    float lenv = clamp(length(vel), 0.0, 1.0);
    vec3 c = texture2D(palette, vec2(lenv, 0.5)).rgb;
    vec3 outRGB = mix(bgColor.rgb, c, lenv);
    gl_FragColor = vec4(outRGB, 1.0);
  }
`;

const externalForce_vert = /* glsl */ `
  precision highp float;
  attribute vec3 position;
  attribute vec2 uv;
  uniform vec2 px;
  uniform vec2 center;
  uniform vec2 scale;
  varying vec2 vUv;
  void main(){
    vec2 pos = position.xy * scale * 2.0 * px + center;
    vUv = uv;
    gl_Position = vec4(pos, 0.0, 1.0);
  }
`;

const externalForce_frag = /* glsl */ `
  precision highp float;
  uniform vec2 force;
  varying vec2 vUv;
  void main(){
    vec2 circle = (vUv - 0.5) * 2.0;
    float d = 1.0 - min(length(circle), 1.0);
    d = pow(d, 2.0);
    gl_FragColor = vec4(force * d, 0.0, 1.0);
  }
`;

const viscous_frag = /* glsl */ `
  precision highp float;
  uniform sampler2D velocity;
  uniform sampler2D velocity_new;
  uniform float v;
  uniform vec2 px;
  uniform float dt;
  varying vec2 uv;
  void main(){
    vec2 old = texture2D(velocity, uv).xy;
    vec2 n = texture2D(velocity_new, uv + vec2(0.0, px.y)).xy;
    vec2 s = texture2D(velocity_new, uv - vec2(0.0, px.y)).xy;
    vec2 e = texture2D(velocity_new, uv + vec2(px.x, 0.0)).xy;
    vec2 w = texture2D(velocity_new, uv - vec2(px.x, 0.0)).xy;
    vec2 newVel = (old + v * dt * (n + s + e + w)) / (1.0 + 4.0 * v * dt);
    gl_FragColor = vec4(newVel, 0.0, 0.0);
  }
`;

const divergence_frag = /* glsl */ `
  precision highp float;
  uniform sampler2D velocity;
  uniform vec2 px;
  uniform float dt;
  varying vec2 uv;
  void main(){
    float n = texture2D(velocity, uv + vec2(0.0, px.y)).y;
    float s = texture2D(velocity, uv - vec2(0.0, px.y)).y;
    float e = texture2D(velocity, uv + vec2(px.x, 0.0)).x;
    float w = texture2D(velocity, uv - vec2(px.x, 0.0)).x;
    float div = (e - w + n - s) / 2.0;
    gl_FragColor = vec4(div / dt, 0.0, 0.0, 1.0);
  }
`;

const poisson_frag = /* glsl */ `
  precision highp float;
  uniform sampler2D pressure;
  uniform sampler2D divergence;
  uniform vec2 px;
  varying vec2 uv;
  void main(){
    float p_n = texture2D(pressure, uv + vec2(0.0, px.y)).r;
    float p_s = texture2D(pressure, uv - vec2(0.0, px.y)).r;
    float p_e = texture2D(pressure, uv + vec2(px.x, 0.0)).r;
    float p_w = texture2D(pressure, uv - vec2(px.x, 0.0)).r;
    float div = texture2D(divergence, uv).r;
    float newP = (p_n + p_s + p_e + p_w - div) / 4.0;
    gl_FragColor = vec4(newP, 0.0, 0.0, 1.0);
  }
`;

const pressure_frag = /* glsl */ `
  precision highp float;
  uniform sampler2D pressure;
  uniform sampler2D velocity;
  uniform vec2 px;
  uniform float dt;
  varying vec2 uv;
  void main(){
    float p_n = texture2D(pressure, uv + vec2(0.0, px.y)).r;
    float p_s = texture2D(pressure, uv - vec2(0.0, px.y)).r;
    float p_e = texture2D(pressure, uv + vec2(px.x, 0.0)).r;
    float p_w = texture2D(pressure, uv - vec2(px.x, 0.0)).r;
    vec2 vel = texture2D(velocity, uv).xy;
    vec2 gradP = vec2(p_e - p_w, p_n - p_s) * 0.5;
    vec2 newVel = vel - gradP * dt;
    gl_FragColor = vec4(newVel, 0.0, 0.0);
  }
`;

class Common {
  width = 0;
  height = 0;
  aspect = 1;
  pixelRatio = 1;
  isMobile = false;
  breakpoint = 768;
  fboWidth: number | null = null;
  fboHeight: number | null = null;
  time = 0;
  delta = 0;
  container: HTMLElement;
  renderer: THREE.WebGLRenderer;
  clock: THREE.Clock;

  constructor(container: HTMLElement) {
    this.container = container;
    this.pixelRatio = Math.min(window.devicePixelRatio, 2);
    this.resize();
    this.renderer = new THREE.WebGLRenderer({
      antialias: false,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.autoClear = false;
    this.renderer.setClearColor(new THREE.Color(0x000000), 0);
    this.renderer.setPixelRatio(this.pixelRatio);
    this.clock = new THREE.Clock();
    this.clock.start();
  }

  resize() {
    const rect = this.container.getBoundingClientRect();
    this.width = Math.max(1, Math.floor(rect.width));
    this.height = Math.max(1, Math.floor(rect.height));
    this.aspect = this.width / this.height;
    if (this.renderer) this.renderer.setSize(this.width, this.height, false);
  }

  update() {
    this.delta = this.clock.getDelta();
    this.time += this.delta;
  }
}

class MouseClass {
  mouseMoved = false;
  coords = new THREE.Vector2();
  coords_old = new THREE.Vector2();
  diff = new THREE.Vector2();
  timer: ReturnType<typeof setTimeout> | undefined;
  container: HTMLElement;
  isHoverInside = false;
  hasUserControl = false;
  isAutoActive = false;
  autoIntensity = 2.2;
  takeoverDuration = 0.25;
  onInteract?: () => void;

  constructor(container: HTMLElement) {
    this.container = container;
    this.init();
  }

  init() {
    const onMove = (x: number, y: number) => {
      this.mouseMoved = true;
      const rect = this.container.getBoundingClientRect();
      const nx = ((x - rect.left) / rect.width) * 2 - 1;
      const ny = -(((y - rect.top) / rect.height) * 2 - 1);
      this.coords.set(nx, ny);
      this.isHoverInside =
        x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
      this.onInteract?.();
      clearTimeout(this.timer);
      this.timer = setTimeout(() => {
        this.mouseMoved = false;
      }, 100);
    };
    const win = this.container.ownerDocument.defaultView || window;
    win.addEventListener('mousemove', (e: MouseEvent) => onMove(e.clientX, e.clientY));
    win.addEventListener('touchmove', (e: TouchEvent) => {
      if (e.touches.length > 0) onMove(e.touches[0].clientX, e.touches[0].clientY);
    });
  }

  update() {
    this.diff.subVectors(this.coords, this.coords_old);
    this.coords_old.copy(this.coords);
    if (this.coords_old.x === 0 && this.coords_old.y === 0) this.diff.set(0, 0);
  }
}

class AutoDriver {
  mouse: MouseClass;
  manager: { start: () => void; stop: () => void };
  speed: number;
  active = false;
  current = new THREE.Vector2();
  target = new THREE.Vector2();
  lastChange = 0;
  changeInterval = 2.2;
  resumeTimer = 0;
  resumeDelay: number;
  rampDuration: number;
  rampT = 0;

  constructor(
    mouse: MouseClass,
    manager: { start: () => void; stop: () => void },
    opts: { speed: number; resumeDelay: number; rampDuration: number }
  ) {
    this.mouse = mouse;
    this.manager = manager;
    this.speed = opts.speed;
    this.resumeDelay = opts.resumeDelay;
    this.rampDuration = opts.rampDuration;
    this.pickTarget();
  }

  pickTarget() {
    this.target.set((Math.random() * 2 - 1) * 0.8, (Math.random() * 2 - 1) * 0.8);
  }

  forceStop() {
    this.active = false;
    this.rampT = 0;
  }

  update(dt: number) {
    if (this.mouse.mouseMoved) {
      this.resumeTimer = this.resumeDelay;
      this.active = false;
      this.rampT = 0;
      return;
    }
    if (this.resumeTimer > 0) {
      this.resumeTimer -= dt;
      return;
    }
    this.active = true;
    this.rampT = Math.min(1, this.rampT + dt / Math.max(0.001, this.rampDuration));

    this.lastChange += dt;
    if (this.lastChange > this.changeInterval) {
      this.pickTarget();
      this.lastChange = 0;
    }
    this.current.lerp(this.target, Math.min(1, dt * this.speed));
    const eased = this.current.clone().multiplyScalar(this.rampT);
    this.mouse.coords_old.copy(this.mouse.coords);
    this.mouse.coords.copy(eased);
  }
}

type FBOs = {
  read: THREE.WebGLRenderTarget;
  write: THREE.WebGLRenderTarget;
  swap: () => void;
};

function createFBO(width: number, height: number): FBOs {
  const opts: THREE.RenderTargetOptions = {
    type: THREE.HalfFloatType,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    depthBuffer: false,
    stencilBuffer: false,
  };
  const read = new THREE.WebGLRenderTarget(width, height, opts);
  const write = new THREE.WebGLRenderTarget(width, height, opts);
  const fbo: FBOs = {
    read,
    write,
    swap() {
      const tmp = fbo.read;
      fbo.read = fbo.write;
      fbo.write = tmp;
    },
  };
  return fbo;
}

class ShaderPass {
  scene = new THREE.Scene();
  camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  material: THREE.RawShaderMaterial;
  mesh: THREE.Mesh;

  constructor(uniforms: Record<string, THREE.IUniform>, vert: string, frag: string) {
    this.material = new THREE.RawShaderMaterial({
      uniforms,
      vertexShader: vert,
      fragmentShader: frag,
      depthTest: false,
      depthWrite: false,
    });
    const geo = new THREE.PlaneGeometry(2, 2);
    this.mesh = new THREE.Mesh(geo, this.material);
    this.scene.add(this.mesh);
  }

  render(renderer: THREE.WebGLRenderer, target: THREE.WebGLRenderTarget | null) {
    renderer.setRenderTarget(target);
    renderer.render(this.scene, this.camera);
    renderer.setRenderTarget(null);
  }
}

function makePaletteTexture(colors: string[]): THREE.DataTexture {
  const size = 256;
  const data = new Uint8Array(size * 4);
  const stops = colors.map((c) => new THREE.Color(c));
  for (let i = 0; i < size; i++) {
    const t = i / (size - 1);
    const segT = t * (stops.length - 1);
    const idx = Math.min(stops.length - 2, Math.floor(segT));
    const localT = segT - idx;
    const c = stops[idx].clone().lerp(stops[idx + 1], localT);
    data[i * 4 + 0] = Math.round(c.r * 255);
    data[i * 4 + 1] = Math.round(c.g * 255);
    data[i * 4 + 2] = Math.round(c.b * 255);
    data[i * 4 + 3] = 255;
  }
  const tex = new THREE.DataTexture(data, size, 1, THREE.RGBAFormat);
  tex.needsUpdate = true;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  return tex;
}

class Simulation {
  common: Common;
  mouse: MouseClass;
  opts: Required<
    Pick<
      LiquidEtherProps,
      | 'mouseForce'
      | 'cursorSize'
      | 'isViscous'
      | 'viscous'
      | 'iterationsViscous'
      | 'iterationsPoisson'
      | 'resolution'
      | 'dt'
      | 'BFECC'
    >
  >;
  fboVel: FBOs;
  fboVelNew: FBOs;
  fboDiv: FBOs;
  fboPressure: FBOs;
  advectionPass: ShaderPass;
  externalForcePass: ShaderPass;
  viscousPass: ShaderPass;
  divergencePass: ShaderPass;
  poissonPass: ShaderPass;
  pressurePass: ShaderPass;
  fboW: number;
  fboH: number;

  constructor(common: Common, mouse: MouseClass, opts: Simulation['opts']) {
    this.common = common;
    this.mouse = mouse;
    this.opts = opts;

    this.fboW = Math.max(2, Math.round(common.width * opts.resolution));
    this.fboH = Math.max(2, Math.round(common.height * opts.resolution));

    this.fboVel = createFBO(this.fboW, this.fboH);
    this.fboVelNew = createFBO(this.fboW, this.fboH);
    this.fboDiv = createFBO(this.fboW, this.fboH);
    this.fboPressure = createFBO(this.fboW, this.fboH);

    const px = new THREE.Vector2(1 / this.fboW, 1 / this.fboH);

    this.advectionPass = new ShaderPass(
      {
        velocity: { value: null },
        dt: { value: opts.dt },
        isBFECC: { value: opts.BFECC },
        fboSize: { value: new THREE.Vector2(this.fboW, this.fboH) },
        px: { value: px },
      },
      line_vert,
      advection_frag
    );

    this.externalForcePass = new ShaderPass(
      {
        force: { value: new THREE.Vector2(0, 0) },
        center: { value: new THREE.Vector2(0, 0) },
        scale: { value: new THREE.Vector2(opts.cursorSize, opts.cursorSize) },
        px: { value: px },
      },
      externalForce_vert,
      externalForce_frag
    );

    this.viscousPass = new ShaderPass(
      {
        velocity: { value: null },
        velocity_new: { value: null },
        v: { value: opts.viscous },
        px: { value: px },
        dt: { value: opts.dt },
      },
      face_vert,
      viscous_frag
    );

    this.divergencePass = new ShaderPass(
      { velocity: { value: null }, px: { value: px }, dt: { value: opts.dt } },
      face_vert,
      divergence_frag
    );

    this.poissonPass = new ShaderPass(
      { pressure: { value: null }, divergence: { value: null }, px: { value: px } },
      face_vert,
      poisson_frag
    );

    this.pressurePass = new ShaderPass(
      { pressure: { value: null }, velocity: { value: null }, px: { value: px }, dt: { value: opts.dt } },
      face_vert,
      pressure_frag
    );
  }

  resize() {
    this.fboW = Math.max(2, Math.round(this.common.width * this.opts.resolution));
    this.fboH = Math.max(2, Math.round(this.common.height * this.opts.resolution));
    [this.fboVel, this.fboVelNew, this.fboDiv, this.fboPressure].forEach((fbo) => {
      fbo.read.setSize(this.fboW, this.fboH);
      fbo.write.setSize(this.fboW, this.fboH);
    });
    const px = new THREE.Vector2(1 / this.fboW, 1 / this.fboH);
    this.advectionPass.material.uniforms.fboSize.value.set(this.fboW, this.fboH);
    [this.advectionPass, this.viscousPass, this.divergencePass, this.poissonPass, this.pressurePass].forEach(
      (p) => (p.material.uniforms.px.value = px)
    );
    // cursorSize is a fixed pixel radius; the vertex shader converts it to
    // clip space via `px` (1/fboSize), which is already updated above, so
    // `scale` itself does not depend on fbo dimensions and needs no resize.
  }

  update() {
    const renderer = this.common.renderer;

    // Advection
    this.advectionPass.material.uniforms.velocity.value = this.fboVel.read.texture;
    this.advectionPass.render(renderer, this.fboVelNew.write);
    this.fboVelNew.swap();

    // External force (mouse)
    if (this.mouse.diff.lengthSq() > 0.0000001 || this.mouse.mouseMoved) {
      const force = this.mouse.diff.clone().multiplyScalar(this.opts.mouseForce);
      this.externalForcePass.material.uniforms.force.value = force;
      this.externalForcePass.material.uniforms.center.value = this.mouse.coords;
      renderer.autoClear = false;
      renderer.setRenderTarget(this.fboVelNew.read);
      renderer.render(this.externalForcePass.scene, this.externalForcePass.camera);
      renderer.setRenderTarget(null);
    }

    let velSrc = this.fboVelNew.read;

    // Viscosity diffusion (iterative)
    if (this.opts.isViscous) {
      for (let i = 0; i < this.opts.iterationsViscous; i++) {
        this.viscousPass.material.uniforms.velocity.value = velSrc.texture;
        this.viscousPass.material.uniforms.velocity_new.value = this.fboVel.read.texture;
        this.viscousPass.render(renderer, this.fboVel.write);
        this.fboVel.swap();
      }
      velSrc = this.fboVel.read;
    } else {
      this.fboVel.read = velSrc;
    }

    // Divergence
    this.divergencePass.material.uniforms.velocity.value = velSrc.texture;
    this.divergencePass.render(renderer, this.fboDiv.write);
    this.fboDiv.swap();

    // Poisson pressure solve
    for (let i = 0; i < this.opts.iterationsPoisson; i++) {
      this.poissonPass.material.uniforms.pressure.value = this.fboPressure.read.texture;
      this.poissonPass.material.uniforms.divergence.value = this.fboDiv.read.texture;
      this.poissonPass.render(renderer, this.fboPressure.write);
      this.fboPressure.swap();
    }

    // Pressure gradient subtraction
    this.pressurePass.material.uniforms.pressure.value = this.fboPressure.read.texture;
    this.pressurePass.material.uniforms.velocity.value = velSrc.texture;
    this.pressurePass.render(renderer, this.fboVel.write);
    this.fboVel.swap();
  }
}

class Output {
  common: Common;
  scene = new THREE.Scene();
  camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  material: THREE.RawShaderMaterial;
  mesh: THREE.Mesh;

  constructor(common: Common, simulation: Simulation, palette: THREE.DataTexture) {
    this.common = common;
    this.material = new THREE.RawShaderMaterial({
      uniforms: {
        velocity: { value: simulation.fboVel.read.texture },
        palette: { value: palette },
        bgColor: { value: new THREE.Vector4(0, 0, 0, 0) },
      },
      vertexShader: face_vert,
      fragmentShader: color_frag,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
    (this.material.uniforms as Record<string, THREE.IUniform>).boundarySpace = {
      value: new THREE.Vector2(0, 0),
    };
    const geo = new THREE.PlaneGeometry(2, 2);
    this.mesh = new THREE.Mesh(geo, this.material);
    this.scene.add(this.mesh);
  }

  render(simulation: Simulation) {
    this.material.uniforms.velocity.value = simulation.fboVel.read.texture;
    this.common.renderer.setRenderTarget(null);
    this.common.renderer.render(this.scene, this.camera);
  }
}

export default function LiquidEther({
  colors = ['#ffb020', '#ff6b35', '#ffd580'],
  mouseForce = 14,
  cursorSize = 90,
  isViscous = true,
  viscous = 22,
  iterationsViscous = 20,
  iterationsPoisson = 20,
  resolution = 0.4,
  dt = 0.014,
  BFECC = true,
  autoDemo = true,
  autoSpeed = 0.35,
  autoIntensity = 1.6,
  takeoverDuration = 0.25,
  autoResumeDelay = 3000,
  autoRampDuration = 1,
  className = '',
}: LiquidEtherProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let raf = 0;
    let destroyed = false;
    let running = false;

    const common = new Common(container);
    container.appendChild(common.renderer.domElement);

    const mouse = new MouseClass(container);
    const palette = makePaletteTexture(colors);

    const simulation = new Simulation(common, mouse, {
      mouseForce,
      cursorSize,
      isViscous,
      viscous,
      iterationsViscous,
      iterationsPoisson,
      resolution,
      dt,
      BFECC,
    });
    const output = new Output(common, simulation, palette);

    const manager = {
      start() {
        running = true;
      },
      stop() {
        running = false;
      },
    };
    const autoDriver = new AutoDriver(mouse, manager, {
      speed: autoSpeed,
      resumeDelay: autoResumeDelay / 1000,
      rampDuration: autoRampDuration,
    });
    autoDriver.rampT = 0;
    autoDriver.mouse = mouse;
    autoDriver.speed = autoSpeed * 2;
    mouse.autoIntensity = autoIntensity;
    mouse.takeoverDuration = takeoverDuration;

    function resize() {
      if (!container) return;
      common.resize();
      simulation.resize();
    }
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          running = entry.isIntersecting;
        });
      },
      { threshold: 0.01 }
    );
    io.observe(container);
    running = true;

    function frame() {
      raf = requestAnimationFrame(frame);
      if (destroyed || !running) return;
      common.update();

      if (autoDemo) {
        autoDriver.update(common.delta || 0.016);
      }
      mouse.update();

      simulation.update();
      output.render(simulation);
    }
    raf = requestAnimationFrame(frame);

    return () => {
      destroyed = true;
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      io.disconnect();
      if (common.renderer.domElement.parentElement === container) {
        container.removeChild(common.renderer.domElement);
      }
      common.renderer.dispose();
      palette.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    colors.join(','),
    mouseForce,
    cursorSize,
    isViscous,
    viscous,
    iterationsViscous,
    iterationsPoisson,
    resolution,
    dt,
    BFECC,
    autoDemo,
    autoSpeed,
    autoIntensity,
    takeoverDuration,
    autoResumeDelay,
    autoRampDuration,
  ]);

  return <div ref={containerRef} className={`liquid-ether-container ${className}`} />;
}
