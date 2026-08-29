import * as THREE from 'three';
import gsap from 'gsap';
import { PALETTE } from './palette.js';

/**
 * Raycast-driven interaction registry: hover scale/emissive pulses, click callbacks,
 * and a small particle-burst effect on click.
 */
export class InteractionManager {
  constructor(camera, scene, domElement, { onHoverChange } = {}) {
    this.camera = camera;
    this.scene = scene;
    this.domElement = domElement;
    this.onHoverChange = onHoverChange;
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2(-10, -10);
    this.registry = [];
    this.hovered = null;

    this.onPointerMove = this.onPointerMove.bind(this);
    this.onClick = this.onClick.bind(this);
    domElement.addEventListener('pointermove', this.onPointerMove);
    domElement.addEventListener('click', this.onClick);
  }

  register(entry) {
    this.registry.push(entry);
    return () => {
      this.registry = this.registry.filter((e) => e !== entry);
    };
  }

  onPointerMove(e) {
    const rect = this.domElement.getBoundingClientRect();
    this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  onClick() {
    const hit = this.intersect();
    if (hit) {
      this.burst(hit.point);
      hit.entry.onClick && hit.entry.onClick(hit);
    }
  }

  intersect() {
    this.raycaster.setFromCamera(this.mouse, this.camera);
    const meshes = this.registry.map((e) => e.mesh);
    const intersections = this.raycaster.intersectObjects(meshes, false);
    if (intersections.length === 0) return null;
    const hitMesh = intersections[0].object;
    const entry = this.registry.find((e) => e.mesh === hitMesh);
    if (!entry) return null;
    return { entry, point: intersections[0].point };
  }

  update() {
    const hit = this.intersect();
    const nextHovered = hit ? hit.entry : null;

    if (nextHovered !== this.hovered) {
      if (this.hovered) {
        this.hovered.onHoverOut && this.hovered.onHoverOut();
        this.pulse(this.hovered.mesh, 1);
      }
      if (nextHovered) {
        nextHovered.onHoverIn && nextHovered.onHoverIn();
        this.pulse(nextHovered.mesh, 1.15);
      }
      this.hovered = nextHovered;
      this.onHoverChange && this.onHoverChange(!!nextHovered);
    }
  }

  pulse(mesh, scale) {
    if (!mesh) return;
    gsap.killTweensOf(mesh.scale);
    gsap.to(mesh.scale, { x: scale, y: scale, z: scale, duration: 0.3, ease: 'back.out(2)' });
    const mat = mesh.material;
    if (mat && 'emissiveIntensity' in mat) {
      gsap.killTweensOf(mat);
      gsap.to(mat, { emissiveIntensity: scale > 1 ? 2.2 : 0.8, duration: 0.3 });
    }
  }

  burst(point) {
    const count = 24;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const velocities = [];
    for (let i = 0; i < count; i++) {
      positions[i * 3] = point.x;
      positions[i * 3 + 1] = point.y;
      positions[i * 3 + 2] = point.z;
      velocities.push(
        new THREE.Vector3(
          (Math.random() - 0.5) * 2,
          (Math.random() - 0.5) * 2,
          (Math.random() - 0.5) * 2,
        ).normalize().multiplyScalar(0.5 + Math.random() * 1.5),
      );
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const colorChoices = [PALETTE.cyan, PALETTE.pink, PALETTE.purple, PALETTE.amber];
    const mat = new THREE.PointsMaterial({
      color: colorChoices[Math.floor(Math.random() * colorChoices.length)],
      size: 0.08,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const points = new THREE.Points(geo, mat);
    this.scene.add(points);

    const proxy = { t: 0 };
    gsap.to(proxy, {
      t: 1,
      duration: 0.7,
      ease: 'power2.out',
      onUpdate: () => {
        const pos = geo.attributes.position;
        for (let i = 0; i < count; i++) {
          pos.array[i * 3] = point.x + velocities[i].x * proxy.t;
          pos.array[i * 3 + 1] = point.y + velocities[i].y * proxy.t;
          pos.array[i * 3 + 2] = point.z + velocities[i].z * proxy.t;
        }
        pos.needsUpdate = true;
        mat.opacity = 1 - proxy.t;
      },
      onComplete: () => {
        this.scene.remove(points);
        geo.dispose();
        mat.dispose();
      },
    });
  }

  dispose() {
    this.domElement.removeEventListener('pointermove', this.onPointerMove);
    this.domElement.removeEventListener('click', this.onClick);
    this.registry = [];
  }
}
