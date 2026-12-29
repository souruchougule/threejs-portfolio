import { useEffect, useState } from "react";

/**
 * Tracks whether the browser tab is currently visible so WebGL scenes and
 * looping media can pause when hidden to save CPU and battery.
 */
export const useDocumentVisible = (): boolean => {
  const [isVisible, setIsVisible] = useState<boolean>(() => {
    if (typeof document === "undefined") return true;
    return !document.hidden;
  });

  useEffect(() => {
    if (typeof document === "undefined") return;

    const handleVisibilityChange = () => {
      setIsVisible(!document.hidden);
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  return isVisible;
};
