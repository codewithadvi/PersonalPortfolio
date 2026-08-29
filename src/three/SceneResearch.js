import * as THREE from 'three';
import { Experience } from './Experience.js';
import { ResearchViz } from './ResearchViz.js';

/**
 * Lighter per-page scene for /research: full-page neuron-grid visualization
 * with a pattern preset toggle, tying into the ISRO / interpretability framing.
 */
export class SceneResearch {
  constructor(canvas, { labelContainer } = {}) {
    this.experience = new Experience(canvas, { labelContainer });
    const { scene, camera, tier } = this.experience;
    camera.position.set(0, 0, 9);

    this.viz = new ResearchViz(scene, { tier });

    this.unsubscribe = this.experience.onUpdate((delta, elapsed) => {
      this.viz.update(delta, elapsed);
      this.viz.group.rotation.y = Math.sin(elapsed * 0.15) * 0.15;
    });
  }

  setPattern(name) {
    this.viz.setPattern(name);
  }

  dispose() {
    this.unsubscribe();
    this.viz.dispose();
    this.experience.dispose();
  }
}
