import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

interface TelemetryWaveSceneProps {
  weight: number;
  reducedMotion: boolean;
  isLowDetail: boolean;
}

/**
 * About & KPIs Background: Tilted 3D wireframe telemetry wave horizon
 * evoking precision operational analytics and live KPI surfaces.
 */
export const TelemetryWaveScene = ({
  weight,
  reducedMotion,
  isLowDetail,
}: TelemetryWaveSceneProps) => {
  const groupRef = useRef<THREE.Group>(null);
  const waveMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const accentMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const { geometry, baseZ, segments } = useMemo(() => {
    const seg = isLowDetail ? 26 : 44;
    const geo = new THREE.PlaneGeometry(24, 18, seg, seg);
    const pos = geo.getAttribute("position") as THREE.BufferAttribute;
    const initialZ = new Float32Array(pos.count);
    for (let i = 0; i < pos.count; i++) {
      initialZ[i] = pos.getZ(i);
    }
    return { geometry: geo, baseZ: initialZ, segments: seg };
  }, [isLowDetail]);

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

    if (waveMatRef.current) {
      waveMatRef.current.opacity = weight * 0.28;
    }
    if (accentMatRef.current) {
      accentMatRef.current.opacity = weight * 0.12;
    }

    if (!reducedMotion) {
      const pos = geometry.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        const wave =
          Math.sin(x * 0.42 + t * 0.85) * 0.65 +
          Math.cos(y * 0.5 + t * 0.65) * 0.45;
        pos.setZ(i, baseZ[i] + wave);
      }
      pos.needsUpdate = true;

      groupRef.current.rotation.z = THREE.MathUtils.damp(
        groupRef.current.rotation.z,
        state.pointer.x * 0.05,
        2.0,
        dt
      );
    }
  });

  return (
    <group
      ref={groupRef}
      position={[0, -2.1, -3.5]}
      rotation={[-Math.PI / 2.45, 0, 0]}
    >
      <mesh geometry={geometry}>
        <meshBasicMaterial
          ref={waveMatRef}
          color="#F59E0B"
          wireframe
          transparent
          opacity={0.28}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, 0, -0.4]}>
        <planeGeometry args={[24, 18, Math.floor(segments / 2), Math.floor(segments / 2)]} />
        <meshBasicMaterial
          ref={accentMatRef}
          color="#E50914"
          wireframe
          transparent
          opacity={0.12}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
};
