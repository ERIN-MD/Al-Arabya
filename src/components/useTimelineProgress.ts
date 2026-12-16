import { useCallback, useEffect, useRef, type RefObject } from "react";
import { requestScrollRecompute, useScrollFrame, type ScrollSnapshot } from "./useScrollProgress";

const GUIDE_VIEWPORT_RATIO = 0.58;

export interface TimelineProgressRefs {
  spineRef: RefObject<HTMLElement | null>;
  firstDotRef: RefObject<HTMLElement | null>;
  lastDotRef: RefObject<HTMLElement | null>;
}

export function useTimelineProgress({
  spineRef,
  firstDotRef,
  lastDotRef,
}: TimelineProgressRefs): void {
  const reducedMotionRef = useRef(false);

  const updateSpine = useCallback(
    (snapshot: ScrollSnapshot) => {
      const spine = spineRef.current;
      const firstDot = firstDotRef.current;
      const lastDot = lastDotRef.current;
      if (!spine || !firstDot || !lastDot) {
        return;
      }

      const firstRect = firstDot.getBoundingClientRect();
      const lastRect = lastDot.getBoundingClientRect();
      const firstDotY = firstRect.top + firstRect.height / 2;
      const lastDotY = lastRect.top + lastRect.height / 2;
      const span = lastDotY - firstDotY;

      const parent = spine.offsetParent;
      if (parent instanceof HTMLElement) {
        const parentRect = parent.getBoundingClientRect();
        const startOffset = Math.max(0, firstDotY - parentRect.top);
        const length = Math.max(0, span);
        spine.style.setProperty("--spine-start", `${startOffset}px`);
        spine.style.setProperty("--spine-length", `${length}px`);
      }

      if (reducedMotionRef.current) {
        spine.style.setProperty("--spine-progress", "1");
        return;
      }

      if (span <= 0) {
        spine.style.setProperty("--spine-progress", "0");
        return;
      }

      const guideY = snapshot.viewportHeight * GUIDE_VIEWPORT_RATIO;
      const progress = Math.min(1, Math.max(0, (guideY - firstDotY) / span));
      spine.style.setProperty("--spine-progress", progress.toFixed(4));
    },
    [firstDotRef, lastDotRef, spineRef],
  );

  useScrollFrame(updateSpine);

  useEffect(() => {
    if (typeof window === "undefined" || typeof document === "undefined") {
      return;
    }

    const mediaQuery =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;

    reducedMotionRef.current = Boolean(mediaQuery?.matches);
    requestScrollRecompute();

    const handleMotionChange = (event: MediaQueryListEvent) => {
      reducedMotionRef.current = event.matches;
      requestScrollRecompute();
    };

    if (mediaQuery) {
      if (typeof mediaQuery.addEventListener === "function") {
        mediaQuery.addEventListener("change", handleMotionChange);
      } else {
        mediaQuery.addListener(handleMotionChange);
      }
    }

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => {
        requestScrollRecompute();
      });
      const mainEl = document.getElementById("main") ?? document.body;
      resizeObserver.observe(mainEl);
      const spineParent = spineRef.current?.parentElement;
      if (spineParent && spineParent !== mainEl) {
        resizeObserver.observe(spineParent);
      }
    }

    return () => {
      if (mediaQuery) {
        if (typeof mediaQuery.removeEventListener === "function") {
          mediaQuery.removeEventListener("change", handleMotionChange);
        } else {
          mediaQuery.removeListener(handleMotionChange);
        }
      }
      if (resizeObserver) {
        resizeObserver.disconnect();
        resizeObserver = null;
      }
    };
  }, [spineRef]);
}
