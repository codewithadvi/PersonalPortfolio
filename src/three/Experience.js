import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CSS2DRenderer } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import { detectPerformanceTier } from './palette.js';

/**
 * Core vanilla Three.js scene wrapper.
 * Handles renderer, camera, composer/bloom, controls, resize, and the render loop.
 */
export class Experience {
  constructor(canvas, { labelContainer } = {}) {
    this.canvas = canvas;
    // Size against the canvas's own container (falls back to window), so the
    // scene can be mounted full-viewport OR inside a bounded section.
    this.sizeEl = canvas.parentElement || null;
    this.tier = detectPerformanceTier();
    this.clock = new THREE.Clock();
    this.updateCallbacks = new Set();
    this.resizeCallbacks = new Set();
    this.disposed = false;

    const [w0, h0] = this.getSize();

    this.scene = new THREE.Scene();
    this.scene.background = null;

    this.camera = new THREE.PerspectiveCamera(55, w0 / h0, 0.1, 200);
    this.camera.position.set(0, 2.2, 16.5);

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this.tier.lowEnd ? 1.5 : 2));
    this.renderer.setSize(w0, h0);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    // Lights
    this.ambient = new THREE.AmbientLight(0xffffff, 0.5);
    this.scene.add(this.ambient);
    this.dirLight = new THREE.DirectionalLight(0xffffff, 1.1);
    this.dirLight.position.set(5, 8, 5);
    this.dirLight.castShadow = true;
    this.dirLight.shadow.mapSize.set(1024, 1024);
    this.dirLight.shadow.radius = 4;
    this.scene.add(this.dirLight);

    // Controls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 4;
    this.controls.maxDistance = 40;
    this.controls.enabled = true;

    // CSS2D label renderer (for floating labels/panels)
    this.labelRenderer = new CSS2DRenderer();
    this.labelRenderer.setSize(w0, h0);
    this.labelRenderer.domElement.style.position = 'absolute';
    this.labelRenderer.domElement.style.top = '0';
    this.labelRenderer.domElement.style.left = '0';
    this.labelRenderer.domElement.style.pointerEvents = 'none';
    (labelContainer || document.body).appendChild(this.labelRenderer.domElement);

    // Post-processing
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(w0, h0), 1.5, 0.4, 0.85);
    this.bloomPass.enabled = this.tier.bloom;
    this.composer.addPass(this.bloomPass);

    window.addEventListener('resize', this.onResize);
    if (this.sizeEl && 'ResizeObserver' in window) {
      this.resizeObserver = new ResizeObserver(this.onResize);
      this.resizeObserver.observe(this.sizeEl);
    }
    this.animate = this.animate.bind(this);
    this.rafId = requestAnimationFrame(this.animate);
  }

  getSize() {
    if (this.sizeEl) {
      const w = this.sizeEl.clientWidth || window.innerWidth;
      const h = this.sizeEl.clientHeight || window.innerHeight;
      return [w, h];
    }
    return [window.innerWidth, window.innerHeight];
  }

  onResize = () => {
    const [w, h] = this.getSize();
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.composer.setSize(w, h);
    this.labelRenderer.setSize(w, h);
    for (const cb of this.resizeCallbacks) cb(w / h);
  };

  onUpdate(fn) {
    this.updateCallbacks.add(fn);
    return () => this.updateCallbacks.delete(fn);
  }

  // Subscribed callbacks fire immediately with the current aspect, then again
  // on every resize/ResizeObserver tick, so consumers can keep framing correct
  // (e.g. widening camera distance) at any container aspect ratio.
  onResizeAspect(fn) {
    this.resizeCallbacks.add(fn);
    fn(this.camera.aspect);
    return () => this.resizeCallbacks.delete(fn);
  }

  animate() {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.animate);
    const delta = this.clock.getDelta();
    const elapsed = this.clock.getElapsedTime();
    this.controls.update();
    for (const cb of this.updateCallbacks) cb(delta, elapsed);
    this.composer.render();
    this.labelRenderer.render(this.scene, this.camera);
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.onResize);
    if (this.resizeObserver) this.resizeObserver.disconnect();
    this.controls.dispose();
    this.renderer.dispose();
    if (this.labelRenderer.domElement.parentNode) {
      this.labelRenderer.domElement.parentNode.removeChild(this.labelRenderer.domElement);
    }
    this.scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => m.dispose && m.dispose());
      }
    });
  }
}
