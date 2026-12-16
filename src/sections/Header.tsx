import { useCallback, useRef, type FocusEvent, type MouseEvent } from "react";
import { ar } from "../content/ar";
import { useActiveSection } from "../components/useActiveSection";
import { useScrollFrame, type ScrollSnapshot } from "../components/useScrollProgress";

export function Header() {
  const activeSection = useActiveSection();
  const progressBarRef = useRef<HTMLDivElement>(null);
  const navListRef = useRef<HTMLUListElement>(null);

  const updateProgress = useCallback((snapshot: ScrollSnapshot) => {
    const bar = progressBarRef.current;
    if (!bar) return;
    bar.style.setProperty("--page-progress", snapshot.progress.toFixed(4));
  }, []);

  useScrollFrame(updateProgress);

  const revealChipLocally = useCallback((anchor: HTMLAnchorElement) => {
    const list = navListRef.current;
    if (!list || list.scrollWidth <= list.clientWidth) {
      return;
    }
    if (typeof window !== "undefined" && window.matchMedia("(min-width: 768px)").matches) {
      return;
    }
    anchor.scrollIntoView({ inline: "nearest", block: "nearest" });
  }, []);

  const handleChipClick = useCallback(
    (event: MouseEvent<HTMLAnchorElement>) => {
      revealChipLocally(event.currentTarget);
    },
    [revealChipLocally],
  );

  const handleChipFocus = useCallback(
    (event: FocusEvent<HTMLAnchorElement>) => {
      revealChipLocally(event.currentTarget);
    },
    [revealChipLocally],
  );

  return (
    <header className="site-header">
      <div className="scroll-progress" aria-hidden="true">
        <div className="scroll-progress-bar" ref={progressBarRef} />
      </div>
      <div className="wrap">
        <nav className="site-nav" aria-label={ar.nav.label}>
          <ul className="nav-list" ref={navListRef}>
            {ar.nav.items.map((item) => {
              const isCurrent = activeSection === item.id;
              return (
                <li className="nav-item" key={item.id}>
                  <a
                    className="nav-link"
                    href={`#${item.id}`}
                    aria-current={isCurrent ? "location" : undefined}
                    onClick={handleChipClick}
                    onFocus={handleChipFocus}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
