import gsap from 'gsap';

/**
 * Handles smooth GSAP-driven camera transitions on top of an OrbitControls instance.
 */
export class CameraController {
  constructor(camera, controls) {
    this.camera = camera;
    this.controls = controls;
    this.currentTween = null;
  }

  transitionTo(position, target, duration = 1.6, opts = {}) {
    const { onComplete, ease = 'power3.inOut', screenShake = false } = opts;

    if (this.currentTween) this.currentTween.kill();

    this.controls.enableRotate = false;
    this.controls.enableZoom = false;

    const posProxy = { x: this.camera.position.x, y: this.camera.position.y, z: this.camera.position.z };
    const targetProxy = { x: this.controls.target.x, y: this.controls.target.y, z: this.controls.target.z };

    const tl = gsap.timeline({
      onComplete: () => {
        this.controls.enableRotate = true;
        this.controls.enableZoom = true;
        if (screenShake) this.shake();
        onComplete && onComplete();
      },
    });

    tl.to(
      posProxy,
      {
        x: position.x,
        y: position.y,
        z: position.z,
        duration,
        ease,
        onUpdate: () => {
          this.camera.position.set(posProxy.x, posProxy.y, posProxy.z);
        },
      },
      0,
    ).to(
      targetProxy,
      {
        x: target.x,
        y: target.y,
        z: target.z,
        duration,
        ease,
        onUpdate: () => {
          this.controls.target.set(targetProxy.x, targetProxy.y, targetProxy.z);
          this.controls.update();
        },
      },
      0,
    );

    this.currentTween = tl;
    return tl;
  }

  /** Subtle screen-shake: a handful of small position jitters. Skipped by caller on reduced-motion/low-end. */
  shake(intensity = 0.06, count = 6) {
    const base = this.camera.position.clone();
    const tl = gsap.timeline({
      onComplete: () => {
        this.camera.position.copy(base);
      },
    });
    for (let i = 0; i < count; i++) {
      tl.to(this.camera.position, {
        x: base.x + (Math.random() - 0.5) * intensity,
        y: base.y + (Math.random() - 0.5) * intensity,
        z: base.z,
        duration: 0.035,
        ease: 'none',
      });
    }
    tl.to(this.camera.position, { x: base.x, y: base.y, z: base.z, duration: 0.05 });
    return tl;
  }
}
