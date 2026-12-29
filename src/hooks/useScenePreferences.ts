import { useEffect, useState } from "react";
import { useMediaQuery } from "react-responsive";

const detectWebGLSupport = (): boolean => {
  if (typeof window === "undefined") return false;

  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2") ??
      canvas.getContext("webgl") ??
      canvas.getContext("experimental-webgl");
    if (!gl) return false;

    if ("getExtension" in gl && typeof gl.getExtension === "function") {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    }
    return true;
  } catch {
    return false;
  }
};

export interface ScenePreferences {
  isSmall: boolean;
  isMobile: boolean;
  isTablet: boolean;
  prefersReducedMotion: boolean;
  webglSupported: boolean;
  /** True when the device can comfortably render interactive 3D scenes. */
  canRender3D: boolean;
  dpr: [number, number];
}

export const useScenePreferences = (): ScenePreferences => {
  const isSmall = useMediaQuery({ maxWidth: 440 });
  const isMobile = useMediaQuery({ maxWidth: 768 });
  const isTablet = useMediaQuery({ minWidth: 768, maxWidth: 1024 });

  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  const [webglSupported] = useState<boolean>(() => detectWebGLSupport());

  useEffect(() => {
    if (typeof window === "undefined") return;

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => {
      mediaQuery.removeEventListener("change", handleChange);
    };
  }, []);

  const canRender3D = webglSupported && !isMobile;

  return {
    isSmall,
    isMobile,
    isTablet,
    prefersReducedMotion,
    webglSupported,
    canRender3D,
    dpr: prefersReducedMotion ? [1, 1] : [1, 1.5],
  };
};
