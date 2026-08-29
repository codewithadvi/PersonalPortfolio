import * as THREE from 'three';
import gsap from 'gsap';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { PALETTE } from './palette.js';

/**
 * Central "oracle" figure. Tries to load public/oracle.glb; falls back to a
 * procedural build from primitives (icosahedron core + nested wireframe shells
 * + orbiting satellites + glowing "eye" points).
 */
export class OracleFigure {
  constructor(scene, interactionManager, { onEyeClickCycle } = {}) {
    this.scene = scene;
    this.interactionManager = interactionManager;
    this.group = new THREE.Group();
    this.scene.add(this.group);
    this.eyeClicks = 0;
    this.onEyeClickCycle = onEyeClickCycle;
    this.rainbowActive = false;

    this.tryLoadGLTF();
  }

  tryLoadGLTF() {
    const loader = new GLTFLoader();
    loader.load(
      '/oracle.glb',
      (gltf) => {
        this.group.add(gltf.scene);
        this.gltfLoaded = true;
        this.setupEyeHitbox(new THREE.Vector3(0, 0.6, 0.9));
      },
      undefined,
      () => {
        this.buildProcedural();
      },
    );
  }

  buildProcedural() {
    // central core
    const coreGeo = new THREE.IcosahedronGeometry(1, 1);
    this.coreMat = new THREE.MeshStandardMaterial({
      color: PALETTE.purple,
      emissive: PALETTE.purple,
      emissiveIntensity: 1.1,
      roughness: 0.25,
      metalness: 0.4,
    });
    this.core = new THREE.Mesh(coreGeo, this.coreMat);
    this.group.add(this.core);

    // nested wireframe shells
    this.shells = [];
    [1.4, 1.8, 2.3].forEach((r, i) => {
      const geo = new THREE.IcosahedronGeometry(r, 1);
      const mat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? PALETTE.cyan : PALETTE.pink,
        wireframe: true,
        transparent: true,
        opacity: 0.35 - i * 0.06,
      });
      const shell = new THREE.Mesh(geo, mat);
      this.group.add(shell);
      this.shells.push(shell);
    });

    // orbiting satellites
    this.satellites = [];
    const satColors = [PALETTE.cyan, PALETTE.pink, PALETTE.amber];
    for (let i = 0; i < 5; i++) {
      const geo = new THREE.OctahedronGeometry(0.15, 0);
      const color = satColors[i % satColors.length];
      const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.5 });
      const sat = new THREE.Mesh(geo, mat);
      const radius = 2.8 + Math.random() * 0.6;
      const speed = 0.3 + Math.random() * 0.4;
      const offset = Math.random() * Math.PI * 2;
      const tilt = Math.random() * Math.PI;
      this.satellites.push({ mesh: sat, radius, speed, offset, tilt });
      this.group.add(sat);
    }

    // eye points (emissive)
    const eyeGeo = new THREE.SphereGeometry(0.09, 12, 12);
    this.eyeMats = [];
    this.eyes = [];
    [-0.28, 0.28].forEach((x) => {
      const mat = new THREE.MeshStandardMaterial({
        color: PALETTE.cyan,
        emissive: PALETTE.cyan,
        emissiveIntensity: 2,
      });
      const eye = new THREE.Mesh(eyeGeo, mat);
      eye.position.set(x, 0.15, 0.85);
      this.group.add(eye);
      this.eyes.push(eye);
      this.eyeMats.push(mat);
    });

    this.setupEyeHitbox(new THREE.Vector3(0, 0.15, 0.85));
  }

  setupEyeHitbox(localPos) {
    const hitboxGeo = new THREE.SphereGeometry(0.6, 8, 8);
    const hitboxMat = new THREE.MeshBasicMaterial({ visible: false });
    this.eyeHitbox = new THREE.Mesh(hitboxGeo, hitboxMat);
    this.eyeHitbox.position.copy(localPos);
    this.group.add(this.eyeHitbox);

    this.interactionManager.register({
      mesh: this.eyeHitbox,
      onClick: () => this.handleEyeClick(),
      onHoverIn: () => {
        if (this.eyeMats) this.eyeMats.forEach((m) => gsap.to(m, { emissiveIntensity: 3.5, duration: 0.3 }));
      },
      onHoverOut: () => {
        if (this.eyeMats) this.eyeMats.forEach((m) => gsap.to(m, { emissiveIntensity: 2, duration: 0.3 }));
      },
    });
  }

  handleEyeClick() {
    this.eyeClicks += 1;
    this.spikeEmissive();
    if (this.eyeClicks >= 5) {
      this.eyeClicks = 0;
      this.triggerRainbowMode();
    }
  }

  spikeEmissive() {
    if (!this.eyeMats) return;
    this.eyeMats.forEach((m) => {
      gsap.fromTo(m, { emissiveIntensity: 4 }, { emissiveIntensity: 2, duration: 0.5 });
    });
    if (this.coreMat) {
      gsap.fromTo(this.coreMat, { emissiveIntensity: 3 }, { emissiveIntensity: 1.1, duration: 0.6 });
    }
  }

  triggerRainbowMode() {
    if (this.rainbowActive || !this.shells) return;
    this.rainbowActive = true;
    const materials = [this.coreMat, ...this.shells.map((s) => s.material), ...this.eyeMats];
    const proxy = { hue: 0 };
    const tween = gsap.to(proxy, {
      hue: 1,
      duration: 3,
      ease: 'none',
      onUpdate: () => {
        materials.forEach((m, i) => {
          if (!m) return;
          const h = (proxy.hue * 4 + i * 0.15) % 1;
          const color = new THREE.Color().setHSL(h, 1, 0.55);
          if (m.emissive) m.emissive.copy(color);
          if ('color' in m) m.color.copy(color);
        });
      },
      onComplete: () => {
        this.rainbowActive = false;
        materials.forEach((m) => {
          if (!m) return;
        });
        // restore original palette colors
        if (this.coreMat) {
          this.coreMat.color.set(PALETTE.purple);
          this.coreMat.emissive.set(PALETTE.purple);
        }
        this.shells.forEach((s, i) => s.material.color.set(i % 2 === 0 ? PALETTE.cyan : PALETTE.pink));
        this.eyeMats.forEach((m) => {
          m.color.set(PALETTE.cyan);
          m.emissive.set(PALETTE.cyan);
        });
      },
    });
    return tween;
  }

  update(delta, elapsed) {
    this.group.rotation.y += delta * 0.08;
    this.group.position.y = Math.sin(elapsed * 0.5) * 0.2;
    if (this.shells) {
      this.shells.forEach((shell, i) => {
        shell.rotation.x += delta * (0.05 + i * 0.02);
        shell.rotation.y -= delta * (0.04 + i * 0.015);
      });
    }
    if (this.satellites) {
      this.satellites.forEach((sat) => {
        const t = elapsed * sat.speed + sat.offset;
        sat.mesh.position.set(
          Math.cos(t) * sat.radius,
          Math.sin(t * 0.6) * sat.radius * 0.4,
          Math.sin(t) * sat.radius * Math.cos(sat.tilt),
        );
      });
    }
  }

  dispose() {
    this.scene.remove(this.group);
  }
}
