import { useEffect, useState } from "react";
import { DefaultLoadingManager } from "three";

type ProgressListener = (progress: number) => void;

const listeners = new Set<ProgressListener>();
let managerPatched = false;
let currentProgress = 0;
let lastLoadedBaseline = 0;
let notifyScheduled = false;

const notifyListeners = () => {
  if (notifyScheduled) return;
  notifyScheduled = true;

  queueMicrotask(() => {
    notifyScheduled = false;
    for (const listener of listeners) {
      listener(currentProgress);
    }
  });
};

const ensureLoadingManagerPatched = () => {
  if (managerPatched) return;
  managerPatched = true;

  const prevOnStart = DefaultLoadingManager.onStart;
  const prevOnProgress = DefaultLoadingManager.onProgress;
  const prevOnLoad = DefaultLoadingManager.onLoad;
  const prevOnError = DefaultLoadingManager.onError;

  DefaultLoadingManager.onStart = (url, itemsLoaded, itemsTotal) => {
    const denominator = itemsTotal - lastLoadedBaseline;
    currentProgress =
      denominator > 0
        ? Math.min(
            100,
            Math.max(0, ((itemsLoaded - lastLoadedBaseline) / denominator) * 100)
          )
        : 0;
    notifyListeners();
    prevOnStart?.(url, itemsLoaded, itemsTotal);
  };

  DefaultLoadingManager.onProgress = (url, itemsLoaded, itemsTotal) => {
    const denominator = itemsTotal - lastLoadedBaseline;
    if (itemsLoaded === itemsTotal) {
      lastLoadedBaseline = itemsTotal;
      currentProgress = 100;
    } else if (denominator > 0) {
      currentProgress = Math.min(
        100,
        Math.max(0, ((itemsLoaded - lastLoadedBaseline) / denominator) * 100)
      );
    }
    notifyListeners();
    prevOnProgress?.(url, itemsLoaded, itemsTotal);
  };

  DefaultLoadingManager.onLoad = () => {
    currentProgress = 100;
    notifyListeners();
    prevOnLoad?.();
  };

  DefaultLoadingManager.onError = (url) => {
    notifyListeners();
    prevOnError?.(url);
  };
};

interface CanvasLoaderProps {
  onLoadingChange?: (loading: boolean) => void;
}

export const CanvasLoader = ({ onLoadingChange }: CanvasLoaderProps) => {
  useEffect(() => {
    onLoadingChange?.(true);

    return () => {
      onLoadingChange?.(false);
    };
  }, [onLoadingChange]);

  return null;
};

interface CanvasLoaderOverlayProps {
  visible: boolean;
}

export const CanvasLoaderOverlay = ({ visible }: CanvasLoaderOverlayProps) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!visible) return;

    ensureLoadingManagerPatched();

    const handleProgress: ProgressListener = (nextProgress) => {
      setProgress(nextProgress);
    };

    listeners.add(handleProgress);
    return () => {
      listeners.delete(handleProgress);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center"
      role="status"
      aria-live="polite"
    >
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-white/25 border-t-white" />
      <p className="mt-4 text-sm font-extrabold text-[#f1f1f1]">
        {progress > 0 ? `${progress.toFixed(2)}%` : "Loading..."}
      </p>
    </div>
  );
};
