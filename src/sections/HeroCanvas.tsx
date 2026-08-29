import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { MeshDistortMaterial } from '@react-three/drei';
import * as THREE from 'three';

function DistortBlob() {
  const meshRef = useRef<THREE.Mesh>(null);
  const target = useRef({ x: 0, y: 0 });

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    target.current.x = state.pointer.x;
    target.current.y = state.pointer.y;
    meshRef.current.rotation.y += delta * 0.15 + target.current.x * 0.01;
    meshRef.current.rotation.x += (target.current.y * 0.6 - meshRef.current.rotation.x) * 0.04;
    meshRef.current.position.x += (target.current.x * 0.6 - meshRef.current.position.x) * 0.03;
    meshRef.current.position.y += (-target.current.y * 0.3 - meshRef.current.position.y) * 0.03;
  });

  return (
    <mesh ref={meshRef}>
      <icosahedronGeometry args={[1.35, 8]} />
      <MeshDistortMaterial
        color="#8b5cf6"
        emissive="#4c1d95"
        emissiveIntensity={0.4}
        roughness={0.15}
        metalness={0.4}
        distort={0.45}
        speed={1.6}
      />
    </mesh>
  );
}

function DriftParticles() {
  const pointsRef = useRef<THREE.Points>(null);
  const count = 900;

  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 16;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 10;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 10;
    }
    return pos;
  }, []);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;
    pointsRef.current.rotation.y += delta * 0.025 + state.pointer.x * 0.0008;
    pointsRef.current.rotation.x += (state.pointer.y * 0.1 - pointsRef.current.rotation.x) * 0.02;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.026} color="#22d3ee" transparent opacity={0.5} sizeAttenuation depthWrite={false} />
    </points>
  );
}

export default function HeroCanvas() {
  return (
    <Canvas
      camera={{ position: [0, 0, 5], fov: 55 }}
      dpr={[1, 1.6]}
      gl={{ antialias: true, alpha: true }}
      style={{ position: 'absolute', inset: 0 }}
    >
      <ambientLight intensity={0.4} />
      <pointLight position={[3, 2, 4]} intensity={2.2} color="#a78bfa" />
      <pointLight position={[-3, -2, -2]} intensity={1.6} color="#22d3ee" />
      <DistortBlob />
      <DriftParticles />
    </Canvas>
  );
}
