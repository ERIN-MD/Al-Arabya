import { useEffect, useRef } from "react";

export interface ScrollSnapshot {
  readonly scrollY: number;
  readonly maxScroll: number;
  readonly progress: number;
  readonly viewportHeight: number;
}

export type ScrollFrameCallback = (snapshot: ScrollSnapshot) => void;

const subscribers = new Set<ScrollFrameCallback>();
let rafId: number | null = null;
let listenersAttached = false;
let fontsHooked = false;

function readScrollSnapshot(): ScrollSnapshot {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return { scrollY: 0, maxScroll: 0, progress: 0, viewportHeight: 0 };
  }
  const scrollY = window.scrollY || window.pageYOffset || 0;
  const viewportHeight = window.innerHeight || 0;
  const scrollHeight = document.documentElement.scrollHeight || 0;
  const maxScroll = Math.max(0, scrollHeight - viewportHeight);
  const progress = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;
  return { scrollY, maxScroll, progress, viewportHeight };
}

function flushScrollFrame(): void {
  rafId = null;
  if (subscribers.size === 0) {
    return;
  }
  const snapshot = readScrollSnapshot();
  for (const subscriber of subscribers) {
    subscriber(snapshot);
  }
}

export function requestScrollRecompute(): void {
  if (typeof window === "undefined" || subscribers.size === 0 || rafId !== null) {
    return;
  }
  rafId = window.requestAnimationFrame(flushScrollFrame);
}

function attachGlobalListeners(): void {
  if (listenersAttached || typeof window === "undefined") {
    return;
  }
  listenersAttached = true;
  window.addEventListener("scroll", requestScrollRecompute, { passive: true });
  window.addEventListener("resize", requestScrollRecompute, { passive: true });

  if (!fontsHooked && typeof document !== "undefined" && document.fonts) {
    fontsHooked = true;
    void document.fonts.ready.then(() => {
      if (subscribers.size > 0) {
        requestScrollRecompute();
      }
    });
  }
}

function detachGlobalListeners(): void {
  if (!listenersAttached || typeof window === "undefined") {
    return;
  }
  listenersAttached = false;
  window.removeEventListener("scroll", requestScrollRecompute);
  window.removeEventListener("resize", requestScrollRecompute);
  if (rafId !== null) {
    window.cancelAnimationFrame(rafId);
    rafId = null;
  }
}

export function useScrollFrame(callback: ScrollFrameCallback): void {
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  useEffect(() => {
    const wrapped: ScrollFrameCallback = (snapshot) => {
      callbackRef.current(snapshot);
    };

    subscribers.add(wrapped);
    attachGlobalListeners();
    requestScrollRecompute();

    return () => {
      subscribers.delete(wrapped);
      if (subscribers.size === 0) {
        detachGlobalListeners();
      }
    };
  }, []);
}
