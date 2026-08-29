import * as THREE from 'three';
import { CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js';

/**
 * "Writings" section — floating CSS2D cards that drift slowly in 3D space,
 * each linking out to the Medium profile. No fabricated post content.
 */
export class DataStream {
  constructor(scene, { entries, tier } = {}) {
    this.scene = scene;
    this.tier = tier || { reducedMotion: false };
    this.cards = [];

    entries.forEach((entry, i) => {
      const anchor = new THREE.Object3D();
      const angle = (i / entries.length) * Math.PI * 2;
      const radius = 3.4;
      anchor.position.set(Math.cos(angle) * radius, (i % 2 === 0 ? 0.6 : -0.6), Math.sin(angle) * radius);
      this.scene.add(anchor);

      const div = document.createElement('div');
      div.className = 'datastream-card';
      div.innerHTML = `
        <div class="datastream-card__eyebrow">Medium · @learnwithadvi</div>
        <div class="datastream-card__title">${entry.title}</div>
        <div class="datastream-card__sub">${entry.sub}</div>
      `;
      div.style.pointerEvents = 'auto';
      div.style.cursor = 'pointer';
      div.addEventListener('click', () => window.open(entry.url, '_blank', 'noopener'));

      const obj = new CSS2DObject(div);
      anchor.add(obj);

      this.cards.push({ anchor, baseY: anchor.position.y, offset: Math.random() * Math.PI * 2 });
    });
  }

  update(delta, elapsed) {
    if (this.tier.reducedMotion) return;
    for (const card of this.cards) {
      card.anchor.position.y = card.baseY + Math.sin(elapsed * 0.4 + card.offset) * 0.25;
      card.anchor.rotation.y += delta * 0.05;
    }
  }

  dispose() {
    for (const card of this.cards) {
      this.scene.remove(card.anchor);
    }
  }
}
