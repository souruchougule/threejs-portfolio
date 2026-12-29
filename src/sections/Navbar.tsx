import { useState } from "react";

import { MagneticButton } from "../components/MagneticButton";
import { usePortfolio } from "../context/PortfolioContext";
import type { NavLinkItem } from "../data/portfolioData";
import { cn } from "../lib/utils";

interface NavItemsProps {
  links: readonly NavLinkItem[];
  onNavigate: () => void;
}

const NavItems = ({ links, onNavigate }: NavItemsProps) => (
  <ul className="nav-ul">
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
  const { data, syncedNavLinks, openEditor, hasLocalChanges } = usePortfolio();

  const toggleMenu = () => setIsOpen((prevOpen) => !prevOpen);
  const closeMenu = () => setIsOpen(false);

  const handleOpenEditor = () => {
    closeMenu();
    openEditor();
  };

  return (
    <header className="fixed left-0 right-0 top-0 z-50 border-b border-white/[0.08] bg-[#07070B]/75 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl">
        <div className="c-space flex items-center justify-between gap-4 py-4 lg:gap-6">
          {/* Zone 1: Single-line display wordmark */}
          <a
            href="#home"
            className="whitespace-nowrap shrink-0 font-display text-lg font-bold tracking-tight text-white transition-colors hover:text-[#E50914]"
          >
            {data.profile.shortName}
          </a>

          {/* Zone 2: Clean single-line navigation links */}
          <nav className="hidden lg:flex" aria-label="Primary navigation">
            <NavItems links={syncedNavLinks} onNavigate={closeMenu} />
          </nav>

          {/* Zone 3: Edit trigger + Resume action */}
          <div className="hidden shrink-0 items-center gap-2.5 lg:flex">
            <button
              type="button"
              onClick={handleOpenEditor}
              title="Open Live Edit Box (Ctrl+Shift+E)"
              aria-label="Open Live Edit Box"
              className="relative inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-white-700 transition-colors hover:border-[#F59E0B]/60 hover:text-white"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                className="size-3.5"
                aria-hidden="true"
              >
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z" />
              </svg>
              <span>Edit</span>
              {hasLocalChanges && (
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-[#F59E0B]"
                />
              )}
            </button>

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
          <div className="flex flex-col gap-2.5 pt-2">
            <button
              type="button"
              onClick={handleOpenEditor}
              className="btn w-full border border-white/15 bg-white/[0.04] text-white"
            >
              Edit Portfolio
            </button>
            <a
              href={data.profile.resumeUrl}
              target="_blank"
              rel="noreferrer noopener"
              onClick={closeMenu}
              className="btn w-full border border-white/15 bg-white/5 text-white"
            >
              Resume
            </a>
          </div>
        </nav>
      </div>
    </header>
  );
};
