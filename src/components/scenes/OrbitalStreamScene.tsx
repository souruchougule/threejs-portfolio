import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { seededRandom } from "./shared";

interface OrbitalStreamSceneProps {
  weight: number;
  reducedMotion: boolean;
  spriteTexture: THREE.CanvasTexture;
  isLowDetail: boolean;
}

/**
 * Skills & Experience Background: Orbital particle stream curving
 * continuously around a subtle vertical timeline rail.
 */
export const OrbitalStreamScene = ({
  weight,
  reducedMotion,
  spriteTexture,
  isLowDetail,
}: OrbitalStreamSceneProps) => {
  const groupRef = useRef<THREE.Group>(null);
  const pointsRef = useRef<THREE.Points>(null);
  const pointsMatRef = useRef<THREE.PointsMaterial>(null);
  const railMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const count = isLowDetail ? 400 : 900;

  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const crimson = new THREE.Color("#E50914");
    const amber = new THREE.Color("#F59E0B");
    const temp = new THREE.Color();

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const t = i / count;
      const strand = i % 2 === 0 ? 0 : Math.PI;
      const angle = t * Math.PI * 10 + strand;
      const radius = 2.4 + Math.sin(t * Math.PI) * 1.6 + (seededRandom(i * 3.1) - 0.5) * 0.55;

      positions[i3] = Math.cos(angle) * radius;
      positions[i3 + 1] = (t - 0.5) * 13;
      positions[i3 + 2] = Math.sin(angle) * radius - 3;

      temp.copy(i % 2 === 0 ? amber : crimson);
      colors[i3] = temp.r;
      colors[i3 + 1] = temp.g;
      colors[i3 + 2] = temp.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [count]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((state) => {
    if (!groupRef.current) return;
    groupRef.current.visible = weight > 0.01;
    if (weight <= 0.01) return;

    if (pointsMatRef.current) {
      pointsMatRef.current.opacity = weight * 0.85;
    }
    if (railMatRef.current) {
      railMatRef.current.opacity = weight * 0.28;
    }

    if (pointsRef.current && !reducedMotion) {
      pointsRef.current.rotation.y = state.clock.elapsedTime * 0.14;
    }
  });

  return (
    <group ref={groupRef} position={[-2.2, 0, -1]}>
      {/* Vertical glowing timeline spine */}
      <mesh position={[0, 0, -3]}>
        <cylinderGeometry args={[0.015, 0.015, 14, 8]} />
        <meshBasicMaterial
          ref={railMatRef}
          color="#E50914"
          transparent
          opacity={0.28}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      <points ref={pointsRef} geometry={geometry}>
        <pointsMaterial
          ref={pointsMatRef}
          size={0.12}
          map={spriteTexture}
          vertexColors
          transparent
          opacity={0.85}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          sizeAttenuation
        />
      </points>
    </group>
  );
};
