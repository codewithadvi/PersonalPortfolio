import { Canvas, useFrame } from '@react-three/fiber';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';

/**
 * 3D wormhole/vortex intro sequence, replacing the old "LOADING XX%" screen.
 *
 * A tunnel of receding, slowly rotating rings in the site's gold/amber
 * palette, with the camera flying forward through it, plus a warp-speed
 * starfield streaking outward from center for extra motion. Runs for
 * roughly 2.2s then crossfades out via framer-motion `AnimatePresence` to
 * reveal the actual page underneath — same mount-gating mechanism the old
 * `Loading` component used (`onDone` callback flips `isLoading` in App).
 *
 * Respects `prefers-reduced-motion`: skips the 3D animation and does a
 * quick fade instead.
 */

const RING_COUNT = 26;
const RING_SPACING = 3.2;
const STAR_COUNT = 700;
const DURATION_MS = 2200;

function TunnelRings({ reducedMotion }: { reducedMotion: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const ringsRef = useRef<THREE.Mesh[]>([]);
  const colors = ['#ffb020', '#ff6b35', '#ffd580'];

  const ringGeo = useMemo(() => new THREE.TorusGeometry(2.1, 0.045, 16, 48), []);

  useFrame((_state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.z += delta * (reducedMotion ? 0.05 : 0.35);
    }
    if (reducedMotion) return;
    for (const ring of ringsRef.current) {
      ring.position.z += delta * 9;
      if (ring.position.z > 6) {
        ring.position.z -= RING_COUNT * RING_SPACING;
      }
    }
  });

  return (
    <group ref={groupRef}>
      {Array.from({ length: RING_COUNT }).map((_, i) => (
        <mesh
          key={i}
          geometry={ringGeo}
          position={[0, 0, -i * RING_SPACING]}
          rotation={[0, 0, (i * Math.PI) / 7]}
          ref={(m) => {
            if (m) ringsRef.current[i] = m;
          }}
        >
          <meshBasicMaterial
            color={colors[i % colors.length]}
            transparent
            opacity={0.85}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

function WarpStars({ reducedMotion }: { reducedMotion: boolean }) {
  const pointsRef = useRef<THREE.Points>(null);
  const velocities = useRef<Float32Array>(new Float32Array(STAR_COUNT));

  const positions = useMemo(() => {
    const arr = new Float32Array(STAR_COUNT * 3);
    for (let i = 0; i < STAR_COUNT; i++) {
      const radius = Math.random() * 0.6;
      const angle = Math.random() * Math.PI * 2;
      arr[i * 3] = Math.cos(angle) * radius;
      arr[i * 3 + 1] = Math.sin(angle) * radius;
      arr[i * 3 + 2] = -Math.random() * 40 - 2;
      velocities.current[i] = 8 + Math.random() * 14;
    }
    return arr;
  }, []);

  useFrame((_state, delta) => {
    if (reducedMotion) return;
    const geom = pointsRef.current?.geometry;
    if (!geom) return;
    const posAttr = geom.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < STAR_COUNT; i++) {
      const z = posAttr.getZ(i) + velocities.current[i] * delta;
      if (z > 8) {
        const radius = Math.random() * 0.6;
        const angle = Math.random() * Math.PI * 2;
        posAttr.setXYZ(i, Math.cos(angle) * radius * 6, Math.sin(angle) * radius * 6, -40);
      } else {
        const scaleOut = 1 + delta * 0.6;
        posAttr.setX(i, posAttr.getX(i) * scaleOut);
        posAttr.setY(i, posAttr.getY(i) * scaleOut);
        posAttr.setZ(i, z);
      }
    }
    posAttr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color="#ffd580"
        size={0.045}
        transparent
        opacity={0.9}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

function WormholeCamera({ reducedMotion }: { reducedMotion: boolean }) {
  useFrame((state, delta) => {
    if (reducedMotion) return;
    state.camera.position.z += delta * 0.4;
    state.camera.rotation.z += delta * 0.05;
  });
  return null;
}

function WormholeScene({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <>
      <color attach="background" args={['#050208']} />
      <fog attach="fog" args={['#050208', 4, 26]} />
      <WormholeCamera reducedMotion={reducedMotion} />
      <TunnelRings reducedMotion={reducedMotion} />
      <WarpStars reducedMotion={reducedMotion} />
    </>
  );
}

export default function WormholeIntro({ onDone }: { onDone: () => void }) {
  const [leaving, setLeaving] = useState(false);
  const [mounted, setMounted] = useState(true);
  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    if (reducedMotion) {
      const t = setTimeout(() => setLeaving(true), 900);
      const t2 = setTimeout(() => {
        setMounted(false);
        onDone();
      }, 1250);
      return () => {
        clearTimeout(t);
        clearTimeout(t2);
      };
    }

    const t = setTimeout(() => setLeaving(true), DURATION_MS);
    const t2 = setTimeout(() => {
      setMounted(false);
      onDone();
    }, DURATION_MS + 650);
    return () => {
      clearTimeout(t);
      clearTimeout(t2);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion]);

  return (
    <AnimatePresence>
      {mounted && (
        <motion.div
          className="wormhole-intro"
          initial={{ opacity: 1 }}
          animate={{ opacity: leaving ? 0 : 1, scale: leaving ? (reducedMotion ? 1 : 1.4) : 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.3 : 0.6, ease: [0.76, 0, 0.24, 1] }}
        >
          <Canvas
            camera={{ position: [0, 0, 5], fov: 75, near: 0.1, far: 60 }}
            gl={{ antialias: true }}
            dpr={[1, 1.75]}
          >
            <WormholeScene reducedMotion={reducedMotion} />
          </Canvas>
          <div className="wormhole-intro__label">
            <span>ADVITHIYA DUDDU</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
