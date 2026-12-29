import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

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

interface PortfolioContextValue {
  data: PortfolioData;
  activeChapters: readonly ChapterPreset[];
  syncedNavLinks: readonly NavLinkItem[];
  hasLocalChanges: boolean;
  isEditorOpen: boolean;
  openEditor: () => void;
  closeEditor: () => void;
  toggleEditor: () => void;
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
  const [isEditorOpen, setIsEditorOpen] = useState(false);

  const openEditor = useCallback(() => setIsEditorOpen(true), []);
  const closeEditor = useCallback(() => setIsEditorOpen(false), []);
  const toggleEditor = useCallback(
    () => setIsEditorOpen((prev) => !prev),
    []
  );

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

  // Keyboard shortcut: Ctrl+Shift+E (or Cmd+Shift+E on macOS) opens/closes Live Edit Box
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.shiftKey &&
        event.key.toLowerCase() === "e"
      ) {
        event.preventDefault();
        setIsEditorOpen((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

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
      isEditorOpen,
      openEditor,
      closeEditor,
      toggleEditor,
      updateData,
      resetData,
    }),
    [
      data,
      activeChapters,
      syncedNavLinks,
      hasLocalChanges,
      isEditorOpen,
      openEditor,
      closeEditor,
      toggleEditor,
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
