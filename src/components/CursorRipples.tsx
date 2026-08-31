import { Canvas, useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

/**
 * Sitewide cursor-reactive ripple background.
 *
 * Replaces the earlier hand-rolled WebGL fluid-simulation attempts
 * (RippleDistortion / LiquidEther) — both of which kept washing out or
 * rendering invisibly — with a much simpler, guaranteed-visible approach:
 * a small reusable pool of flat ring meshes that spawn at the cursor's
 * position and animate scale-up + fade-out over ~0.8s, additively blended
 * in the site's gold/amber accent colors at high intensity. A few ambient
 * ripples auto-spawn at random positions every few seconds so the
 * background has life even when the cursor is idle.
 */

const POOL_SIZE = 28;
const RIPPLE_LIFETIME = 0.85; // seconds
const MOVE_SPAWN_INTERVAL = 45; // ms between spawns while the pointer moves
const IDLE_SPAWN_INTERVAL = 2200; // ms between ambient auto-spawned ripples
const COLORS = ['#ffb020', '#ff6b35', '#ffd580'];

type RippleSlot = {
  mesh: THREE.Mesh;
  born: number; // -1 means inactive
  life: number;
};

function RipplePool() {
  const groupRef = useRef<THREE.Group>(null);
  const slotsRef = useRef<RippleSlot[]>([]);
  const nextSlot = useRef(0);
  const pointer = useRef({ x: 0, y: 0 });
  const lastSpawn = useRef(0);
  const lastIdleSpawn = useRef(0);
  const clock = useRef(0);

  const geometry = useMemo(() => new THREE.RingGeometry(0.4, 0.55, 48), []);

  useEffect(() => {
    const handleMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = -(e.clientY / window.innerHeight) * 2 + 1;

      const now = performance.now();
      if (now - lastSpawn.current > MOVE_SPAWN_INTERVAL) {
        lastSpawn.current = now;
        spawnAt(pointer.current.x, pointer.current.y);
      }
    };
    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => window.removeEventListener('pointermove', handleMove);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function spawnAt(ndcX: number, ndcY: number) {
    const slots = slotsRef.current;
    if (!slots.length) return;
    const slot = slots[nextSlot.current];
    nextSlot.current = (nextSlot.current + 1) % slots.length;

    const worldX = ndcX * (window.innerWidth / 100 / 2);
    const worldY = ndcY * (window.innerHeight / 100 / 2);
    slot.mesh.position.set(worldX, worldY, 0);
    slot.mesh.scale.setScalar(0.2);
    (slot.mesh.material as THREE.MeshBasicMaterial).opacity = 0.95;
    (slot.mesh.material as THREE.MeshBasicMaterial).color = new THREE.Color(
      COLORS[Math.floor(Math.random() * COLORS.length)]
    );
    slot.born = clock.current;
    slot.life = RIPPLE_LIFETIME * (0.85 + Math.random() * 0.4);
    slot.mesh.visible = true;
  }

  useFrame((_state, delta) => {
    clock.current += delta;

    // Ambient idle ripples
    const now = performance.now();
    if (now - lastIdleSpawn.current > IDLE_SPAWN_INTERVAL) {
      lastIdleSpawn.current = now + Math.random() * 1200;
      const rx = (Math.random() * 2 - 1) * 0.85;
      const ry = (Math.random() * 2 - 1) * 0.85;
      spawnAt(rx, ry);
    }

    for (const slot of slotsRef.current) {
      if (slot.born < 0 || !slot.mesh.visible) continue;
      const age = clock.current - slot.born;
      const t = age / slot.life;
      if (t >= 1) {
        slot.mesh.visible = false;
        slot.born = -1;
        continue;
      }
      const eased = 1 - Math.pow(1 - t, 2);
      const scale = 0.2 + eased * 14;
      slot.mesh.scale.setScalar(scale);
      const mat = slot.mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = (1 - t) * 0.9;
    }
  });

  return (
    <group ref={groupRef}>
      {Array.from({ length: POOL_SIZE }).map((_, i) => (
        <mesh
          key={i}
          geometry={geometry}
          visible={false}
          ref={(m) => {
            if (m && !slotsRef.current[i]) {
              slotsRef.current[i] = { mesh: m, born: -1, life: RIPPLE_LIFETIME };
            }
          }}
        >
          <meshBasicMaterial
            color={COLORS[0]}
            transparent
            opacity={0}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  );
}

export default function CursorRipples() {
  return (
    <Canvas
      orthographic
      camera={{ position: [0, 0, 100], zoom: 1 }}
      gl={{ alpha: true, antialias: true }}
      dpr={[1, 1.75]}
      onCreated={({ camera, size }) => {
        const cam = camera as THREE.OrthographicCamera;
        cam.left = -size.width / 100 / 2;
        cam.right = size.width / 100 / 2;
        cam.top = size.height / 100 / 2;
        cam.bottom = -size.height / 100 / 2;
        cam.near = 0.1;
        cam.far = 1000;
        cam.updateProjectionMatrix();
      }}
      resize={{ scroll: false }}
      style={{ width: '100%', height: '100%' }}
    >
      <RipplePool />
    </Canvas>
  );
}
