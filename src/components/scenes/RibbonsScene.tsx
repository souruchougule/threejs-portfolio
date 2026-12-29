import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

interface RibbonsSceneProps {
  weight: number;
  reducedMotion: boolean;
  isLowDetail: boolean;
}

/**
 * Story Video Background: Soft animated depth-of-field light ribbons
 * drifting smoothly in crimson and warm gold.
 */
export const RibbonsScene = ({
  weight,
  reducedMotion,
  isLowDetail,
}: RibbonsSceneProps) => {
  const groupRef = useRef<THREE.Group>(null);
  const matRefs = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const meshRefs = useRef<(THREE.Mesh | null)[]>([]);

  const ribbons = useMemo(() => {
    const configs = [
      { color: "#E50914", yOffset: 1.5, zOffset: -3.2, amp: 1.2, freq: 0.55, radius: 0.22 },
      { color: "#F59E0B", yOffset: -0.6, zOffset: -4.2, amp: 1.4, freq: 0.42, radius: 0.16 },
      { color: "#B91C1C", yOffset: -2.1, zOffset: -2.6, amp: 0.9, freq: 0.65, radius: 0.28 },
    ];
    const tubularSegments = isLowDetail ? 40 : 72;

    return configs.map((cfg, idx) => {
      const points: THREE.Vector3[] = [];
      for (let i = 0; i <= 10; i++) {
        const x = (i / 10 - 0.5) * 20;
        const y =
          cfg.yOffset + Math.sin(x * cfg.freq + idx * 1.4) * cfg.amp;
        const z =
          cfg.zOffset + Math.cos(x * 0.35 + idx * 0.9) * 1.1;
        points.push(new THREE.Vector3(x, y, z));
      }
      const curve = new THREE.CatmullRomCurve3(points);
      const geometry = new THREE.TubeGeometry(curve, tubularSegments, cfg.radius, 8, false);
      return { geometry, color: cfg.color, idx };
    });
  }, [isLowDetail]);

  useEffect(() => {
    return () => {
      ribbons.forEach((r) => r.geometry.dispose());
    };
  }, [ribbons]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    groupRef.current.visible = weight > 0.01;
    if (weight <= 0.01) return;

    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    ribbons.forEach((_r, i) => {
      const mat = matRefs.current[i];
      if (mat) {
        mat.opacity = weight * (i === 1 ? 0.16 : 0.14);
      }
      const mesh = meshRefs.current[i];
      if (mesh && !reducedMotion) {
        mesh.position.y = Math.sin(t * (0.28 + i * 0.08) + i) * 0.45;
        mesh.rotation.z = Math.cos(t * 0.18 + i) * 0.04;
      }
    });

    if (!reducedMotion) {
      groupRef.current.rotation.y = THREE.MathUtils.damp(
        groupRef.current.rotation.y,
        state.pointer.x * 0.08,
        2.0,
        dt
      );
    }
  });

  return (
    <group ref={groupRef}>
      {ribbons.map((ribbon, idx) => (
        <mesh
          key={ribbon.idx}
          ref={(el) => {
            meshRefs.current[idx] = el;
          }}
          geometry={ribbon.geometry}
        >
          <meshBasicMaterial
            ref={(el) => {
              matRefs.current[idx] = el;
            }}
            color={ribbon.color}
            transparent
            opacity={0.14}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ))}
    </group>
  );
};
