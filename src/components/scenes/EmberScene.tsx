import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { seededRandom } from "./shared";

interface SceneLayerProps {
  weight: number;
  reducedMotion: boolean;
  spriteTexture: THREE.CanvasTexture;
  isLowDetail: boolean;
}

/**
 * Hero Background: Slow-drifting 3D ember / cinema-dust particles
 * paired with a subtle volumetric crimson and warm amber light sweep.
 */
export const EmberScene = ({
  weight,
  reducedMotion,
  spriteTexture,
  isLowDetail,
}: SceneLayerProps) => {
  const groupRef = useRef<THREE.Group>(null);
  const pointsRef = useRef<THREE.Points>(null);
  const matRef = useRef<THREE.PointsMaterial>(null);
  const redConeRef = useRef<THREE.Mesh>(null);
  const redConeMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const amberConeRef = useRef<THREE.Mesh>(null);
  const amberConeMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const count = isLowDetail ? 360 : 850;

  const { geometry, speeds, phases } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const particleSpeeds = new Float32Array(count);
    const particlePhases = new Float32Array(count);

    const crimson = new THREE.Color("#E50914");
    const amber = new THREE.Color("#F59E0B");
    const dust = new THREE.Color("#F3F4F6");
    const temp = new THREE.Color();

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      positions[i3] = (seededRandom(i * 3.1 + 1) - 0.5) * 18;
      positions[i3 + 1] = (seededRandom(i * 5.7 + 2) - 0.5) * 11;
      positions[i3 + 2] = (seededRandom(i * 7.3 + 3) - 0.5) * 10 - 1;

      const mix = seededRandom(i * 11.3 + 4);
      if (mix < 0.34) temp.copy(crimson);
      else if (mix < 0.64) temp.copy(amber);
      else temp.copy(dust);

      colors[i3] = temp.r;
      colors[i3 + 1] = temp.g;
      colors[i3 + 2] = temp.b;

      particleSpeeds[i] = 0.25 + seededRandom(i * 2.9 + 5) * 0.55;
      particlePhases[i] = seededRandom(i * 4.7 + 6) * Math.PI * 2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    return {
      geometry: geo,
      speeds: particleSpeeds,
      phases: particlePhases,
    };
  }, [count]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    groupRef.current.visible = weight > 0.01;
    if (weight <= 0.01) return;

    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (matRef.current) {
      matRef.current.opacity = weight * 0.85;
    }
    if (redConeMatRef.current) {
      redConeMatRef.current.opacity = weight * 0.085;
    }
    if (amberConeMatRef.current) {
      amberConeMatRef.current.opacity = weight * 0.07;
    }

    if (!reducedMotion) {
      const posAttr = geometry.getAttribute("position") as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        arr[i3 + 1] += speeds[i] * dt * 0.7;
        arr[i3] += Math.sin(t * 0.5 + phases[i]) * dt * 0.14;
        if (arr[i3 + 1] > 5.8) {
          arr[i3 + 1] = -5.8;
        }
      }
      posAttr.needsUpdate = true;

      if (pointsRef.current) {
        pointsRef.current.rotation.y = THREE.MathUtils.damp(
          pointsRef.current.rotation.y,
          state.pointer.x * 0.12,
          2.2,
          dt
        );
      }

      if (redConeRef.current) {
        redConeRef.current.rotation.z = -0.35 + Math.sin(t * 0.25) * 0.14;
      }
      if (amberConeRef.current) {
        amberConeRef.current.rotation.z = 0.42 + Math.cos(t * 0.22) * 0.12;
      }
    }
  });

  return (
    <group ref={groupRef}>
      {/* Volumetric sweeping crimson light beam */}
      <mesh
        ref={redConeRef}
        position={[-4.2, 2.2, -3.8]}
        rotation={[0.2, 0.1, -0.35]}
      >
        <coneGeometry args={[4.4, 15, 24, 1, true]} />
        <meshBasicMaterial
          ref={redConeMatRef}
          color="#E50914"
          transparent
          opacity={0.085}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Volumetric sweeping warm amber light beam */}
      <mesh
        ref={amberConeRef}
        position={[4.5, 2.5, -4.6]}
        rotation={[0.15, -0.12, 0.42]}
      >
        <coneGeometry args={[3.8, 14, 24, 1, true]} />
        <meshBasicMaterial
          ref={amberConeMatRef}
          color="#F59E0B"
          transparent
          opacity={0.07}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      <points ref={pointsRef} geometry={geometry}>
        <pointsMaterial
          ref={matRef}
          size={0.13}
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
