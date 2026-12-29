import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  OWNER_SESSION_KEY,
  OWNER_UNLOCK_HASH,
  verifyOwnerPasscode,
} from "../config/ownerGate";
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

interface PortfolioContextValue {
  data: PortfolioData;
  activeChapters: readonly ChapterPreset[];
  syncedNavLinks: readonly NavLinkItem[];
  hasLocalChanges: boolean;
  isOwnerUnlocked: boolean;
  isUnlockPromptOpen: boolean;
  isEditorOpen: boolean;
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

  const closeUnlockPrompt = useCallback(() => {
    setIsUnlockPromptOpen(false);
  }, []);

  const closeEditor = useCallback(() => {
    setIsEditorOpen(false);
  }, []);

  const triggerGate = useCallback(() => {
    if (readSessionUnlocked()) {
      setIsOwnerUnlocked(true);
      setIsEditorOpen((prev) => !prev);
      setIsUnlockPromptOpen(false);
    } else {
      setIsOwnerUnlocked(false);
      setIsEditorOpen(false);
      setIsUnlockPromptOpen(true);
    }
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
    setIsOwnerUnlocked(false);
    setIsUnlockPromptOpen(false);
    setIsEditorOpen(false);
  }, []);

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
    setData(defaultPortfolioData);
    setHasLocalChanges(false);
  }, []);

  // Hidden owner triggers ONLY: Ctrl+Shift+E (Cmd+Shift+E) or #studio-unlock
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.shiftKey &&
        event.key.toLowerCase() === "e"
      ) {
        event.preventDefault();
        triggerGate();
      }
    };

    const handleHashCheck = () => {
      if (window.location.hash === OWNER_UNLOCK_HASH) {
        window.history.replaceState(
          null,
          "",
          `${window.location.pathname}${window.location.search}`
        );
        if (readSessionUnlocked()) {
          setIsOwnerUnlocked(true);
          setIsEditorOpen(true);
          setIsUnlockPromptOpen(false);
        } else {
          setIsUnlockPromptOpen(true);
        }
      }
    };

    handleHashCheck();
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("hashchange", handleHashCheck);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("hashchange", handleHashCheck);
    };
  }, [triggerGate]);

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
