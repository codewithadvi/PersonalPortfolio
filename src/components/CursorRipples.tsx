import { Canvas, useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

/**
 * Sitewide cursor-reactive ripple background.
 *
 * Replaces the earlier hand-rolled WebGL fluid-simulation attempts
 * (RippleDistortion / LiquidEther) — both of which kept washing out or
 * rendering invisibly — with a much simpler, guaranteed-visible approach:
 * a small reusable pool of soft glow sprites that spawn at the cursor's
 * position and animate scale-up + fade-out over ~1.4s, additively blended
 * in the site's gold/amber accent colors at low intensity so they read as
 * a diffuse luminous bloom rather than a hard-edged ring. A handful of
 * ambient ripples auto-spawn at random positions every several seconds so
 * the background has a little life even when the cursor is idle.
 */

const POOL_SIZE = 14;
const RIPPLE_LIFETIME = 1.4; // seconds
const MOVE_SPAWN_INTERVAL = 150; // ms between spawns while the pointer moves
const IDLE_SPAWN_INTERVAL = 5000; // ms between ambient auto-spawned ripples
const COLORS = ['#ffb020', '#ff6b35', '#ffd580'];

/**
 * Bakes a soft ring-shaped glow into a canvas texture: a radial-gradient
 * alpha falloff with blurred inner and outer edges (no hard stroke), so a
 * single flat sprite reads as an ethereal glow instead of a crisp outline.
 */
function makeGlowTexture(): THREE.Texture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2;

  const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
  // Soft ring: transparent center, gentle rise to a diffuse mid-band, long
  // blurred falloff to the edge — no sharp alpha steps anywhere.
  gradient.addColorStop(0, 'rgba(255,255,255,0)');
  gradient.addColorStop(0.35, 'rgba(255,255,255,0)');
  gradient.addColorStop(0.55, 'rgba(255,255,255,0.55)');
  gradient.addColorStop(0.7, 'rgba(255,255,255,0.35)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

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

  const geometry = useMemo(() => new THREE.PlaneGeometry(1, 1), []);
  const glowTexture = useMemo(() => makeGlowTexture(), []);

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
    slot.mesh.scale.setScalar(0.35);
    (slot.mesh.material as THREE.MeshBasicMaterial).opacity = 0.42;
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
      lastIdleSpawn.current = now + Math.random() * 2500;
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
      const scale = 0.35 + eased * 10;
      slot.mesh.scale.setScalar(scale);
      const mat = slot.mesh.material as THREE.MeshBasicMaterial;
      // Gentle dissolve: fades in briefly, holds softly, then eases out —
      // avoids the "pop in, pop out" feel of a straight linear fade.
      const fade = t < 0.12 ? t / 0.12 : 1 - Math.pow((t - 0.12) / 0.88, 1.4);
      mat.opacity = Math.max(0, fade) * 0.42;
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
            map={glowTexture}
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
