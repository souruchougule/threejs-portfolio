import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { usePortfolio } from "../context/PortfolioContext";
import { LiveEditModal } from "./LiveEditModal";

/**
 * Renders zero edit-related DOM nodes for normal visitors.
 * Only mounts the passcode unlock prompt when triggered via the hidden gesture
 * on the navbar brand wordmark (5 rapid clicks in 2s or 2s press-and-hold),
 * and only mounts LiveEditModal after the SHA-256 passcode check succeeds for
 * the current browser tab session.
 */
export const OwnerGate = () => {
  const {
    isOwnerUnlocked,
    isUnlockPromptOpen,
    isEditorOpen,
    closeUnlockPrompt,
    unlockOwner,
  } = usePortfolio();

  const [passcode, setPasscode] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isChecking, setIsChecking] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const openedAtRef = useRef<number>(0);

  useEffect(() => {
    if (!isUnlockPromptOpen) return;
    openedAtRef.current = Date.now();

    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 60);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setPasscode("");
        setErrorMsg("");
        closeUnlockPrompt();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isUnlockPromptOpen, closeUnlockPrompt]);

  const handleClosePrompt = () => {
    setPasscode("");
    setErrorMsg("");
    closeUnlockPrompt();
  };

  const handleBackdropClick = () => {
    if (Date.now() - openedAtRef.current < 350) return;
    handleClosePrompt();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!passcode.trim()) {
      setErrorMsg("Enter your passcode.");
      return;
    }

    setIsChecking(true);
    setErrorMsg("");
    const ok = await unlockOwner(passcode);
    setIsChecking(false);

    if (ok) {
      setPasscode("");
      setErrorMsg("");
    } else {
      setErrorMsg("Invalid passcode.");
      inputRef.current?.select();
    }
  };

  if (isOwnerUnlocked) {
    return isEditorOpen ? <LiveEditModal /> : null;
  }

  if (!isUnlockPromptOpen) {
    return null;
  }

  return (
    <AnimatePresence>
      <motion.div
        key="owner-unlock-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
        onClick={handleBackdropClick}
        className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-labelledby="owner-gate-title"
        data-lenis-prevent
      >
        <motion.form
          key="owner-unlock-form"
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          onClick={(event) => event.stopPropagation()}
          onSubmit={(event) => {
            void handleSubmit(event);
          }}
          className="w-full max-w-sm space-y-5 rounded-2xl border border-white/12 bg-[#0b0b12] p-6 shadow-[0_24px_80px_rgba(0,0,0,0.9)]"
        >
          <div className="space-y-1">
            <h2
              id="owner-gate-title"
              className="font-display text-lg font-bold text-white"
            >
              Owner Access
            </h2>
            <p className="text-xs leading-relaxed text-white-500">
              Enter your passcode to unlock the session editor. Unlocks are
              stored for this tab session only.
            </p>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="owner-passcode-input"
              className="block text-xs font-medium text-white-600"
            >
              Passcode
            </label>
            <input
              ref={inputRef}
              id="owner-passcode-input"
              type="password"
              autoComplete="current-password"
              value={passcode}
              onChange={(event) => {
                setPasscode(event.target.value);
                if (errorMsg) setErrorMsg("");
              }}
              placeholder="••••••••"
              className="w-full rounded-lg border border-white/12 bg-[#07070b] px-3.5 py-2.5 text-sm text-white placeholder:text-white-500 focus:border-[#E50914] focus:outline-none"
            />
            {errorMsg && (
              <p role="alert" className="text-xs text-[#ff6b72]">
                {errorMsg}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={handleClosePrompt}
              className="rounded-lg border border-white/12 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-white-700 transition-colors hover:border-white/30 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isChecking}
              className="rounded-lg bg-linear-to-r from-[#E50914] to-[#F59E0B] px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {isChecking ? "Checking…" : "Unlock"}
            </button>
          </div>
        </motion.form>
      </motion.div>
    </AnimatePresence>
  );
};
