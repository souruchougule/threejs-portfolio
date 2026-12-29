import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { seededRandom } from "./shared";

interface HorizonStarsSceneProps {
  weight: number;
  reducedMotion: boolean;
  spriteTexture: THREE.CanvasTexture;
  isLowDetail: boolean;
}

/**
 * Contact Background: Calm deep-field horizon starfield drift
 * with a minimal amber & crimson horizon ring.
 */
export const HorizonStarsScene = ({
  weight,
  reducedMotion,
  spriteTexture,
  isLowDetail,
}: HorizonStarsSceneProps) => {
  const groupRef = useRef<THREE.Group>(null);
  const pointsRef = useRef<THREE.Points>(null);
  const pointsMatRef = useRef<THREE.PointsMaterial>(null);
  const horizonMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const ringMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const count = isLowDetail ? 300 : 750;

  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const white = new THREE.Color("#E5E7EB");
    const amber = new THREE.Color("#F59E0B");
    const crimson = new THREE.Color("#E50914");
    const temp = new THREE.Color();

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      positions[i3] = (seededRandom(i * 4.1 + 1) - 0.5) * 26;
      positions[i3 + 1] = (seededRandom(i * 6.3 + 2) - 0.35) * 12;
      positions[i3 + 2] = -3 - seededRandom(i * 8.9 + 3) * 14;

      const mix = seededRandom(i * 5.5 + 4);
      if (mix < 0.72) temp.copy(white);
      else if (mix < 0.9) temp.copy(amber);
      else temp.copy(crimson);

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
      pointsMatRef.current.opacity = weight * 0.72;
    }
    if (horizonMatRef.current) {
      horizonMatRef.current.opacity = weight * 0.25;
    }
    if (ringMatRef.current) {
      ringMatRef.current.opacity = weight * 0.14;
    }
    if (pointsRef.current && !reducedMotion) {
      pointsRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.04) * 0.06;
    }
  });

  return (
    <group ref={groupRef}>
      <points ref={pointsRef} geometry={geometry}>
        <pointsMaterial
          ref={pointsMatRef}
          size={0.095}
          map={spriteTexture}
          vertexColors
          transparent
          opacity={0.72}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          sizeAttenuation
        />
      </points>

      <group position={[0, -2.2, -5.5]} rotation={[Math.PI / 2.08, 0, 0]}>
        <mesh>
          <torusGeometry args={[7.2, 0.025, 10, 96]} />
          <meshBasicMaterial
            ref={horizonMatRef}
            color="#F59E0B"
            transparent
            opacity={0.25}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[0, 0, -0.05]}>
          <ringGeometry args={[4.5, 11, 64]} />
          <meshBasicMaterial
            ref={ringMatRef}
            color="#E50914"
            transparent
            opacity={0.14}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </group>
    </group>
  );
};
