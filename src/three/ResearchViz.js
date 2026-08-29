import * as THREE from 'three';
import { PALETTE } from './palette.js';

const tmpMatrix = new THREE.Matrix4();
const tmpColor = new THREE.Color();
const cyan = new THREE.Color(PALETTE.cyan);
const pink = new THREE.Color(PALETTE.pink);
const purple = new THREE.Color(PALETTE.purple);

const PATTERNS = ['attention', 'feature', 'circuit'];
export const PATTERN_LABELS = {
  attention: 'Attention Pattern',
  feature: 'Feature Activation',
  circuit: 'Circuit Trace',
};

/**
 * Grid of InstancedMesh cubes representing neurons, driven by a few
 * hand-authored procedural "activation" patterns. Not real model data —
 * a plausible-looking stand-in for the research framing.
 */
export class ResearchViz {
  constructor(scene, { cols = 12, rows = 8, tier } = {}) {
    this.scene = scene;
    this.cols = cols;
    this.rows = rows;
    this.tier = tier || { reducedMotion: false };
    this.pattern = 'attention';
    this.count = cols * rows;

    const geo = new THREE.BoxGeometry(0.32, 0.32, 0.32);
    const mat = new THREE.MeshStandardMaterial({
      color: 0x111111,
      emissive: cyan,
      emissiveIntensity: 0.6,
      roughness: 0.4,
    });
    this.instanced = new THREE.InstancedMesh(geo, mat, this.count);
    this.instanced.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(this.count * 3), 3);
    this.group = new THREE.Group();
    this.group.add(this.instanced);
    this.scene.add(this.group);

    this.cells = [];
    const spacing = 0.55;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        this.cells.push({
          x: (x - cols / 2) * spacing,
          y: (y - rows / 2) * spacing,
          z: 0,
          gx: x,
          gy: y,
        });
      }
    }
  }

  setPattern(name) {
    if (PATTERNS.includes(name)) this.pattern = name;
  }

  activationFor(cell, elapsed) {
    const { gx, gy } = cell;
    switch (this.pattern) {
      case 'attention': {
        // a moving "attention focus" wave sweeping across the grid
        const cx = (Math.sin(elapsed * 0.4) * 0.5 + 0.5) * this.cols;
        const cy = (Math.cos(elapsed * 0.3) * 0.5 + 0.5) * this.rows;
        const d = Math.hypot(gx - cx, gy - cy);
        return Math.max(0, 1 - d / 4);
      }
      case 'feature': {
        // sparse random-walk-ish flicker per feature detector
        const n = Math.sin(gx * 12.9898 + gy * 78.233 + Math.floor(elapsed * 2) * 37.1) * 43758.5453;
        return (n - Math.floor(n)) > 0.82 ? 1 : 0.08;
      }
      case 'circuit':
      default: {
        // a trace path lighting up sequentially like a circuit signal
        const idx = gy * this.cols + gx;
        const phase = (elapsed * 6) % this.count;
        const dist = Math.abs(idx - phase);
        return Math.max(0, 1 - dist / 3);
      }
    }
  }

  update(delta, elapsed) {
    for (let i = 0; i < this.cells.length; i++) {
      const cell = this.cells[i];
      const activation = this.tier.reducedMotion ? 0.3 : this.activationFor(cell, elapsed);
      const scale = 0.6 + activation * 0.8;

      tmpMatrix.compose(
        new THREE.Vector3(cell.x, cell.y, cell.z),
        new THREE.Quaternion(),
        new THREE.Vector3(scale, scale, scale),
      );
      this.instanced.setMatrixAt(i, tmpMatrix);

      tmpColor.copy(cyan).lerp(pink, activation);
      if (activation > 0.7) tmpColor.lerp(purple, (activation - 0.7) / 0.3);
      this.instanced.setColorAt(i, tmpColor);
    }
    this.instanced.instanceMatrix.needsUpdate = true;
    if (this.instanced.instanceColor) this.instanced.instanceColor.needsUpdate = true;
  }

  dispose() {
    this.scene.remove(this.group);
    this.instanced.geometry.dispose();
    this.instanced.material.dispose();
  }
}
