import { useCallback, useEffect, useState } from "react";
import { requestScrollRecompute, useScrollFrame } from "./useScrollProgress";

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

const SECTION_THRESHOLD_Y = 96;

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

function resolveActiveSection(): NavSectionId {
  if (typeof document === "undefined") {
    return "hero";
  }

  let current: NavSectionId = "hero";

  for (const landmark of TRACKED_LANDMARKS) {
    const el = landmark.isFooter
      ? document.getElementById(landmark.id) ?? document.querySelector("footer")
      : document.getElementById(landmark.id);
    if (!el) {
      continue;
    }
    const { top } = el.getBoundingClientRect();
    if (top <= SECTION_THRESHOLD_Y) {
      current = landmark.navTarget;
    }
  }

  return current;
}

export function useActiveSection(): NavSectionId {
  const [activeId, setActiveId] = useState<NavSectionId>("hero");

  const recompute = useCallback(() => {
    const next = resolveActiveSection();
    setActiveId((prev) => (prev === next ? prev : next));
  }, []);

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
      const anchor = target.closest('header nav a[href^="#"]');
      if (!(anchor instanceof HTMLAnchorElement)) {
        return;
      }
      const href = anchor.getAttribute("href");
      const rawId = href ? href.slice(1) : "";
      if (NAV_TARGET_SET.has(rawId)) {
        const nextId = rawId as NavSectionId;
        setActiveId((prev) => (prev === nextId ? prev : nextId));
      }
      requestScrollRecompute();
    };

    const handleHashChange = () => {
      requestScrollRecompute();
    };

    document.addEventListener("click", handleClick, { passive: true });
    window.addEventListener("hashchange", handleHashChange, { passive: true });

    return () => {
      document.removeEventListener("click", handleClick);
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, []);

  return activeId;
}
