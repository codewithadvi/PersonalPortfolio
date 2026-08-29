import * as THREE from 'three';
import { Experience } from './Experience.js';
import { CameraController } from './CameraController.js';
import { InteractionManager } from './InteractionManager.js';
import { NeuralNetwork } from './NeuralNetwork.js';
import { CircuitNodes } from './CircuitNodes.js';
import { OracleFigure } from './OracleFigure.js';

const HOME_FRAMING = { position: new THREE.Vector3(0, 2, 14), target: new THREE.Vector3(0, 0, 0) };

/**
 * Orchestrates the full "circuit board city" home scene: neural network
 * background, 5 circuit nav nodes, and the central oracle figure.
 * `onSectionOpen(sectionId)` is called when a nav node is clicked, so the
 * React layer can render the matching holographic panel.
 */
export class SceneHome {
  constructor(canvas, { labelContainer, sections, onSectionOpen, onHoverChange } = {}) {
    this.experience = new Experience(canvas, { labelContainer });
    const { scene, camera, renderer, controls, tier } = this.experience;

    this.cameraController = new CameraController(camera, controls);
    this.interactionManager = new InteractionManager(camera, scene, renderer.domElement, { onHoverChange });

    this.neuralNetwork = new NeuralNetwork(scene, camera, { tier });

    const sectionDefs = sections.map((s, i) => ({
      label: s.label,
      onSelect: () => {
        onSectionOpen && onSectionOpen(s.id);
        this.focusNode(i, sections.length);
      },
    }));
    this.circuitNodes = new CircuitNodes(scene, this.interactionManager, { sections: sectionDefs, tier });

    this.oracle = new OracleFigure(scene, this.interactionManager);

    this.unsubscribe = this.experience.onUpdate((delta, elapsed) => {
      this.interactionManager.update();
      this.neuralNetwork.update(delta, elapsed);
      this.circuitNodes.update(delta, elapsed);
      this.oracle.update(delta, elapsed);
    });
  }

  focusNode(index, total) {
    const radius = 6.5;
    const angle = (index / total) * Math.PI * 2;
    const nodePos = new THREE.Vector3(Math.cos(angle) * radius, Math.sin(index * 1.3) * 1.2, Math.sin(angle) * radius);
    const camPos = nodePos.clone().multiplyScalar(1.6).add(new THREE.Vector3(0, 1.5, 0));
    this.cameraController.transitionTo(camPos, nodePos, 1.4, { screenShake: !this.experience.tier.lowEnd && !this.experience.tier.reducedMotion });
  }

  goHome() {
    this.cameraController.transitionTo(HOME_FRAMING.position, HOME_FRAMING.target, 1.4);
  }

  dispose() {
    this.unsubscribe();
    this.oracle.dispose();
    this.circuitNodes.dispose();
    this.neuralNetwork.dispose();
    this.interactionManager.dispose();
    this.experience.dispose();
  }
}
