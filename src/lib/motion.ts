import { useCallback, useEffect, useRef, useState } from "react";

const ARABIC_INDIC_ZERO = 0x0660;
const ARABIC_DECIMAL_SEP = "\u066b";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

/**
 * Returns whether the user currently prefers reduced motion.
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/**
 * Subscribes to changes in the `prefers-reduced-motion` media query and returns an unsubscribe cleanup.
 */
export function subscribeReducedMotion(onChange: (reduced: boolean) => void): () => void {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }

  const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
  const handleChange = (event: MediaQueryListEvent) => {
    onChange(event.matches);
  };

  if (typeof mediaQuery.addEventListener === "function") {
    mediaQuery.addEventListener("change", handleChange);
    return () => {
      mediaQuery.removeEventListener("change", handleChange);
    };
  }

  mediaQuery.addListener(handleChange);
  return () => {
    mediaQuery.removeListener(handleChange);
  };
}

/**
 * Formats a number using Eastern Arabic-Indic digits (`٠`–`٩`) and Arabic decimal separator (`٫`).
 */
export function toArabicIndicDigits(value: number, decimals = 0): string {
  const fixed = value.toFixed(decimals);
  let out = "";
  for (let i = 0; i < fixed.length; i += 1) {
    const code = fixed.charCodeAt(i);
    if (code >= 48 && code <= 57) {
      out += String.fromCharCode(ARABIC_INDIC_ZERO + (code - 48));
    } else if (fixed[i] === ".") {
      out += ARABIC_DECIMAL_SEP;
    } else {
      out += fixed[i];
    }
  }
  return out;
}

/**
 * Coordinates a brief double-RAF opacity transition when switching calligraphic specimen styles.
 */
export function useStyleTransition(): { isFading: boolean; triggerFade: () => void } {
  const [isFading, setIsFading] = useState(false);
  const frame1Ref = useRef<number | null>(null);
  const frame2Ref = useRef<number | null>(null);

  const cancelPending = useCallback(() => {
    if (typeof window === "undefined") {
      return;
    }
    if (frame1Ref.current !== null) {
      window.cancelAnimationFrame(frame1Ref.current);
      frame1Ref.current = null;
    }
    if (frame2Ref.current !== null) {
      window.cancelAnimationFrame(frame2Ref.current);
      frame2Ref.current = null;
    }
  }, []);

  useEffect(() => cancelPending, [cancelPending]);

  const triggerFade = useCallback(() => {
    cancelPending();

    if (prefersReducedMotion() || typeof window === "undefined") {
      setIsFading(false);
      return;
    }

    setIsFading(true);
    frame1Ref.current = window.requestAnimationFrame(() => {
      frame1Ref.current = null;
      frame2Ref.current = window.requestAnimationFrame(() => {
        frame2Ref.current = null;
        setIsFading(false);
      });
    });
  }, [cancelPending]);

  return { isFading, triggerFade };
}
