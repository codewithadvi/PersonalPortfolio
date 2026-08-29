import { useMemo, useRef, useState, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';
import * as THREE from 'three';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { figs } from '../data/resume';
import { useIsTouch } from '../hooks/useIsTouch';
import Reveal from '../components/Reveal';
import './FigTree.css';

type Branch = { from: THREE.Vector3; to: THREE.Vector3; radius: number };

// Hand-authored branch skeleton: trunk + ~10 segments splitting off it.
const trunkTop = new THREE.Vector3(0, 1.6, 0);

const BRANCHES: Branch[] = [
  { from: new THREE.Vector3(0, -1.8, 0), to: trunkTop, radius: 0.16 },
  { from: trunkTop, to: new THREE.Vector3(-1.1, 2.5, 0.3), radius: 0.075 },
  { from: new THREE.Vector3(-1.1, 2.5, 0.3), to: new THREE.Vector3(-2.1, 3.1, 0.6), radius: 0.045 },
  { from: trunkTop, to: new THREE.Vector3(0.2, 2.7, -0.4), radius: 0.08 },
  { from: new THREE.Vector3(0.2, 2.7, -0.4), to: new THREE.Vector3(0.4, 3.7, -0.6), radius: 0.045 },
  { from: trunkTop, to: new THREE.Vector3(1.3, 2.3, 0.5), radius: 0.075 },
  { from: new THREE.Vector3(1.3, 2.3, 0.5), to: new THREE.Vector3(2.3, 2.8, 0.9), radius: 0.04 },
  { from: trunkTop, to: new THREE.Vector3(-0.6, 2.0, -1.1), radius: 0.06 },
  { from: new THREE.Vector3(-0.6, 2.0, -1.1), to: new THREE.Vector3(-1.4, 2.2, -1.9), radius: 0.035 },
  { from: trunkTop, to: new THREE.Vector3(0.8, 1.9, 1.2), radius: 0.06 },
  { from: new THREE.Vector3(0.8, 1.9, 1.2), to: new THREE.Vector3(1.5, 1.9, 2.0), radius: 0.035 },
];

// Fig tip positions keyed to resume figs, seeded onto the branch tips above.
const FIG_TIPS: Record<string, THREE.Vector3> = {
  aisafety: new THREE.Vector3(0.4, 3.7, -0.6),
  deepfake: new THREE.Vector3(-2.1, 3.1, 0.6),
  aletheia: new THREE.Vector3(2.3, 2.8, 0.9),
  aether: new THREE.Vector3(-1.4, 2.2, -1.9),
  isro: new THREE.Vector3(1.5, 1.9, 2.0),
  phd: new THREE.Vector3(-1.1, 2.5, 0.3),
  startup: new THREE.Vector3(1.3, 2.3, 0.5),
};

function BranchMesh({ b }: { b: Branch }) {
  const dir = new THREE.Vector3().subVectors(b.to, b.from);
  const len = dir.length();
  const mid = new THREE.Vector3().addVectors(b.from, b.to).multiplyScalar(0.5);
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  return (
    <mesh position={mid} quaternion={quat}>
      <cylinderGeometry args={[b.radius * 0.7, b.radius, len, 7]} />
      <meshStandardMaterial color="#2a1f3a" roughness={0.85} metalness={0.1} />
    </mesh>
  );
}

function Fig({
  id,
  position,
  withering,
  active,
  onHover,
  onClick,
}: {
  id: string;
  position: THREE.Vector3;
  withering: boolean;
  active: boolean;
  onHover: (id: string | null) => void;
  onClick: (id: string) => void;
}) {
  const ref = useRef<THREE.Mesh>(null);
  const fig = figs.find((f) => f.id === id);
  const baseScale = withering ? 0.22 : 0.32 * (fig?.size ?? 1);

  useFrame(() => {
    if (!ref.current) return;
    const target = active ? baseScale * 1.5 : baseScale;
    ref.current.scale.lerp(new THREE.Vector3(target, target, target), 0.15);
  });

  const color = withering ? '#6a6580' : '#a78bfa';
  const emissive = withering ? '#39364a' : '#8b5cf6';

  return (
    <group position={position}>
      <mesh
        ref={ref}
        scale={baseScale}
        onPointerOver={(e) => {
          e.stopPropagation();
          onHover(id);
          document.body.style.cursor = 'none';
        }}
        onPointerOut={() => onHover(null)}
        onClick={(e) => {
          e.stopPropagation();
          onClick(id);
        }}
      >
        <sphereGeometry args={[1, 20, 20]} />
        <meshStandardMaterial
          color={color}
          emissive={emissive}
          emissiveIntensity={active ? 1.4 : withering ? 0.25 : 0.6}
          roughness={0.35}
          metalness={0.2}
        />
      </mesh>
      {active && fig && (
        <Html center distanceFactor={8} style={{ pointerEvents: 'none' }}>
          <div className="fig-3d-label">{fig.title}</div>
        </Html>
      )}
    </group>
  );
}

function Scene({
  hovered,
  setHovered,
  onPick,
  autoRotate,
}: {
  hovered: string | null;
  setHovered: (id: string | null) => void;
  onPick: (id: string) => void;
  autoRotate: boolean;
}) {
  return (
    <>
      <ambientLight intensity={0.5} />
      <pointLight position={[3, 4, 3]} intensity={1.8} color="#a78bfa" />
      <pointLight position={[-3, 1, -2]} intensity={1.2} color="#22d3ee" />
      <group position={[0, -1, 0]}>
        {BRANCHES.map((b, i) => (
          <BranchMesh key={i} b={b} />
        ))}
        {figs.map((f) => {
          const pos = FIG_TIPS[f.id];
          if (!pos) return null;
          return (
            <Fig
              key={f.id}
              id={f.id}
              position={pos}
              withering={f.kind === 'withering'}
              active={hovered === f.id}
              onHover={setHovered}
              onClick={onPick}
            />
          );
        })}
      </group>
      <OrbitControls
        enablePan={false}
        enableZoom={false}
        autoRotate={autoRotate}
        autoRotateSpeed={0.6}
        minPolarAngle={Math.PI / 3}
        maxPolarAngle={Math.PI / 1.7}
        dampingFactor={0.08}
      />
    </>
  );
}

export default function FigTree() {
  const [active, setActive] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [interacting, setInteracting] = useState(false);
  const isTouch = useIsTouch();
  const activeFig = figs.find((f) => f.id === active);

  const withering = useMemo(() => figs.filter((f) => f.kind === 'withering').map((f) => f.id), []);
  void withering;

  return (
    <section className="section" id="figtree">
      <div className="container">
        <Reveal>
          <div className="eyebrow">04 — a metaphor I stole</div>
          <h2 className="section-title">The fig tree.</h2>
          <p className="section-sub fig-quote">
            "I saw my life branching out before me like the green fig tree… I saw myself sitting
            in the crotch of this fig tree, starving to death, just because I couldn't make up my
            mind which of the figs I would choose." — Sylvia Plath, <em>The Bell Jar</em>
          </p>
          <p className="section-sub">
            I don't starve in the crotch of the tree — I just pick more than one fig at a time and
            watch some of them shrivel. Drag to rotate, hover a fig, click for the story.
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <div
            className="tree-wrap-3d"
            data-cursor-drag
            onPointerDown={() => setInteracting(true)}
            onPointerUp={() => setInteracting(false)}
            onPointerLeave={() => setInteracting(false)}
          >
            <Canvas camera={{ position: [0, 1, 6.5], fov: 45 }} dpr={[1, isTouch ? 1.2 : 1.6]}>
              <Suspense fallback={null}>
                <Scene hovered={hovered} setHovered={setHovered} onPick={setActive} autoRotate={!interacting} />
              </Suspense>
            </Canvas>
            <div className="tree-hint">drag to rotate</div>
          </div>
        </Reveal>

        <AnimatePresence>
          {activeFig && (
            <motion.div
              className="fig-panel-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActive(null)}
            >
              <motion.div
                className="fig-panel"
                initial={{ opacity: 0, y: 30, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 20, scale: 0.96 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                onClick={(e) => e.stopPropagation()}
              >
                <button className="fig-panel-close cursor-hover" onClick={() => setActive(null)}>close ✕</button>
                <div className={`fig-panel-badge ${activeFig.kind === 'withering' ? 'is-withering' : ''}`}>
                  {activeFig.kind === 'withering' ? 'not chosen (yet)' : 'a fig I picked'}
                </div>
                <h3>{activeFig.title}</h3>
                <p>{activeFig.description}</p>
                {activeFig.link && (
                  <Link to={activeFig.link} className="fig-panel-link cursor-hover" data-cursor-open onClick={() => setActive(null)}>
                    read more ↗
                  </Link>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
