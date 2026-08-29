import * as THREE from 'three';
import gsap from 'gsap';
import { CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import { PALETTE } from './palette.js';

const NODE_COLORS = [PALETTE.cyan, PALETTE.pink, PALETTE.purple, PALETTE.amber, PALETTE.cyan];

/**
 * The 5 navigation nodes (Home, Projects, Research, Writings, About) laid out
 * radially: wireframe icosahedron shell + glowing inner core + CSS2D label.
 */
export class CircuitNodes {
  constructor(scene, interactionManager, { sections, tier } = {}) {
    this.scene = scene;
    this.interactionManager = interactionManager;
    this.tier = tier || { reducedMotion: false };
    this.nodes = [];

    const radius = 6.5;
    sections.forEach((section, i) => {
      const angle = (i / sections.length) * Math.PI * 2;
      const position = new THREE.Vector3(
        Math.cos(angle) * radius,
        Math.sin(i * 1.3) * 1.2,
        Math.sin(angle) * radius,
      );
      this.createNode(section, position, NODE_COLORS[i % NODE_COLORS.length]);
    });
  }

  createNode(section, position, color) {
    const group = new THREE.Group();
    group.position.copy(position);

    const shellGeo = new THREE.IcosahedronGeometry(0.9, 1);
    const shellMat = new THREE.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity: 0.7 });
    const shell = new THREE.Mesh(shellGeo, shellMat);
    group.add(shell);

    const coreGeo = new THREE.IcosahedronGeometry(0.4, 1);
    const coreMat = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 1.2,
      roughness: 0.3,
    });
    const core = new THREE.Mesh(coreGeo, coreMat);
    group.add(core);

    // invisible larger hitbox for easier raycasting
    const hitboxGeo = new THREE.SphereGeometry(1.4, 8, 8);
    const hitboxMat = new THREE.MeshBasicMaterial({ visible: false });
    const hitbox = new THREE.Mesh(hitboxGeo, hitboxMat);
    group.add(hitbox);

    // CSS2D label
    const labelDiv = document.createElement('div');
    labelDiv.className = 'circuit-node-label';
    labelDiv.textContent = section.label;
    labelDiv.style.color = `#${color.toString(16).padStart(6, '0')}`;
    labelDiv.style.fontFamily = 'var(--font-mono)';
    labelDiv.style.fontSize = '12px';
    labelDiv.style.letterSpacing = '0.12em';
    labelDiv.style.textTransform = 'uppercase';
    labelDiv.style.textShadow = `0 0 8px #${color.toString(16).padStart(6, '0')}`;
    labelDiv.style.pointerEvents = 'none';
    labelDiv.style.userSelect = 'none';
    const label = new CSS2DObject(labelDiv);
    label.position.set(0, 1.3, 0);
    group.add(label);

    this.scene.add(group);

    const entry = {
      mesh: hitbox,
      shell,
      core,
      group,
      section,
      onClick: () => section.onSelect && section.onSelect(entry),
      onHoverIn: () => {
        gsap.killTweensOf(coreMat);
        gsap.to(coreMat, {
          emissiveIntensity: 3,
          duration: 0.4,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      },
      onHoverOut: () => {
        gsap.killTweensOf(coreMat);
        gsap.to(coreMat, { emissiveIntensity: 1.2, duration: 0.4 });
      },
    };

    // hitbox is used for raycasting but visually we scale/pulse the group
    entry.mesh = hitbox;
    hitbox.userData.parentGroup = group;

    this.interactionManager.register({
      ...entry,
      mesh: hitbox,
      onHoverIn: () => {
        entry.onHoverIn();
        gsap.to(group.scale, { x: 1.5, y: 1.5, z: 1.5, duration: 0.35, ease: 'back.out(2)' });
      },
      onHoverOut: () => {
        entry.onHoverOut();
        gsap.to(group.scale, { x: 1, y: 1, z: 1, duration: 0.35 });
      },
    });

    this.nodes.push({ group, shell, core, hitbox, section, restY: position.y });
  }

  update(delta, elapsed) {
    for (const node of this.nodes) {
      if (!this.tier.reducedMotion) {
        node.shell.rotation.x += delta * 0.15;
        node.shell.rotation.y += delta * 0.2;
        node.core.rotation.y -= delta * 0.3;
        node.group.position.y = node.restY + Math.sin(elapsed * 0.8 + node.restY) * 0.15;
      }
    }
  }

  dispose() {
    for (const node of this.nodes) {
      this.scene.remove(node.group);
    }
  }
}
