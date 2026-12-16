import { useEffect, useMemo, useRef, useState, type RefObject } from "react";

const ARABIC_INDIC_ZERO = 0x0660;
const ARABIC_DECIMAL_SEP = "\u066b";
const COUNTER_DURATION_MS = 1200;

interface ParsedCounter {
  readonly prefix: string;
  readonly target: number;
  readonly decimals: number;
  readonly suffix: string;
  readonly finalText: string;
}

const NUMBER_PATTERN = /^([^\u0660-\u0669]*)([\u0660-\u0669]+(?:\u066b[\u0660-\u0669]+)?)(.*)$/;

function toArabicIndicDigits(value: number, decimals: number): string {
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

function parseArabicNumberString(raw: string): ParsedCounter {
  const match = NUMBER_PATTERN.exec(raw);
  if (!match) {
    return {
      prefix: "",
      target: 0,
      decimals: 0,
      suffix: "",
      finalText: raw,
    };
  }

  const [, prefix, numericPart, suffix] = match;
  let ascii = "";
  let decimals = 0;
  let afterDecimal = false;

  for (let i = 0; i < numericPart.length; i += 1) {
    const code = numericPart.charCodeAt(i);
    if (code >= ARABIC_INDIC_ZERO && code <= ARABIC_INDIC_ZERO + 9) {
      ascii += String(code - ARABIC_INDIC_ZERO);
      if (afterDecimal) {
        decimals += 1;
      }
    } else if (numericPart[i] === ARABIC_DECIMAL_SEP) {
      ascii += ".";
      afterDecimal = true;
    }
  }

  const target = Number.parseFloat(ascii);
  return {
    prefix,
    target: Number.isFinite(target) ? target : 0,
    decimals,
    suffix,
    finalText: raw,
  };
}

function formatZero(parsed: readonly ParsedCounter[]): string[] {
  return parsed.map((item) => `${item.prefix}${toArabicIndicDigits(0, item.decimals)}${item.suffix}`);
}

function formatAtProgress(parsed: readonly ParsedCounter[], eased: number): string[] {
  return parsed.map((item) => {
    const current = item.target * eased;
    return `${item.prefix}${toArabicIndicDigits(current, item.decimals)}${item.suffix}`;
  });
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return true;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function useCounters(
  containerRef: RefObject<HTMLElement | null>,
  targets: readonly string[],
): string[] {
  const targetsKey = targets.join("\0");
  const parsed = useMemo(() => targets.map(parseArabicNumberString), [targetsKey]);
  const finalValues = useMemo(() => parsed.map((item) => item.finalText), [parsed]);

  const doneRef = useRef(false);
  const [values, setValues] = useState<string[]>(() => {
    if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
      doneRef.current = true;
      return finalValues;
    }
    return formatZero(parsed);
  });

  useEffect(() => {
    if (doneRef.current) {
      setValues(finalValues);
      return;
    }

    const el = containerRef.current;
    if (!el || typeof window === "undefined") {
      return;
    }

    const mediaQuery =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;

    let rafId: number | null = null;
    let observer: IntersectionObserver | null = null;

    const finishImmediately = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (observer) {
        observer.disconnect();
        observer = null;
      }
      doneRef.current = true;
      setValues(finalValues);
    };

    if (mediaQuery?.matches || typeof IntersectionObserver === "undefined") {
      finishImmediately();
      return;
    }

    const startAnimation = () => {
      let startTime: number | null = null;

      const step = (now: number) => {
        if (startTime === null) {
          startTime = now;
        }
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / COUNTER_DURATION_MS);
        const eased = 1 - (1 - t) * (1 - t);

        if (t >= 1) {
          rafId = null;
          doneRef.current = true;
          setValues(finalValues);
          return;
        }

        setValues(formatAtProgress(parsed, eased));
        rafId = window.requestAnimationFrame(step);
      };

      rafId = window.requestAnimationFrame(step);
    };

    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            observer?.disconnect();
            observer = null;
            startAnimation();
            break;
          }
        }
      },
      { threshold: 0.15 },
    );
    observer.observe(el);

    const handleMotionChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        finishImmediately();
      }
    };

    if (mediaQuery) {
      if (typeof mediaQuery.addEventListener === "function") {
        mediaQuery.addEventListener("change", handleMotionChange);
      } else {
        mediaQuery.addListener(handleMotionChange);
      }
    }

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (observer) {
        observer.disconnect();
        observer = null;
      }
      if (mediaQuery) {
        if (typeof mediaQuery.removeEventListener === "function") {
          mediaQuery.removeEventListener("change", handleMotionChange);
        } else {
          mediaQuery.removeListener(handleMotionChange);
        }
      }
    };
  }, [containerRef, finalValues, parsed]);

  return values;
}
