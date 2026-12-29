import { useState } from "react";

import { MagneticButton } from "../components/MagneticButton";
import { portfolioData } from "../data/portfolioData";
import { cn } from "../lib/utils";

interface NavItemsProps {
  onNavigate: () => void;
}

const NavItems = ({ onNavigate }: NavItemsProps) => (
  <ul className="nav-ul">
    {portfolioData.navLinks.map(({ id, href, name }) => (
      <li key={id} className="nav-li">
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

  const toggleMenu = () => setIsOpen((prevOpen) => !prevOpen);
  const closeMenu = () => setIsOpen(false);

  return (
    <header className="fixed left-0 right-0 top-0 z-50 border-b border-white/[0.08] bg-[#07070B]/75 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl">
        <div className="c-space flex items-center justify-between gap-8 py-4">
          {/* Zone 1: Single-line display wordmark */}
          <a
            href="#home"
            className="whitespace-nowrap shrink-0 font-display text-lg font-bold tracking-tight text-white transition-colors hover:text-[#E50914]"
          >
            {portfolioData.profile.shortName}
          </a>

          {/* Zone 2: Clean single-line navigation links */}
          <nav className="hidden sm:flex" aria-label="Primary navigation">
            <NavItems onNavigate={closeMenu} />
          </nav>

          {/* Zone 3: Single primary magnetic action */}
          <div className="hidden shrink-0 sm:flex">
            <MagneticButton
              href={portfolioData.profile.resumeUrl}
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
            className="flex text-white-600 hover:text-white sm:hidden"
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

      <div className={cn("nav-sidebar", isOpen ? "max-h-screen" : "max-h-0")}>
        <nav className="space-y-4 p-5" aria-label="Mobile navigation">
          <NavItems onNavigate={closeMenu} />
          <a
            href={portfolioData.profile.resumeUrl}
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
