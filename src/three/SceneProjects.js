import * as THREE from 'three';
import { Experience } from './Experience.js';
import { CameraController } from './CameraController.js';
import { InteractionManager } from './InteractionManager.js';
import { NeuralNetwork } from './NeuralNetwork.js';
import { CircuitNodes } from './CircuitNodes.js';

/**
 * Lighter per-page scene for /projects: a dimmer neural-network backdrop
 * plus one circuit node per project, each opening a holographic detail panel.
 */
export class SceneProjects {
  constructor(canvas, { labelContainer, projects, onProjectOpen } = {}) {
    this.experience = new Experience(canvas, { labelContainer });
    const { scene, camera, renderer, controls, tier } = this.experience;

    this.cameraController = new CameraController(camera, controls);
    this.interactionManager = new InteractionManager(camera, scene, renderer.domElement, {
      onHoverChange: (h) => window.__setCursorHover && window.__setCursorHover(h),
    });

    this.neuralNetwork = new NeuralNetwork(scene, camera, { tier, count: 350, radius: 10 });

    const sectionDefs = projects.map((p) => ({
      label: p.name,
      onSelect: () => onProjectOpen && onProjectOpen(p.id),
    }));
    this.circuitNodes = new CircuitNodes(scene, this.interactionManager, { sections: sectionDefs, tier });

    this.unsubscribe = this.experience.onUpdate((delta, elapsed) => {
      this.interactionManager.update();
      this.neuralNetwork.update(delta, elapsed);
      this.circuitNodes.update(delta, elapsed);
    });
  }

  dispose() {
    this.unsubscribe();
    this.circuitNodes.dispose();
    this.neuralNetwork.dispose();
    this.interactionManager.dispose();
    this.experience.dispose();
  }
}
