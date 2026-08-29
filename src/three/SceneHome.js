import * as THREE from 'three';
import { Experience } from './Experience.js';
import { CameraController } from './CameraController.js';
import { InteractionManager } from './InteractionManager.js';
import { NeuralNetwork } from './NeuralNetwork.js';
import { CircuitNodes, NODE_POSITIONS } from './CircuitNodes.js';
import { OracleFigure } from './OracleFigure.js';

// Pulled back a bit further than the tight fit so all 5 nodes plus their
// CSS2D labels sit comfortably inside the frame with margin, never clipped
// against the container edges. This is the *baseline* distance/direction;
// `fitHomeCamera` below scales it up further whenever the container's
// aspect ratio is too narrow (e.g. a tall/mobile viewport) for this fixed
// distance to keep the wide node fan in frame horizontally.
const HOME_DIRECTION = new THREE.Vector3(0, 2.2, 16.5);
const HOME_BASE_DISTANCE = HOME_DIRECTION.length();
const HOME_FRAMING = { position: HOME_DIRECTION.clone(), target: new THREE.Vector3(0, 0, 0) };

// Half-extents (world units) the home camera must keep in view around the
// origin so every node + its CSS2D label (offset +1.7 on Y) clears the
// container edge with margin, derived from NODE_POSITIONS below:
//   X: nodes sit out to +/-8, plus ~0.9 shell radius, plus margin -> ~9.6
//   Y: highest label sits at ~1.2 + 1.7 = 2.9, lowest shell base at
//      ~-2.2 - 0.9 = -3.1, plus margin -> ~3.9
const REQUIRED_HALF_WIDTH = 9.6;
const REQUIRED_HALF_HEIGHT = 3.9;
const HOME_FOV_RAD = (55 * Math.PI) / 180;
const HOME_HALF_FOV_TAN = Math.tan(HOME_FOV_RAD / 2);

/**
 * Given the container's current aspect ratio (width/height), returns the
 * camera distance (along HOME_DIRECTION) needed so both the required half
 * -width and half-height stay inside the frustum, falling back to the
 * hand-tuned baseline distance when that's already enough (typical wide
 * desktop containers).
 */
function fitHomeDistance(aspect) {
  const distForHeight = REQUIRED_HALF_HEIGHT / HOME_HALF_FOV_TAN;
  const distForWidth = REQUIRED_HALF_WIDTH / aspect / HOME_HALF_FOV_TAN;
  return Math.max(HOME_BASE_DISTANCE, distForHeight, distForWidth);
}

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

    // Keep the home framing correct at any container aspect ratio: widen
    // the camera distance whenever the container is too narrow/tall for
    // the baseline distance to keep the full node fan in view. Only
    // applied while sitting at the home view (not mid-focus on a node).
    this.atHome = true;
    this.unsubscribeResize = this.experience.onResizeAspect((aspect) => {
      const dist = fitHomeDistance(aspect);
      HOME_FRAMING.position.copy(HOME_DIRECTION).setLength(dist);
      if (this.atHome) {
        camera.position.copy(HOME_FRAMING.position);
        controls.target.copy(HOME_FRAMING.target);
        camera.updateProjectionMatrix();
      }
    });

    this.unsubscribe = this.experience.onUpdate((delta, elapsed) => {
      this.interactionManager.update();
      this.neuralNetwork.update(delta, elapsed);
      this.circuitNodes.update(delta, elapsed);
      this.oracle.update(delta, elapsed);
    });
  }

  focusNode(index) {
    this.atHome = false;
    const nodePos = NODE_POSITIONS[index % NODE_POSITIONS.length];
    // Fixed camera offset from the node itself, so fly-to framing stays
    // consistent regardless of where the node sits in the wider layout.
    const camPos = nodePos.clone().add(new THREE.Vector3(0, 1.4, 5));
    this.cameraController.transitionTo(camPos, nodePos, 1.4, { screenShake: !this.experience.tier.lowEnd && !this.experience.tier.reducedMotion });
  }

  goHome() {
    this.atHome = true;
    this.cameraController.transitionTo(HOME_FRAMING.position, HOME_FRAMING.target, 1.4);
  }

  dispose() {
    this.unsubscribeResize();
    this.unsubscribe();
    this.oracle.dispose();
    this.circuitNodes.dispose();
    this.neuralNetwork.dispose();
    this.interactionManager.dispose();
    this.experience.dispose();
  }
}
