import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { OWNER_SESSION_KEY, verifyOwnerPasscode } from "../config/ownerGate";
import type { ChapterPreset } from "../data/chapters";
import {
  portfolioData as defaultPortfolioData,
  type NavLinkItem,
  type PortfolioData,
} from "../data/portfolioData";
import {
  buildActiveChapterPresets,
  buildSyncedNavLinks,
  loadPortfolioData,
  PORTFOLIO_STORAGE_KEY,
} from "../lib/portfolioEditor";

function readSessionUnlocked(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.sessionStorage.getItem(OWNER_SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

export interface LocalIntroVideoPreview {
  readonly url: string;
  readonly fileName: string;
}

interface PortfolioContextValue {
  data: PortfolioData;
  activeChapters: readonly ChapterPreset[];
  syncedNavLinks: readonly NavLinkItem[];
  hasLocalChanges: boolean;
  isOwnerUnlocked: boolean;
  isUnlockPromptOpen: boolean;
  isEditorOpen: boolean;
  localIntroVideoPreview: LocalIntroVideoPreview | null;
  setLocalIntroVideoFile: (file: File | null) => void;
  clearLocalIntroVideoPreview: () => void;
  triggerGate: () => void;
  openEditor: () => void;
  closeUnlockPrompt: () => void;
  unlockOwner: (passcode: string) => Promise<boolean>;
  lockOwner: () => void;
  closeEditor: () => void;
  updateData: (updater: (prev: PortfolioData) => PortfolioData) => void;
  resetData: () => void;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export const PortfolioProvider = ({ children }: { children: ReactNode }) => {
  const [initialState] = useState(() => loadPortfolioData(defaultPortfolioData));
  const [data, setData] = useState<PortfolioData>(initialState.data);
  const [hasLocalChanges, setHasLocalChanges] = useState<boolean>(
    initialState.hasLocalChanges
  );
  const [isOwnerUnlocked, setIsOwnerUnlocked] = useState<boolean>(() =>
    readSessionUnlocked()
  );
  const [isUnlockPromptOpen, setIsUnlockPromptOpen] = useState(false);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [localIntroVideoPreview, setLocalIntroVideoPreview] =
    useState<LocalIntroVideoPreview | null>(null);
  const localVideoUrlRef = useRef<string | null>(null);

  const revokeLocalVideoUrl = useCallback(() => {
    if (localVideoUrlRef.current) {
      URL.revokeObjectURL(localVideoUrlRef.current);
      localVideoUrlRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      if (localVideoUrlRef.current) {
        URL.revokeObjectURL(localVideoUrlRef.current);
        localVideoUrlRef.current = null;
      }
    };
  }, []);

  const clearLocalIntroVideoPreview = useCallback(() => {
    revokeLocalVideoUrl();
    setLocalIntroVideoPreview(null);
  }, [revokeLocalVideoUrl]);

  const setLocalIntroVideoFile = useCallback(
    (file: File | null) => {
      revokeLocalVideoUrl();
      if (!file) {
        setLocalIntroVideoPreview(null);
        return;
      }
      const nextUrl = URL.createObjectURL(file);
      localVideoUrlRef.current = nextUrl;
      setLocalIntroVideoPreview({ url: nextUrl, fileName: file.name });
    },
    [revokeLocalVideoUrl]
  );

  const closeUnlockPrompt = useCallback(() => {
    setIsUnlockPromptOpen(false);
  }, []);

  const closeEditor = useCallback(() => {
    setIsEditorOpen(false);
  }, []);

  const triggerGate = useCallback(() => {
    if (readSessionUnlocked()) {
      setIsOwnerUnlocked(true);
      setIsEditorOpen(true);
      setIsUnlockPromptOpen(false);
    } else {
      setIsOwnerUnlocked(false);
      setIsEditorOpen(false);
      setIsUnlockPromptOpen(true);
    }
  }, []);

  const openEditor = useCallback(() => {
    if (!readSessionUnlocked()) {
      setIsOwnerUnlocked(false);
      setIsEditorOpen(false);
      setIsUnlockPromptOpen(true);
      return;
    }
    setIsOwnerUnlocked(true);
    setIsUnlockPromptOpen(false);
    setIsEditorOpen(true);
  }, []);

  const unlockOwner = useCallback(async (passcode: string) => {
    const valid = await verifyOwnerPasscode(passcode);
    if (!valid) return false;

    try {
      window.sessionStorage.setItem(OWNER_SESSION_KEY, "1");
    } catch {
      // Ignore storage errors in restricted browsing contexts
    }
    setIsOwnerUnlocked(true);
    setIsUnlockPromptOpen(false);
    setIsEditorOpen(true);
    return true;
  }, []);

  const lockOwner = useCallback(() => {
    try {
      window.sessionStorage.removeItem(OWNER_SESSION_KEY);
    } catch {
      // Ignore storage errors
    }
    clearLocalIntroVideoPreview();
    setIsOwnerUnlocked(false);
    setIsUnlockPromptOpen(false);
    setIsEditorOpen(false);
  }, [clearLocalIntroVideoPreview]);

  const updateData = useCallback(
    (updater: (prev: PortfolioData) => PortfolioData) => {
      setData((prev) => {
        const nextRaw = updater(prev);
        const synced: PortfolioData = {
          ...nextRaw,
          navLinks: buildSyncedNavLinks(nextRaw.chapters),
        };
        try {
          window.localStorage.setItem(
            PORTFOLIO_STORAGE_KEY,
            JSON.stringify(synced)
          );
        } catch {
          // Ignore storage quota or private browsing errors
        }
        return synced;
      });
      setHasLocalChanges(true);
    },
    []
  );

  const resetData = useCallback(() => {
    try {
      window.localStorage.removeItem(PORTFOLIO_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    clearLocalIntroVideoPreview();
    setData(defaultPortfolioData);
    setHasLocalChanges(false);
  }, [clearLocalIntroVideoPreview]);

  const activeChapters = useMemo(
    () => buildActiveChapterPresets(data),
    [data]
  );

  const syncedNavLinks = useMemo(
    () => buildSyncedNavLinks(data.chapters),
    [data.chapters]
  );

  const value = useMemo<PortfolioContextValue>(
    () => ({
      data,
      activeChapters,
      syncedNavLinks,
      hasLocalChanges,
      isOwnerUnlocked,
      isUnlockPromptOpen,
      isEditorOpen,
      localIntroVideoPreview,
      setLocalIntroVideoFile,
      clearLocalIntroVideoPreview,
      triggerGate,
      openEditor,
      closeUnlockPrompt,
      unlockOwner,
      lockOwner,
      closeEditor,
      updateData,
      resetData,
    }),
    [
      data,
      activeChapters,
      syncedNavLinks,
      hasLocalChanges,
      isOwnerUnlocked,
      isUnlockPromptOpen,
      isEditorOpen,
      localIntroVideoPreview,
      setLocalIntroVideoFile,
      clearLocalIntroVideoPreview,
      triggerGate,
      openEditor,
      closeUnlockPrompt,
      unlockOwner,
      lockOwner,
      closeEditor,
      updateData,
      resetData,
    ]
  );

  return (
    <PortfolioContext.Provider value={value}>
      {children}
    </PortfolioContext.Provider>
  );
};

export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error("usePortfolio must be used inside a PortfolioProvider");
  }
  return ctx;
}
