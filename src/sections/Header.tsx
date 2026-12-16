import { useCallback, useEffect, useRef, useState } from "react";
import { ar, SITE_NAME } from "../content/ar";
import { CloseIcon, MenuIcon } from "../components/ornaments";
import { useActiveSection } from "../components/useActiveSection";
import { useScrollFrame, type ScrollSnapshot } from "../components/useScrollProgress";

const DESKTOP_MEDIA_QUERY = "(min-width: 960px)";

export function Header() {
  const activeSection = useActiveSection();
  const [menuOpen, setMenuOpen] = useState(false);

  const progressBarRef = useRef<HTMLDivElement>(null);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);

  const updateProgress = useCallback((snapshot: ScrollSnapshot) => {
    const bar = progressBarRef.current;
    if (!bar) return;
    bar.style.setProperty("--page-progress", snapshot.progress.toFixed(4));
  }, []);

  useScrollFrame(updateProgress);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }

    const mediaQuery = window.matchMedia(DESKTOP_MEDIA_QUERY);
    if (mediaQuery.matches) {
      setMenuOpen(false);
    }

    const handleMediaChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setMenuOpen(false);
      }
    };

    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", handleMediaChange);
      return () => {
        mediaQuery.removeEventListener("change", handleMediaChange);
      };
    }

    mediaQuery.addListener(handleMediaChange);
    return () => {
      mediaQuery.removeListener(handleMediaChange);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen || typeof window === "undefined") {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        toggleBtnRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  const activeLabel =
    ar.nav.items.find((item) => item.id === activeSection)?.label ?? ar.nav.items[0].label;

  const handleToggleMenu = useCallback(() => {
    setMenuOpen((prev) => !prev);
  }, []);

  const handleCloseMenu = useCallback(() => {
    setMenuOpen(false);
  }, []);

  return (
    <header className="site-header">
      <div className="scroll-progress" aria-hidden="true">
        <div className="scroll-progress-bar" ref={progressBarRef} />
      </div>
      <div className="wrap">
        <div className="site-header-inner">
          <a className="header-brand" href="#hero" onClick={handleCloseMenu}>
            {SITE_NAME}
          </a>

          <span className="header-current-label" aria-hidden="true">
            {activeLabel}
          </span>

          <button
            ref={toggleBtnRef}
            type="button"
            className="nav-menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="site-nav-panel"
            aria-label={menuOpen ? ar.nav.menuCloseLabel : ar.nav.menuOpenLabel}
            onClick={handleToggleMenu}
          >
            {menuOpen ? <CloseIcon /> : <MenuIcon />}
            <span>{ar.nav.menuButtonLabel}</span>
          </button>

          <div
            id="site-nav-panel"
            className={menuOpen ? "nav-drawer is-open" : "nav-drawer"}
          >
            <nav className="site-nav" aria-label={ar.nav.label}>
              <ul className="nav-list">
                {ar.nav.items.map((item) => {
                  const isCurrent = activeSection === item.id;
                  return (
                    <li className="nav-item" key={item.id}>
                      <a
                        className="nav-link"
                        href={`#${item.id}`}
                        aria-current={isCurrent ? "location" : undefined}
                        onClick={handleCloseMenu}
                      >
                        {item.label}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>
        </div>

        {menuOpen && (
          <div
            className="nav-backdrop"
            aria-hidden="true"
            onClick={handleCloseMenu}
          />
        )}
      </div>
    </header>
  );
}
