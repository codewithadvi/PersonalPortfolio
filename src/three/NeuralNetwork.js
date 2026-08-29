import * as THREE from 'three';
import { PALETTE } from './palette.js';

const tmpMatrix = new THREE.Matrix4();
const tmpColor = new THREE.Color();
const cyan = new THREE.Color(PALETTE.cyan);
const pink = new THREE.Color(PALETTE.pink);

/**
 * Hero background: 500-800 glowing nodes (InstancedMesh spheres) + LineSegments
 * connections between nearby nodes, slow rotation, sine-wave float, and cursor repulsion.
 */
export class NeuralNetwork {
  constructor(scene, camera, { count = 650, radius = 9, tier } = {}) {
    this.scene = scene;
    this.camera = camera;
    this.tier = tier || { lowEnd: false, reducedMotion: false };
    this.count = this.tier.lowEnd ? Math.floor(count * 0.5) : count;
    this.radius = radius;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.rest = [];
    this.positions = [];
    this.activation = [];

    for (let i = 0; i < this.count; i++) {
      const v = new THREE.Vector3(
        (Math.random() - 0.5) * radius * 2,
        (Math.random() - 0.5) * radius * 1.2,
        (Math.random() - 0.5) * radius * 2,
      );
      this.rest.push(v.clone());
      this.positions.push(v.clone());
      this.activation.push(Math.random());
    }

    const geo = new THREE.IcosahedronGeometry(0.045, 0);
    const mat = new THREE.MeshStandardMaterial({
      emissive: 0xffffff,
      emissiveIntensity: 1.4,
      color: 0x111111,
      roughness: 0.4,
    });
    this.instanced = new THREE.InstancedMesh(geo, mat, this.count);
    this.instanced.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(this.count * 3), 3);
    this.group.add(this.instanced);

    // connections: distance-threshold graph
    this.connectionThreshold = radius * 0.28;
    this.linePositions = new Float32Array(this.count * 6 * 3); // rough upper bound guard below
    this.buildConnections();

    // invisible plane at network depth for cursor -> 3D position raycasting
    this.plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    this.planeRaycaster = new THREE.Raycaster();
    this.cursor3D = new THREE.Vector3();
    this.hasCursor = false;

    window.addEventListener('pointermove', this.onPointerMove);
  }

  buildConnections() {
    const pairs = [];
    const maxNodesForConnections = Math.min(this.count, 400); // perf guard
    for (let i = 0; i < maxNodesForConnections; i++) {
      for (let j = i + 1; j < maxNodesForConnections; j++) {
        if (this.rest[i].distanceTo(this.rest[j]) < this.connectionThreshold) {
          pairs.push([i, j]);
          if (pairs.length > 1200) break;
        }
      }
      if (pairs.length > 1200) break;
    }
    this.pairs = pairs;
    const positions = new Float32Array(pairs.length * 2 * 3);
    const colors = new Float32Array(pairs.length * 2 * 3);
    this.linesGeo = new THREE.BufferGeometry();
    this.linesGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.linesGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const lineMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.25,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.lines = new THREE.LineSegments(this.linesGeo, lineMat);
    this.group.add(this.lines);
  }

  onPointerMove = (e) => {
    const x = (e.clientX / window.innerWidth) * 2 - 1;
    const y = -(e.clientY / window.innerHeight) * 2 + 1;
    this.planeRaycaster.setFromCamera(new THREE.Vector2(x, y), this.camera);
    this.plane.constant = 0;
    const hit = this.planeRaycaster.ray.intersectPlane(this.plane, this.cursor3D);
    this.hasCursor = !!hit;
  };

  update(delta, elapsed) {
    if (!this.tier.reducedMotion) {
      this.group.rotation.y += delta * 0.03;
    }

    const doRepulsion = this.hasCursor && !this.tier.lowEnd;
    const localCursor = this.cursor3D.clone();
    if (doRepulsion) {
      // convert world cursor into group-local space
      this.group.worldToLocal(localCursor);
    }

    for (let i = 0; i < this.count; i++) {
      const rest = this.rest[i];
      const pos = this.positions[i];
      let target = rest;

      if (!this.tier.reducedMotion) {
        const floatOffset = Math.sin(elapsed * 0.6 + i) * 0.08;
        target = rest.clone();
        target.y += floatOffset;
      }

      if (doRepulsion) {
        const d = pos.distanceTo(localCursor);
        const falloff = 2.2;
        if (d < falloff) {
          const push = pos.clone().sub(localCursor).normalize().multiplyScalar((falloff - d) * 0.6);
          target = target.clone().add(push);
        }
      }

      pos.lerp(target, this.tier.reducedMotion ? 1 : 0.08);

      tmpMatrix.makeTranslation(pos.x, pos.y, pos.z);
      this.instanced.setMatrixAt(i, tmpMatrix);
      tmpColor.copy(cyan).lerp(pink, this.activation[i]);
      this.instanced.setColorAt(i, tmpColor);
    }
    this.instanced.instanceMatrix.needsUpdate = true;
    if (this.instanced.instanceColor) this.instanced.instanceColor.needsUpdate = true;

    // update line positions to follow nodes
    const posAttr = this.linesGeo.attributes.position;
    const colorAttr = this.linesGeo.attributes.color;
    for (let k = 0; k < this.pairs.length; k++) {
      const [a, b] = this.pairs[k];
      const pa = this.positions[a];
      const pb = this.positions[b];
      posAttr.array[k * 6] = pa.x;
      posAttr.array[k * 6 + 1] = pa.y;
      posAttr.array[k * 6 + 2] = pa.z;
      posAttr.array[k * 6 + 3] = pb.x;
      posAttr.array[k * 6 + 4] = pb.y;
      posAttr.array[k * 6 + 5] = pb.z;
      tmpColor.copy(cyan).lerp(pink, (this.activation[a] + this.activation[b]) / 2);
      colorAttr.array[k * 6] = tmpColor.r;
      colorAttr.array[k * 6 + 1] = tmpColor.g;
      colorAttr.array[k * 6 + 2] = tmpColor.b;
      colorAttr.array[k * 6 + 3] = tmpColor.r;
      colorAttr.array[k * 6 + 4] = tmpColor.g;
      colorAttr.array[k * 6 + 5] = tmpColor.b;
    }
    posAttr.needsUpdate = true;
    colorAttr.needsUpdate = true;
  }

  dispose() {
    window.removeEventListener('pointermove', this.onPointerMove);
    this.scene.remove(this.group);
    this.instanced.geometry.dispose();
    this.instanced.material.dispose();
    this.linesGeo.dispose();
    this.lines.material.dispose();
  }
}
