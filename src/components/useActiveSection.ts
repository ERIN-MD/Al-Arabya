import { useCallback, useEffect, useRef, useState } from "react";
import { requestScrollRecompute, useScrollFrame, type ScrollSnapshot } from "./useScrollProgress";

export type NavSectionId =
  | "hero"
  | "numbers"
  | "why"
  | "letter"
  | "name-studio"
  | "voices"
  | "fix"
  | "poetry"
  | "watch"
  | "sources";

const PROGRAMMATIC_LOCK_MS = 750;
const BOTTOM_PROXIMITY_PX = 24;
const SCROLL_INTERRUPT_KEYS = new Set<string>([
  "ArrowUp",
  "ArrowDown",
  "PageUp",
  "PageDown",
  "Home",
  "End",
  " ",
]);

interface TrackedLandmark {
  readonly id: string;
  readonly navTarget: NavSectionId;
  readonly isFooter?: boolean;
}

const TRACKED_LANDMARKS: readonly TrackedLandmark[] = [
  { id: "hero", navTarget: "hero" },
  { id: "numbers", navTarget: "numbers" },
  { id: "why", navTarget: "why" },
  { id: "timeline", navTarget: "why" },
  { id: "letter", navTarget: "letter" },
  { id: "name-studio", navTarget: "name-studio" },
  { id: "voices", navTarget: "voices" },
  { id: "fix", navTarget: "fix" },
  { id: "poetry", navTarget: "poetry" },
  { id: "words", navTarget: "poetry" },
  { id: "watch", navTarget: "watch" },
  { id: "sources", navTarget: "sources" },
  { id: "footer", navTarget: "sources", isFooter: true },
];

const NAV_TARGET_SET = new Set<string>([
  "hero",
  "numbers",
  "why",
  "letter",
  "name-studio",
  "voices",
  "fix",
  "poetry",
  "watch",
  "sources",
]);

function computeAdaptiveThreshold(viewportHeight: number): number {
  return Math.min(180, Math.max(100, Math.round(viewportHeight * 0.25)));
}

function resolveActiveSection(snapshot: ScrollSnapshot): NavSectionId {
  if (typeof document === "undefined") {
    return "hero";
  }

  const scrollHeight = document.documentElement.scrollHeight || 0;
  if (
    scrollHeight > 0 &&
    snapshot.viewportHeight > 0 &&
    snapshot.scrollY + snapshot.viewportHeight >= scrollHeight - BOTTOM_PROXIMITY_PX
  ) {
    return "sources";
  }

  const thresholdY = computeAdaptiveThreshold(snapshot.viewportHeight);
  let current: NavSectionId = "hero";

  for (const landmark of TRACKED_LANDMARKS) {
    const el = landmark.isFooter
      ? document.getElementById(landmark.id) ?? document.querySelector("footer")
      : document.getElementById(landmark.id);
    if (!el) {
      continue;
    }
    const { top } = el.getBoundingClientRect();
    if (top <= thresholdY) {
      current = landmark.navTarget;
    }
  }

  return current;
}

export function useActiveSection(): NavSectionId {
  const [activeId, setActiveId] = useState<NavSectionId>("hero");
  const lockedTargetRef = useRef<NavSectionId | null>(null);
  const lockUntilRef = useRef<number>(0);

  const clearLock = useCallback(() => {
    lockedTargetRef.current = null;
    lockUntilRef.current = 0;
  }, []);

  const recompute = useCallback(
    (snapshot: ScrollSnapshot) => {
      const resolved = resolveActiveSection(snapshot);
      const lockedTarget = lockedTargetRef.current;

      if (lockedTarget !== null) {
        const now = typeof performance !== "undefined" ? performance.now() : Date.now();
        if (now >= lockUntilRef.current || resolved === lockedTarget) {
          clearLock();
        } else {
          setActiveId((prev) => (prev === lockedTarget ? prev : lockedTarget));
          return;
        }
      }

      setActiveId((prev) => (prev === resolved ? prev : resolved));
    },
    [clearLock],
  );

  useScrollFrame(recompute);

  useEffect(() => {
    if (typeof document === "undefined" || typeof window === "undefined") {
      return;
    }

    const handleClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }
      const anchor = target.closest('header a[href^="#"]');
      if (!(anchor instanceof HTMLAnchorElement)) {
        return;
      }
      const href = anchor.getAttribute("href");
      const rawId = href ? href.slice(1) : "";
      if (NAV_TARGET_SET.has(rawId)) {
        const nextId = rawId as NavSectionId;
        lockedTargetRef.current = nextId;
        lockUntilRef.current =
          (typeof performance !== "undefined" ? performance.now() : Date.now()) +
          PROGRAMMATIC_LOCK_MS;
        setActiveId((prev) => (prev === nextId ? prev : nextId));
      }
      requestScrollRecompute();
    };

    const handleUserInterrupt = () => {
      if (lockedTargetRef.current !== null) {
        clearLock();
        requestScrollRecompute();
      }
    };

    const handleKeyDownInterrupt = (event: KeyboardEvent) => {
      if (lockedTargetRef.current !== null && SCROLL_INTERRUPT_KEYS.has(event.key)) {
        clearLock();
        requestScrollRecompute();
      }
    };

    const handleHashChange = () => {
      const locked = lockedTargetRef.current;
      if (locked !== null && window.location.hash === `#${locked}`) {
        return;
      }
      clearLock();
      requestScrollRecompute();
    };

    document.addEventListener("click", handleClick, { passive: true });
    window.addEventListener("wheel", handleUserInterrupt, { passive: true });
    window.addEventListener("touchstart", handleUserInterrupt, { passive: true });
    window.addEventListener("keydown", handleKeyDownInterrupt, { passive: true });
    window.addEventListener("hashchange", handleHashChange, { passive: true });

    return () => {
      document.removeEventListener("click", handleClick);
      window.removeEventListener("wheel", handleUserInterrupt);
      window.removeEventListener("touchstart", handleUserInterrupt);
      window.removeEventListener("keydown", handleKeyDownInterrupt);
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, [clearLock]);

  return activeId;
}
