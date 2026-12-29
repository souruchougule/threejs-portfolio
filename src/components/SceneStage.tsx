import { Environment, Lightformer, MeshDistortMaterial } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  useEffect,
  useMemo,
  useRef,
  type ComponentRef,
  type MutableRefObject,
} from "react";
import * as THREE from "three";

import { CHAPTER_PRESETS } from "../data/chapters";

interface SceneStageProps {
  sceneIndexRef: MutableRefObject<number>;
  prefersReducedMotion: boolean;
  isMobile: boolean;
  dpr: [number, number];
}

const isSoftwareWebGL = (): boolean => {
  if (typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    if (!gl) return true;
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = ext
      ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))
      : String(gl.getParameter(gl.RENDERER));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(renderer);
  } catch {
    return true;
  }
};

const seededRandom = (seed: number): number => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453123;
  return x - Math.floor(x);
};

const createGlowSpriteTexture = (): THREE.CanvasTexture => {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const gradient = ctx.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2
    );
    gradient.addColorStop(0, "rgba(255, 255, 255, 1)");
    gradient.addColorStop(0.28, "rgba(255, 255, 255, 0.72)");
    gradient.addColorStop(0.65, "rgba(255, 255, 255, 0.16)");
    gradient.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
};

// Pre-allocated math helpers outside render loop (zero per-frame GC)
const _camTarget = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();
const _currentLook = new THREE.Vector3(0, 0, 0);
const _primaryColor = new THREE.Color("#06B6D4");
const _secondaryColor = new THREE.Color("#8B5CF6");
const _targetPrimary = new THREE.Color();
const _targetSecondary = new THREE.Color();

interface StageWorldProps {
  sceneIndexRef: MutableRefObject<number>;
  prefersReducedMotion: boolean;
  isLowDetail: boolean;
  particleCount: number;
}

const StageWorld = ({
  sceneIndexRef,
  prefersReducedMotion,
  isLowDetail,
  particleCount,
}: StageWorldProps) => {
  const { camera } = useThree();

  const keyLightRef = useRef<THREE.PointLight>(null);
  const fillLightRef = useRef<THREE.PointLight>(null);
  const fogRef = useRef<THREE.FogExp2>(null);

  const coreGroupRef = useRef<THREE.Group>(null);
  const torusKnotRef = useRef<THREE.Mesh>(null);
  const wireframeRef = useRef<THREE.Mesh>(null);
  const glassShellRef = useRef<THREE.Mesh>(null);

  const ringsGroupRef = useRef<THREE.Group>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const ringCRef = useRef<THREE.Mesh>(null);

  const horizonGroupRef = useRef<THREE.Group>(null);
  const horizonRingMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const horizonLineMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const knotMatRef = useRef<ComponentRef<typeof MeshDistortMaterial>>(null);
  const wireMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const ringAMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const ringBMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const pointsRef = useRef<THREE.Points>(null);

  // Smooth morph state stored in ref (no React re-renders)
  const morphState = useRef({
    core: 1.0,
    rings: 0.72,
    wave: 0.0,
    arc: 0.0,
    horizon: 0.0,
  });

  // Pre-compute particle base positions for Sphere, Wave, and Orbital Arc formations
  const {
    geometry,
    spriteTexture,
    spherePositions,
    wavePositions,
    arcPositions,
    horizonPositions,
  } = useMemo(() => {
    const positions = new Float32Array(particleCount * 3);
    const sphere = new Float32Array(particleCount * 3);
    const wave = new Float32Array(particleCount * 3);
    const arc = new Float32Array(particleCount * 3);
    const horizon = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    const cyan = new THREE.Color("#06B6D4");
    const violet = new THREE.Color("#8B5CF6");
    const ice = new THREE.Color("#E2E8F0");
    const temp = new THREE.Color();

    const cols = Math.ceil(Math.sqrt(particleCount * 1.6));
    const rows = Math.ceil(particleCount / cols);

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;

      // 1) Constellation Sphere (Hero / About)
      const r = 3.6 + seededRandom(i * 3.1 + 1) * 12;
      const theta = seededRandom(i * 5.7 + 2) * Math.PI * 2;
      const phi = Math.acos(2 * seededRandom(i * 7.3 + 3) - 1);
      sphere[i3] = r * Math.sin(phi) * Math.cos(theta);
      sphere[i3 + 1] = r * Math.cos(phi) * 0.65;
      sphere[i3 + 2] = r * Math.sin(phi) * Math.sin(theta) - 2.2;

      // 2) Flowing Data Wave Plane (Projects)
      const col = i % cols;
      const row = Math.floor(i / cols);
      wave[i3] = (col / cols - 0.5) * 20;
      wave[i3 + 1] = -2.1 + (seededRandom(i * 9.1 + 5) - 0.5) * 0.35;
      wave[i3 + 2] = (row / rows - 0.5) * 14 - 1.5;

      // 3) Sweeping Orbital Arc (Experience)
      const angle = (i / particleCount) * Math.PI * 2;
      const bandRadius = 6.2 + (seededRandom(i * 4.3 + 6) - 0.5) * 3.8;
      arc[i3] = Math.cos(angle) * bandRadius;
      arc[i3 + 1] =
        Math.sin(angle * 2) * 1.4 + (seededRandom(i * 2.7 + 7) - 0.5) * 1.8;
      arc[i3 + 2] = Math.sin(angle) * bandRadius - 2;

      // 4) Minimal Calm Horizon (Contact)
      horizon[i3] = (seededRandom(i * 8.1 + 8) - 0.5) * 24;
      horizon[i3 + 1] = -1.7 + (seededRandom(i * 6.3 + 9) - 0.5) * 2.6;
      horizon[i3 + 2] = -4 - seededRandom(i * 3.9 + 10) * 10;

      // Initial positions = sphere
      positions[i3] = sphere[i3];
      positions[i3 + 1] = sphere[i3 + 1];
      positions[i3 + 2] = sphere[i3 + 2];

      const mix = seededRandom(i * 11.9 + 4);
      if (mix < 0.42) temp.copy(cyan);
      else if (mix < 0.8) temp.copy(violet);
      else temp.copy(ice);

      colors[i3] = temp.r;
      colors[i3 + 1] = temp.g;
      colors[i3 + 2] = temp.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    return {
      geometry: geo,
      spriteTexture: createGlowSpriteTexture(),
      spherePositions: sphere,
      wavePositions: wave,
      arcPositions: arc,
      horizonPositions: horizon,
    };
  }, [particleCount]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      spriteTexture.dispose();
    };
  }, [geometry, spriteTexture]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const elapsed = state.clock.elapsedTime;
    const presetIdx = Math.max(
      0,
      Math.min(CHAPTER_PRESETS.length - 1, sceneIndexRef.current)
    );
    const preset = CHAPTER_PRESETS[presetIdx];
    const smoothSpeed = prefersReducedMotion ? 10 : 2.6;
    const alpha = 1 - Math.exp(-smoothSpeed * dt);

    // 1. Lerp morph weights
    const m = morphState.current;
    m.core = THREE.MathUtils.lerp(m.core, preset.morph.core, alpha);
    m.rings = THREE.MathUtils.lerp(m.rings, preset.morph.rings, alpha);
    m.wave = THREE.MathUtils.lerp(m.wave, preset.morph.wave, alpha);
    m.arc = THREE.MathUtils.lerp(m.arc, preset.morph.arc, alpha);
    m.horizon = THREE.MathUtils.lerp(m.horizon, preset.morph.horizon, alpha);

    // 2. Smooth camera position & lookAt target with subtle mouse parallax
    const parallaxScale = prefersReducedMotion || isLowDetail ? 0 : 1;
    _camTarget.set(
      preset.position[0] + state.pointer.x * 0.75 * parallaxScale,
      preset.position[1] + state.pointer.y * 0.45 * parallaxScale,
      preset.position[2]
    );
    _lookTarget.set(
      preset.lookAt[0] + state.pointer.x * 0.25 * parallaxScale,
      preset.lookAt[1] + state.pointer.y * 0.15 * parallaxScale,
      preset.lookAt[2]
    );

    camera.position.lerp(_camTarget, alpha);
    _currentLook.lerp(_lookTarget, alpha);
    camera.lookAt(_currentLook);

    // 3. Tint accent lights smoothly
    _targetPrimary.set(preset.primaryColor);
    _targetSecondary.set(preset.secondaryColor);
    _primaryColor.lerp(_targetPrimary, alpha);
    _secondaryColor.lerp(_targetSecondary, alpha);

    if (keyLightRef.current) {
      keyLightRef.current.color.copy(_primaryColor);
    }
    if (fillLightRef.current) {
      fillLightRef.current.color.copy(_secondaryColor);
    }
    if (fogRef.current) {
      fogRef.current.density = THREE.MathUtils.lerp(
        fogRef.current.density,
        preset.fogDensity,
        alpha
      );
    }

    // 4. Morph centerpiece (core icosahedron + torus knot)
    if (coreGroupRef.current) {
      const targetScale = 0.01 + m.core * 1.0;
      coreGroupRef.current.scale.setScalar(targetScale);
      coreGroupRef.current.visible = m.core > 0.025;
      if (!prefersReducedMotion) {
        coreGroupRef.current.rotation.y = elapsed * 0.16;
        coreGroupRef.current.position.y = Math.sin(elapsed * 0.55) * 0.16;
      }
    }
    if (torusKnotRef.current && !prefersReducedMotion) {
      torusKnotRef.current.rotation.x = Math.sin(elapsed * 0.22) * 0.28;
      torusKnotRef.current.rotation.z = elapsed * 0.12;
    }
    if (wireframeRef.current && !prefersReducedMotion) {
      wireframeRef.current.rotation.y = -elapsed * 0.14;
      wireframeRef.current.rotation.x = elapsed * 0.09;
    }
    if (glassShellRef.current && !prefersReducedMotion) {
      glassShellRef.current.rotation.y = elapsed * 0.07;
    }
    if (knotMatRef.current) {
      knotMatRef.current.emissive.copy(_primaryColor);
      knotMatRef.current.emissiveIntensity = 0.28 + m.core * 0.28;
    }
    if (wireMatRef.current) {
      wireMatRef.current.color.copy(_secondaryColor);
      wireMatRef.current.emissive.copy(_secondaryColor);
      wireMatRef.current.opacity = 0.05 + m.core * 0.42;
    }

    // 5. Morph orbital rings (expand wide for Skills/About/Experience, flatten for Contact)
    if (ringsGroupRef.current) {
      const ringScale = 0.72 + m.rings * 0.46 + m.arc * 0.45;
      ringsGroupRef.current.scale.setScalar(ringScale);
      ringsGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        ringsGroupRef.current.rotation.x,
        m.horizon * (Math.PI / 2 - 0.18),
        alpha
      );
      if (!prefersReducedMotion) {
        ringsGroupRef.current.rotation.y = elapsed * (0.06 + m.arc * 0.09);
      }
    }
    if (ringARef.current && !prefersReducedMotion) {
      ringARef.current.rotation.z = elapsed * (0.24 + m.rings * 0.16);
    }
    if (ringBRef.current && !prefersReducedMotion) {
      ringBRef.current.rotation.z = -elapsed * (0.19 + m.arc * 0.12);
    }
    if (ringCRef.current && !prefersReducedMotion) {
      ringCRef.current.rotation.y = elapsed * 0.14;
    }
    if (ringAMatRef.current) {
      ringAMatRef.current.color.copy(_primaryColor);
      ringAMatRef.current.emissive.copy(_primaryColor);
      ringAMatRef.current.opacity = 0.18 + m.rings * 0.72;
    }
    if (ringBMatRef.current) {
      ringBMatRef.current.color.copy(_secondaryColor);
      ringBMatRef.current.emissive.copy(_secondaryColor);
      ringBMatRef.current.opacity = 0.15 + m.rings * 0.68;
    }

    // 6. Calm Horizon Ribbon (Contact chapter)
    if (horizonGroupRef.current) {
      horizonGroupRef.current.visible = m.horizon > 0.03;
    }
    if (horizonRingMatRef.current) {
      horizonRingMatRef.current.color.copy(_primaryColor);
      horizonRingMatRef.current.opacity = m.horizon * 0.52;
    }
    if (horizonLineMatRef.current) {
      horizonLineMatRef.current.color.copy(_secondaryColor);
      horizonLineMatRef.current.opacity = m.horizon * 0.35;
    }

    // 7. Morph particle positions smoothly between Sphere / Wave / Orbital Arc / Horizon
    const posAttr = geometry.getAttribute("position") as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    const totalW =
      Math.max(0.001, (1 - m.wave - m.arc - m.horizon) > 0 ? 1 - m.wave - m.arc - m.horizon : 0) +
      m.wave +
      m.arc +
      m.horizon;
    const wSphere =
      Math.max(0, 1 - m.wave - m.arc - m.horizon) / Math.max(0.001, totalW);
    const wWave = m.wave / Math.max(0.001, totalW);
    const wArc = m.arc / Math.max(0.001, totalW);
    const wHorizon = m.horizon / Math.max(0.001, totalW);

    const waveAmp = prefersReducedMotion ? 0 : 0.75 * wWave;

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      const wx = wavePositions[i3];
      const wz = wavePositions[i3 + 2];
      const ripple =
        waveAmp > 0.01
          ? Math.sin(wx * 0.45 + elapsed * 1.15) *
            Math.cos(wz * 0.4 + elapsed * 0.85) *
            waveAmp
          : 0;

      const tx =
        spherePositions[i3] * wSphere +
        wx * wWave +
        arcPositions[i3] * wArc +
        horizonPositions[i3] * wHorizon;
      const ty =
        spherePositions[i3 + 1] * wSphere +
        (wavePositions[i3 + 1] + ripple) * wWave +
        arcPositions[i3 + 1] * wArc +
        horizonPositions[i3 + 1] * wHorizon;
      const tz =
        spherePositions[i3 + 2] * wSphere +
        wz * wWave +
        arcPositions[i3 + 2] * wArc +
        horizonPositions[i3 + 2] * wHorizon;

      arr[i3] += (tx - arr[i3]) * alpha;
      arr[i3 + 1] += (ty - arr[i3 + 1]) * alpha;
      arr[i3 + 2] += (tz - arr[i3 + 2]) * alpha;
    }
    posAttr.needsUpdate = true;

    if (pointsRef.current && !prefersReducedMotion) {
      pointsRef.current.rotation.y =
        elapsed * (0.018 + wArc * 0.04) * (1 - wWave * 0.85) +
        state.pointer.x * 0.1 * parallaxScale;
    }
  });

  const detail = isLowDetail ? 2 : 4;
  const ringSegments = isLowDetail ? 64 : 112;

  return (
    <>
      <color attach="background" args={["#050508"]} />
      <fogExp2 ref={fogRef} attach="fog" args={["#050508", 0.04]} />

      {/* Zero-network procedural environment reflections */}
      <Environment resolution={128} frames={1}>
        <Lightformer
          form="ring"
          intensity={2.4}
          position={[0, 6, 4]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={12}
          color="#06B6D4"
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          position={[-6, 2, 3]}
          rotation={[0, Math.PI / 2.5, 0]}
          scale={[10, 6, 1]}
          color="#8B5CF6"
        />
        <Lightformer
          form="circle"
          intensity={1.5}
          position={[6, -3, 2]}
          scale={8}
          color="#E2E8F0"
        />
      </Environment>

      {/* Dynamic Chapter-Tinted Lighting Rig */}
      <hemisphereLight args={["#93c5fd", "#111126", 0.5]} />
      <pointLight
        ref={keyLightRef}
        position={[5.5, 4, 4.5]}
        intensity={48}
        distance={26}
        color="#06B6D4"
      />
      <pointLight
        ref={fillLightRef}
        position={[-5.5, -3, 3.5]}
        intensity={42}
        distance={26}
        color="#8B5CF6"
      />
      <directionalLight position={[0, 6, 5]} intensity={0.85} color="#E2E8F0" />

      {/* Layer 1: Distorted Torus-Knot + Glassmorphic Icosahedron Core */}
      <group ref={coreGroupRef}>
        <mesh ref={torusKnotRef} scale={0.78}>
          <torusKnotGeometry
            args={[1, 0.27, isLowDetail ? 80 : 144, isLowDetail ? 12 : 22]}
          />
          <MeshDistortMaterial
            ref={knotMatRef}
            color="#0B1220"
            emissive="#06B6D4"
            emissiveIntensity={0.45}
            roughness={0.14}
            metalness={0.88}
            distort={prefersReducedMotion ? 0 : 0.2}
            speed={prefersReducedMotion ? 0 : 1.6}
            envMapIntensity={1.6}
          />
        </mesh>

        <mesh ref={glassShellRef} scale={1.82}>
          <icosahedronGeometry args={[1, detail]} />
          <MeshDistortMaterial
            color="#a5f3fc"
            roughness={0.08}
            metalness={0.15}
            transparent
            opacity={0.14}
            distort={prefersReducedMotion ? 0 : 0.14}
            speed={prefersReducedMotion ? 0 : 1.1}
            envMapIntensity={1.8}
            depthWrite={false}
          />
        </mesh>

        <mesh ref={wireframeRef} scale={1.9}>
          <icosahedronGeometry args={[1, 1]} />
          <meshStandardMaterial
            ref={wireMatRef}
            color="#8B5CF6"
            emissive="#8B5CF6"
            emissiveIntensity={0.55}
            wireframe
            transparent
            opacity={0.42}
          />
        </mesh>
      </group>

      {/* Layer 2: Morphing Orbital Rings */}
      <group ref={ringsGroupRef}>
        <mesh ref={ringARef} rotation={[Math.PI / 2.35, 0.35, 0]}>
          <torusGeometry args={[2.75, 0.018, 12, ringSegments]} />
          <meshStandardMaterial
            ref={ringAMatRef}
            color="#06B6D4"
            emissive="#06B6D4"
            emissiveIntensity={1.45}
            roughness={0.2}
            metalness={0.9}
            transparent
            opacity={0.9}
          />
        </mesh>

        <mesh ref={ringBRef} rotation={[Math.PI / 1.75, -0.55, 0.25]}>
          <torusGeometry args={[3.25, 0.014, 12, ringSegments]} />
          <meshStandardMaterial
            ref={ringBMatRef}
            color="#8B5CF6"
            emissive="#8B5CF6"
            emissiveIntensity={1.35}
            roughness={0.2}
            metalness={0.9}
            transparent
            opacity={0.82}
          />
        </mesh>

        <mesh ref={ringCRef} rotation={[Math.PI / 3.2, 0.9, 0.4]}>
          <torusGeometry args={[3.8, 0.009, 8, ringSegments]} />
          <meshStandardMaterial
            color="#60A5FA"
            emissive="#60A5FA"
            emissiveIntensity={0.7}
            transparent
            opacity={0.42}
          />
        </mesh>
      </group>

      {/* Layer 3: Calm Minimal Horizon (Contact Chapter) */}
      <group ref={horizonGroupRef} position={[0, -1.65, -2.5]} visible={false}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.8, 10.5, 96]} />
          <meshBasicMaterial
            ref={horizonRingMatRef}
            color="#06B6D4"
            transparent
            opacity={0}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <torusGeometry args={[5.8, 0.022, 12, 128]} />
          <meshBasicMaterial
            ref={horizonLineMatRef}
            color="#8B5CF6"
            transparent
            opacity={0}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Layer 4: Morphing Particle Field (Constellation <-> Wave <-> Arc <-> Horizon) */}
      <points ref={pointsRef} geometry={geometry}>
        <pointsMaterial
          size={0.115}
          map={spriteTexture}
          vertexColors
          transparent
          opacity={0.85}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          sizeAttenuation
        />
      </points>
    </>
  );
};

export const SceneStage = ({
  sceneIndexRef,
  prefersReducedMotion,
  isMobile,
  dpr,
}: SceneStageProps) => {
  const softwareGl = useMemo(() => isSoftwareWebGL(), []);
  const isLowDetail = isMobile || softwareGl;
  const particleCount = isMobile ? 650 : softwareGl ? 1500 : 1850;
  const effectiveDpr: [number, number] = isLowDetail ? [1, 1] : dpr;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 bg-[#050508]"
      aria-hidden="true"
    >
      <Canvas
        className="size-full"
        dpr={effectiveDpr}
        camera={{ position: [0, 0.25, 8.2], fov: 46, near: 0.1, far: 70 }}
        gl={{
          antialias: !softwareGl,
          alpha: false,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.15,
        }}
      >
        <StageWorld
          sceneIndexRef={sceneIndexRef}
          prefersReducedMotion={prefersReducedMotion}
          isLowDetail={isLowDetail}
          particleCount={particleCount}
        />
      </Canvas>
    </div>
  );
};
