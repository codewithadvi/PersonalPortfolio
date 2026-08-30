import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { motion } from 'framer-motion';
import { profile } from '../data/resume';
import RippleDistortion from './RippleDistortion';
import { useIsTouch } from '../hooks/useIsTouch';

const PARTICLE_COUNT = 1000;
const CYAN = new THREE.Color('#ffb020');
const PINK = new THREE.Color('#ff6b35');
const PURPLE = new THREE.Color('#e8590c');

function ParticleField() {
  const pointsRef = useRef<THREE.Points>(null);
  const { positions, colors, seeds } = useMemo(() => {
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const colors = new Float32Array(PARTICLE_COUNT * 3);
    const seeds = new Float32Array(PARTICLE_COUNT);
    const tmp = new THREE.Color();
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const radius = 4 + Math.random() * 6;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.6;
      positions[i * 3 + 2] = radius * Math.cos(phi) * 0.6 - 2;
      tmp.copy(CYAN).lerp(PINK, Math.random());
      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
      seeds[i] = Math.random() * Math.PI * 2;
    }
    return { positions, colors, seeds };
  }, []);

  useFrame(({ clock, pointer }) => {
    const t = clock.getElapsedTime();
    if (!pointsRef.current) return;
    pointsRef.current.rotation.y = t * 0.04 + pointer.x * 0.3;
    pointsRef.current.rotation.x = pointer.y * 0.15;

    const geo = pointsRef.current.geometry;
    const posAttr = geo.attributes.position as THREE.BufferAttribute;
    const colAttr = geo.attributes.color as THREE.BufferAttribute;
    const tmp = new THREE.Color();
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const s = seeds[i];
      const y = posAttr.getY(i);
      posAttr.setY(i, y + Math.sin(t * 0.6 + s) * 0.0015);

      const hueShift = (Math.sin(t * 0.3 + s + pointer.x * 2) + 1) / 2;
      tmp.copy(CYAN).lerp(PURPLE, hueShift).lerp(PINK, Math.abs(pointer.y) * 0.5);
      colAttr.setXYZ(i, tmp.r, tmp.g, tmp.b);
    }
    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.045}
        vertexColors
        transparent
        opacity={0.85}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

export default function Hero() {
  const isTouch = useIsTouch();

  return (
    <section className="relative h-screen w-full overflow-hidden bg-bg">
      {/* Interactive ripple-distortion background (client: "hate the current
          background i need it to be interactive") — replaces the previous
          particle field as the primary hero background. Disabled on touch
          devices where there's no pointer to drive the ripple; falls back
          to the lightweight r3f particle field there instead. */}
      {isTouch ? (
        <div className="absolute inset-0">
          <Canvas camera={{ position: [0, 0, 8], fov: 55 }} dpr={[1, 1.5]}>
            <ParticleField />
          </Canvas>
        </div>
      ) : (
        <div className="absolute inset-0">
          <RippleDistortion tint={[1.0, 0.69, 0.13]} grayscale />
        </div>
      )}

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-bg" />

      <div className="relative z-10 flex h-full flex-col items-start justify-center px-6 sm:px-12 lg:px-24">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-4 font-mono text-xs uppercase tracking-[0.3em] text-cyan/80"
        >
          {profile.location}
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="font-display text-4xl font-semibold leading-[1.05] text-ink sm:text-6xl lg:text-7xl"
        >
          Hello, I&rsquo;m Advithiya Duddu
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.25 }}
          className="mt-6 max-w-2xl font-mono text-base text-dim sm:text-lg"
        >
          ML engineer building agentic and multimodal systems in production &mdash;
          currently pulled toward AI safety and mechanistic interpretability as an
          emerging research direction, not yet a finished title.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.4 }}
          className="mt-10 flex flex-wrap gap-4"
        >
          <a
            href="#experience"
            className="cursor-hover rounded-full border border-cyan/40 px-6 py-3 font-mono text-sm text-ink transition hover:border-cyan hover:bg-cyan/10"
          >
            View experience
          </a>
          <a
            href={profile.links.email}
            className="cursor-hover rounded-full bg-ink px-6 py-3 font-mono text-sm text-bg transition hover:bg-cyan"
          >
            Get in touch
          </a>
        </motion.div>
      </div>

      <div className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2 font-mono text-xs uppercase tracking-[0.3em] text-dim">
        scroll
      </div>
    </section>
  );
}
