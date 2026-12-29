import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";

import { seededRandom } from "./shared";

interface FloatingPlanesSceneProps {
  weight: number;
  scrollProgressRef: MutableRefObject<number>;
  reducedMotion: boolean;
  isLowDetail: boolean;
}

/**
 * Projects Background: Parallax floating glass & wireframe planes
 * drifting in opposing directions on scroll.
 */
export const FloatingPlanesScene = ({
  weight,
  scrollProgressRef,
  reducedMotion,
  isLowDetail,
}: FloatingPlanesSceneProps) => {
  const groupRef = useRef<THREE.Group>(null);
  const meshRefs = useRef<(THREE.Group | null)[]>([]);
  const glassMatRefs = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const wireMatRefs = useRef<(THREE.LineBasicMaterial | null)[]>([]);

  const planeCount = isLowDetail ? 7 : 12;

  const { planes, sharedGeo, sharedEdges } = useMemo(() => {
    const geo = new THREE.PlaneGeometry(1, 0.62);
    const edges = new THREE.EdgesGeometry(geo);
    const list = Array.from({ length: planeCount }, (_, i) => ({
      x: (seededRandom(i * 3.3 + 1) - 0.5) * 14,
      y: (seededRandom(i * 5.1 + 2) - 0.5) * 7.5,
      z: -2.2 - seededRandom(i * 7.7 + 3) * 6.5,
      scale: 1.3 + seededRandom(i * 2.1 + 4) * 1.9,
      rotY: (seededRandom(i * 4.5 + 5) - 0.5) * 0.65,
      rotX: (seededRandom(i * 6.1 + 6) - 0.5) * 0.35,
      dir: i % 2 === 0 ? 1 : -1,
      color: i % 2 === 0 ? "#E50914" : "#F59E0B",
      speed: 0.4 + seededRandom(i * 8.3 + 7) * 0.6,
    }));

    return { planes: list, sharedGeo: geo, sharedEdges: edges };
  }, [planeCount]);

  useEffect(() => {
    return () => {
      sharedGeo.dispose();
      sharedEdges.dispose();
    };
  }, [sharedGeo, sharedEdges]);

  useFrame((state) => {
    if (!groupRef.current) return;
    groupRef.current.visible = weight > 0.01;
    if (weight <= 0.01) return;

    const t = state.clock.elapsedTime;
    const scroll = scrollProgressRef.current;

    planes.forEach((p, i) => {
      const node = meshRefs.current[i];
      if (node) {
        const scrollShift = (scroll - 0.5) * 3.8 * p.dir;
        node.position.x = p.x + scrollShift;
        node.position.y =
          p.y + (reducedMotion ? 0 : Math.sin(t * p.speed * 0.5 + i) * 0.25);
        node.rotation.y =
          p.rotY + (reducedMotion ? 0 : Math.sin(t * 0.2 + i) * 0.08);
      }

      const glassMat = glassMatRefs.current[i];
      if (glassMat) {
        glassMat.opacity = weight * 0.045;
      }
      const wireMat = wireMatRefs.current[i];
      if (wireMat) {
        wireMat.opacity = weight * 0.35;
      }
    });
  });

  return (
    <group ref={groupRef}>
      {planes.map((plane, idx) => (
        <group
          key={idx}
          ref={(el) => {
            meshRefs.current[idx] = el;
          }}
          position={[plane.x, plane.y, plane.z]}
          rotation={[plane.rotX, plane.rotY, 0]}
          scale={plane.scale}
        >
          <mesh geometry={sharedGeo}>
            <meshBasicMaterial
              ref={(el) => {
                glassMatRefs.current[idx] = el;
              }}
              color={plane.color}
              transparent
              opacity={0.045}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
          <lineSegments geometry={sharedEdges}>
            <lineBasicMaterial
              ref={(el) => {
                wireMatRefs.current[idx] = el;
              }}
              color={plane.color}
              transparent
              opacity={0.35}
            />
          </lineSegments>
        </group>
      ))}
    </group>
  );
};
