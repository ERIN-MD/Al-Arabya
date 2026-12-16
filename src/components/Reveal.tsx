import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";

type RevealCallback = () => void;

let sharedObserver: IntersectionObserver | null = null;
const observedElements = new Map<Element, RevealCallback>();

function getSharedObserver(): IntersectionObserver | null {
  if (typeof window === "undefined" || typeof IntersectionObserver === "undefined") {
    return null;
  }
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const onEnter = observedElements.get(entry.target);
            observedElements.delete(entry.target);
            sharedObserver?.unobserve(entry.target);
            onEnter?.();
          }
        }
        if (observedElements.size === 0 && sharedObserver) {
          sharedObserver.disconnect();
          sharedObserver = null;
        }
      },
      { threshold: 0.15 },
    );
  }
  return sharedObserver;
}

function unobserveElement(el: Element): void {
  if (observedElements.has(el)) {
    observedElements.delete(el);
    sharedObserver?.unobserve(el);
    if (observedElements.size === 0 && sharedObserver) {
      sharedObserver.disconnect();
      sharedObserver = null;
    }
  }
}

function useRevealTarget(targetRef: RefObject<HTMLElement | null>): {
  visible: boolean;
  ready: boolean;
} {
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = targetRef.current;
    if (!el || typeof window === "undefined") {
      return;
    }

    const mediaQuery =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;

    const markVisible = () => {
      unobserveElement(el);
      setVisible(true);
    };

    if (mediaQuery?.matches || typeof IntersectionObserver === "undefined") {
      setReady(false);
      setVisible(true);
      return;
    }

    const observer = getSharedObserver();
    if (!observer) {
      setReady(false);
      setVisible(true);
      return;
    }

    setReady(true);
    observedElements.set(el, markVisible);
    observer.observe(el);

    const handleFocusIn = () => {
      markVisible();
    };

    const handleMotionChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setReady(false);
        markVisible();
      }
    };

    el.addEventListener("focusin", handleFocusIn);
    if (mediaQuery) {
      if (typeof mediaQuery.addEventListener === "function") {
        mediaQuery.addEventListener("change", handleMotionChange);
      } else {
        mediaQuery.addListener(handleMotionChange);
      }
    }

    return () => {
      el.removeEventListener("focusin", handleFocusIn);
      if (mediaQuery) {
        if (typeof mediaQuery.removeEventListener === "function") {
          mediaQuery.removeEventListener("change", handleMotionChange);
        } else {
          mediaQuery.removeListener(handleMotionChange);
        }
      }
      unobserveElement(el);
    };
  }, [targetRef]);

  return { visible, ready };
}

export interface UseRevealResult<T extends HTMLElement = HTMLDivElement> {
  ref: RefObject<T>;
  visible: boolean;
  ready: boolean;
}

export function useReveal<T extends HTMLElement = HTMLDivElement>(): UseRevealResult<T> {
  const ref = useRef<T>(null);
  const { visible, ready } = useRevealTarget(ref);
  return { ref, visible, ready };
}

export type RevealTag = "div" | "li" | "article" | "section" | "figure" | "p" | "header";

export interface RevealProps {
  children: ReactNode;
  index?: number;
  as?: RevealTag;
  className?: string;
  style?: CSSProperties;
}

export function Reveal({ children, index = 0, as = "div", className, style }: RevealProps) {
  const nodeRef = useRef<HTMLElement | null>(null);
  const setRef = useCallback((el: HTMLElement | null) => {
    nodeRef.current = el;
  }, []);
  const { visible, ready } = useRevealTarget(nodeRef);
  const clampedIndex = Math.min(Math.max(0, Math.floor(index)), 4);

  const revealClasses = ready ? (visible ? "reveal is-visible" : "reveal") : "";
  const combinedClassName = [className, revealClasses].filter(Boolean).join(" ") || undefined;
  const combinedStyle: CSSProperties | undefined = ready
    ? ({ ...style, "--i": clampedIndex } as CSSProperties)
    : style;

  const commonProps = {
    ref: setRef,
    className: combinedClassName,
    style: combinedStyle,
  };

  switch (as) {
    case "li":
      return <li {...commonProps}>{children}</li>;
    case "article":
      return <article {...commonProps}>{children}</article>;
    case "section":
      return <section {...commonProps}>{children}</section>;
    case "figure":
      return <figure {...commonProps}>{children}</figure>;
    case "p":
      return <p {...commonProps}>{children}</p>;
    case "header":
      return <header {...commonProps}>{children}</header>;
    default:
      return <div {...commonProps}>{children}</div>;
  }
}
