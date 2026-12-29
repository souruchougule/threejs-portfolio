import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from "react";

import { MagneticButton } from "../components/MagneticButton";
import { usePortfolio } from "../context/PortfolioContext";
import type { NavLinkItem } from "../data/portfolioData";
import {
  BRAND_TRIGGER_HOLD_MS,
  recordRapidClick,
} from "../lib/brandTrigger";
import { cn } from "../lib/utils";

interface NavItemsProps {
  links: readonly NavLinkItem[];
  onNavigate: () => void;
  compact?: boolean;
}

const NavItems = ({ links, onNavigate, compact = false }: NavItemsProps) => (
  <ul className={cn("nav-ul", compact && "lg:gap-3.5 xl:gap-7")}>
    {links.map(({ id, href, name }) => (
      <li key={`${id}-${href}`} className="nav-li">
        <a
          href={href}
          className="nav-li_a relative after:absolute after:-bottom-1 after:left-0 after:h-px after:w-0 after:bg-linear-to-r after:from-[#E50914] after:to-[#F59E0B] after:transition-all after:duration-200 hover:after:w-full"
          onClick={onNavigate}
        >
          {name}
        </a>
      </li>
    ))}
  </ul>
);

export const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const {
    data,
    syncedNavLinks,
    isOwnerUnlocked,
    triggerGate,
    openEditor,
    lockOwner,
  } = usePortfolio();

  const clickTimestampsRef = useRef<number[]>([]);
  const holdTimerRef = useRef<number | null>(null);
  const holdTriggeredRef = useRef(false);

  const clearHoldTimer = () => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      if (holdTimerRef.current !== null) {
        window.clearTimeout(holdTimerRef.current);
      }
    };
  }, []);

  const toggleMenu = () => setIsOpen((prevOpen) => !prevOpen);
  const closeMenu = () => setIsOpen(false);

  const handleBrandPointerDown = (event: PointerEvent<HTMLAnchorElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;

    clearHoldTimer();
    holdTriggeredRef.current = false;
    holdTimerRef.current = window.setTimeout(() => {
      holdTimerRef.current = null;
      holdTriggeredRef.current = true;
      clickTimestampsRef.current = [];
      triggerGate();
    }, BRAND_TRIGGER_HOLD_MS);
  };

  const handleBrandPointerEnd = () => {
    clearHoldTimer();
  };

  const handleBrandContextMenu = (event: MouseEvent<HTMLAnchorElement>) => {
    if (holdTimerRef.current !== null || holdTriggeredRef.current) {
      event.preventDefault();
    }
  };

  const handleBrandClick = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    closeMenu();

    if (holdTriggeredRef.current) {
      holdTriggeredRef.current = false;
      return;
    }

    const result = recordRapidClick(clickTimestampsRef.current, Date.now());
    clickTimestampsRef.current = result.nextTimestamps;

    if (result.triggered) {
      triggerGate();
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  return (
    <header className="fixed left-0 right-0 top-0 z-50 border-b border-white/[0.08] bg-[#07070B]/75 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl">
        <div className="c-space flex items-center justify-between gap-4 py-4 lg:gap-6">
          {/* Zone 1: Single-line display wordmark (hidden owner gesture attached) */}
          <div className="flex shrink-0 items-center gap-3">
            <a
              href="#home"
              onClick={handleBrandClick}
              onPointerDown={handleBrandPointerDown}
              onPointerUp={handleBrandPointerEnd}
              onPointerLeave={handleBrandPointerEnd}
              onPointerCancel={handleBrandPointerEnd}
              onContextMenu={handleBrandContextMenu}
              className="whitespace-nowrap shrink-0 select-none font-display text-lg font-bold tracking-tight text-white transition-colors hover:text-[#E50914] [-webkit-touch-callout:none]"
            >
              {data.profile.shortName}
            </a>

            {isOwnerUnlocked && (
              <div className="hidden items-center gap-1.5 sm:flex">
                <button
                  type="button"
                  onClick={openEditor}
                  aria-label="Edit Portfolio"
                  className="whitespace-nowrap rounded-md border border-white/15 bg-white/[0.05] px-2.5 py-1 text-[11px] font-semibold text-white/90 transition-colors hover:border-[#F59E0B]/70 hover:text-white"
                >
                  Edit<span className="hidden xl:inline"> Portfolio</span>
                </button>
                <button
                  type="button"
                  onClick={lockOwner}
                  className="whitespace-nowrap rounded-md border border-transparent px-2 py-1 text-[11px] font-medium text-white-500 transition-colors hover:border-white/15 hover:text-white"
                >
                  Lock
                </button>
              </div>
            )}
          </div>

          {/* Zone 2: Clean single-line navigation links */}
          <nav className="hidden lg:flex" aria-label="Primary navigation">
            <NavItems
              links={syncedNavLinks}
              onNavigate={closeMenu}
              compact={isOwnerUnlocked}
            />
          </nav>

          {/* Zone 3: Single primary Resume action */}
          <div className="hidden shrink-0 items-center lg:flex">
            <MagneticButton
              href={data.profile.resumeUrl}
              target="_blank"
              rel="noreferrer noopener"
              strength={0.22}
              className="border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-white hover:border-[#E50914]/70 hover:bg-[#E50914]/15"
            >
              Resume
            </MagneticButton>
          </div>

          <button
            type="button"
            onClick={toggleMenu}
            className="flex text-white-600 hover:text-white lg:hidden"
            aria-label="Toggle Menu"
            aria-expanded={isOpen}
          >
            <img
              src={isOpen ? "/assets/close.svg" : "/assets/menu.svg"}
              alt="Toggle menu"
              className="size-6"
            />
          </button>
        </div>
      </div>

      <div
        className={cn(
          "nav-sidebar lg:hidden",
          isOpen ? "max-h-screen" : "max-h-0"
        )}
      >
        <nav className="space-y-4 p-5" aria-label="Mobile navigation">
          <NavItems links={syncedNavLinks} onNavigate={closeMenu} />
          {isOwnerUnlocked && (
            <div className="flex items-center gap-2 sm:hidden">
              <button
                type="button"
                onClick={() => {
                  closeMenu();
                  openEditor();
                }}
                className="btn flex-1 border border-white/15 bg-white/[0.06] text-xs font-semibold text-white"
              >
                Edit Portfolio
              </button>
              <button
                type="button"
                onClick={() => {
                  closeMenu();
                  lockOwner();
                }}
                className="btn border border-white/10 bg-transparent px-4 text-xs font-medium text-white-500"
              >
                Lock
              </button>
            </div>
          )}
          <a
            href={data.profile.resumeUrl}
            target="_blank"
            rel="noreferrer noopener"
            onClick={closeMenu}
            className="btn w-full border border-white/15 bg-white/5 text-white"
          >
            Resume
          </a>
        </nav>
      </div>
    </header>
  );
};
