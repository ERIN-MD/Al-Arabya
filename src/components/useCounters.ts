import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import {
  prefersReducedMotion,
  subscribeReducedMotion,
  toArabicIndicDigits,
} from "../lib/motion";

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

export function useCounters(
  containerRef: RefObject<HTMLElement | null>,
  targets: readonly string[],
): string[] {
  const targetsKey = targets.join("\0");
  const parsed = useMemo(() => targets.map(parseArabicNumberString), [targetsKey]);
  const finalValues = useMemo(() => parsed.map((item) => item.finalText), [parsed]);

  const doneRef = useRef(false);
  const [values, setValues] = useState<string[]>(() => {
    const hasMatchMedia =
      typeof window !== "undefined" && typeof window.matchMedia === "function";
    if (!hasMatchMedia || prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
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

    if (
      typeof window.matchMedia !== "function" ||
      prefersReducedMotion() ||
      typeof IntersectionObserver === "undefined"
    ) {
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

    const unsubscribeMotion = subscribeReducedMotion((reduced) => {
      if (reduced) {
        finishImmediately();
      }
    });

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (observer) {
        observer.disconnect();
        observer = null;
      }
      unsubscribeMotion();
    };
  }, [containerRef, finalValues, parsed]);

  return values;
}
