import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import * as THREE from "three";

import {
  CHAPTER_PRESETS,
  TOTAL_SCENE_SLOTS,
  type ChapterPreset,
} from "../data/chapters";
import { useDocumentVisible } from "../hooks/useDocumentVisible";
import { EmberScene } from "./scenes/EmberScene";
import { FloatingPlanesScene } from "./scenes/FloatingPlanesScene";
import { HorizonStarsScene } from "./scenes/HorizonStarsScene";
import { OrbitalStreamScene } from "./scenes/OrbitalStreamScene";
import { RibbonsScene } from "./scenes/RibbonsScene";
import { createGlowSpriteTexture, isSoftwareWebGL } from "./scenes/shared";
import { TelemetryWaveScene } from "./scenes/TelemetryWaveScene";

interface CinemaStageProps {
  sceneIndexRef: MutableRefObject<number>;
  scrollProgressRef: MutableRefObject<number>;
  chapters?: readonly ChapterPreset[];
  prefersReducedMotion: boolean;
  isMobile: boolean;
  dpr: [number, number];
}

interface DirectorProps {
  sceneIndexRef: MutableRefObject<number>;
  scrollProgressRef: MutableRefObject<number>;
  chaptersRef: MutableRefObject<readonly ChapterPreset[]>;
  prefersReducedMotion: boolean;
  isLowDetail: boolean;
}

/**
 * Smoothly crossfades between the 6 modular per-section 3D scenes inside
 * a single WebGL context without triggering React re-renders.
 */
const CinemaDirector = ({
  sceneIndexRef,
  scrollProgressRef,
  chaptersRef,
  prefersReducedMotion,
  isLowDetail,
}: DirectorProps) => {
  const spriteTexture = useMemo(() => createGlowSpriteTexture(), []);
  const weightsRef = useRef<number[]>(
    Array.from({ length: TOTAL_SCENE_SLOTS }, (_, i) => (i === 0 ? 1 : 0))
  );

  useEffect(() => {
    return () => {
      spriteTexture.dispose();
    };
  }, [spriteTexture]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const activePresets = chaptersRef.current;
    const activeChapter = Math.max(
      0,
      Math.min(activePresets.length - 1, sceneIndexRef.current)
    );
    const activeSlot = activePresets[activeChapter]?.sceneSlot ?? 0;
    const alpha = 1 - Math.exp(-(prefersReducedMotion ? 12 : 3.2) * dt);

    const w = weightsRef.current;
    for (let i = 0; i < TOTAL_SCENE_SLOTS; i++) {
      const target = i === activeSlot ? 1 : 0;
      w[i] = THREE.MathUtils.lerp(w[i], target, alpha);
      if (Math.abs(w[i] - target) < 0.004) w[i] = target;
    }
  });

  // Render all 6 modular layers bound cleanly to a tiny mutable reader wrapper
  return (
    <SceneWeightsBridge
      weightsRef={weightsRef}
      scrollProgressRef={scrollProgressRef}
      prefersReducedMotion={prefersReducedMotion}
      spriteTexture={spriteTexture}
      isLowDetail={isLowDetail}
    />
  );
};

interface SceneWeightsBridgeProps {
  weightsRef: MutableRefObject<number[]>;
  scrollProgressRef: MutableRefObject<number>;
  prefersReducedMotion: boolean;
  spriteTexture: THREE.CanvasTexture;
  isLowDetail: boolean;
}

const SceneWeightsBridge = ({
  weightsRef,
  scrollProgressRef,
  prefersReducedMotion,
  spriteTexture,
  isLowDetail,
}: SceneWeightsBridgeProps) => {
  const [weights, setWeights] = useState<number[]>(() =>
    Array.from({ length: TOTAL_SCENE_SLOTS }, (_, i) => (i === 0 ? 1 : 0))
  );
  const lastSnapshot = useRef("");

  useFrame(() => {
    const snap = weightsRef.current.map((v) => v.toFixed(2)).join(",");
    if (snap !== lastSnapshot.current) {
      lastSnapshot.current = snap;
      setWeights([...weightsRef.current]);
    }
  });

  return (
    <>
      <color attach="background" args={["#07070B"]} />
      <fogExp2 attach="fog" args={["#07070B", 0.035]} />

      <EmberScene
        weight={weights[0] ?? 1}
        reducedMotion={prefersReducedMotion}
        spriteTexture={spriteTexture}
        isLowDetail={isLowDetail}
      />
      <RibbonsScene
        weight={weights[1] ?? 0}
        reducedMotion={prefersReducedMotion}
        isLowDetail={isLowDetail}
      />
      <TelemetryWaveScene
        weight={weights[2] ?? 0}
        reducedMotion={prefersReducedMotion}
        isLowDetail={isLowDetail}
      />
      <FloatingPlanesScene
        weight={weights[3] ?? 0}
        scrollProgressRef={scrollProgressRef}
        reducedMotion={prefersReducedMotion}
        isLowDetail={isLowDetail}
      />
      <OrbitalStreamScene
        weight={weights[4] ?? 0}
        reducedMotion={prefersReducedMotion}
        spriteTexture={spriteTexture}
        isLowDetail={isLowDetail}
      />
      <HorizonStarsScene
        weight={weights[5] ?? 0}
        reducedMotion={prefersReducedMotion}
        spriteTexture={spriteTexture}
        isLowDetail={isLowDetail}
      />
    </>
  );
};

export const CinemaStage = ({
  sceneIndexRef,
  scrollProgressRef,
  chapters = CHAPTER_PRESETS,
  prefersReducedMotion,
  isMobile,
  dpr,
}: CinemaStageProps) => {
  const softwareGl = useMemo(() => isSoftwareWebGL(), []);
  const isPageVisible = useDocumentVisible();
  const isLowDetail = isMobile || softwareGl;
  const cappedMaxDpr = Math.min(1.5, dpr[1]);
  const effectiveDpr: [number, number] = isLowDetail
    ? [1, Math.min(1.25, cappedMaxDpr)]
    : [1, cappedMaxDpr];
  const chaptersRef = useRef<readonly ChapterPreset[]>(chapters);

  useEffect(() => {
    chaptersRef.current = chapters;
  }, [chapters]);

  const frameloop: "always" | "demand" | "never" = !isPageVisible
    ? "never"
    : prefersReducedMotion
      ? "demand"
      : "always";

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 bg-[#07070B]"
      aria-hidden="true"
    >
      <Canvas
        className="size-full"
        dpr={effectiveDpr}
        frameloop={frameloop}
        camera={{ position: [0, 0, 7.5], fov: 48, near: 0.1, far: 60 }}
        gl={{
          antialias: !softwareGl,
          alpha: false,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.1,
        }}
      >
        <CinemaDirector
          sceneIndexRef={sceneIndexRef}
          scrollProgressRef={scrollProgressRef}
          chaptersRef={chaptersRef}
          prefersReducedMotion={prefersReducedMotion}
          isLowDetail={isLowDetail}
        />
      </Canvas>
    </div>
  );
};
