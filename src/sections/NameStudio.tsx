import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type CompositionEvent,
  type CSSProperties,
} from "react";
import { ar } from "../content/ar";
import {
  Divider,
  DownloadIcon,
  InterlaceVertical,
  RulingBracket,
} from "../components/ornaments";
import { exportKeepsake, type KeepsakeStyleId } from "../components/exportKeepsake";

const MAX_NAME_LENGTH = 24;
const MIN_PREVIEW_FONT_PX = 18;

const HTML_SPECIAL_RE = /[<>&]/g;
const LINE_BREAK_OR_TAB_RE = /[\r\n\t]+/g;
const CONTROL_CHARS_RE = /[\u0000-\u001F\u007F-\u009F]/g;
const BIDI_CONTROLS_RE = /[\u202A-\u202E\u2066-\u2069\u200E\u200F\u061C]/g;
const MULTI_SPACE_RE = /\s+/g;

const STYLE_FONT_STACKS: Record<KeepsakeStyleId, string> = {
  naskh: '"Amiri", serif',
  ruqaa: '"Aref Ruqaa", serif',
  kufi: '"Reem Kufi", sans-serif',
  nastaliq: '"Noto Nastaliq Urdu", serif',
};

type StudioStatusKind = "idle" | "busy" | "done" | "error";

function sanitizeName(raw: string): string {
  return raw
    .replace(HTML_SPECIAL_RE, "")
    .replace(LINE_BREAK_OR_TAB_RE, " ")
    .replace(CONTROL_CHARS_RE, "")
    .replace(BIDI_CONTROLS_RE, "")
    .replace(MULTI_SPACE_RE, " ")
    .trim();
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function NameStudio() {
  const [rawInput, setRawInput] = useState("");
  const [committedInput, setCommittedInput] = useState("");
  const [styleId, setStyleId] = useState<KeepsakeStyleId>("naskh");
  const [isFading, setIsFading] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [statusKind, setStatusKind] = useState<StudioStatusKind>("idle");
  const [announcedStyle, setAnnouncedStyle] = useState<KeepsakeStyleId | null>(null);

  const isComposingRef = useRef(false);
  const busyRef = useRef(false);
  const mountedRef = useRef(true);
  const fadeFrame1Ref = useRef<number | null>(null);
  const fadeFrame2Ref = useRef<number | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const displayRef = useRef<HTMLSpanElement>(null);
  const lastStageWidthRef = useRef(0);

  const sanitizedName = useMemo(() => sanitizeName(committedInput), [committedInput]);
  const isPlaceholder = sanitizedName.length === 0;
  const previewText = isPlaceholder ? ar.studio.defaultName : sanitizedName;

  const cancelPendingFade = useCallback(() => {
    if (typeof window === "undefined") return;
    if (fadeFrame1Ref.current !== null) {
      window.cancelAnimationFrame(fadeFrame1Ref.current);
      fadeFrame1Ref.current = null;
    }
    if (fadeFrame2Ref.current !== null) {
      window.cancelAnimationFrame(fadeFrame2Ref.current);
      fadeFrame2Ref.current = null;
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      cancelPendingFade();
    };
  }, [cancelPendingFade]);

  const fitPreviewFont = useCallback(() => {
    const stageEl = stageRef.current;
    const displayEl = displayRef.current;
    if (!stageEl || !displayEl || typeof window === "undefined") {
      return;
    }

    const stageStyle = window.getComputedStyle(stageEl);
    const padX =
      (Number.parseFloat(stageStyle.paddingLeft) || 0) +
      (Number.parseFloat(stageStyle.paddingRight) || 0);
    const availableWidth = stageEl.clientWidth - padX;
    if (availableWidth <= 0) {
      return;
    }

    displayEl.style.fontSize = "";
    displayEl.style.whiteSpace = "nowrap";

    const targetPx = Number.parseFloat(window.getComputedStyle(displayEl).fontSize) || 48;
    if (displayEl.scrollWidth <= availableWidth + 0.5) {
      return;
    }

    let low = MIN_PREVIEW_FONT_PX;
    let high = Math.max(MIN_PREVIEW_FONT_PX, Math.floor(targetPx));

    while (low < high) {
      const mid = Math.ceil((low + high) / 2);
      displayEl.style.fontSize = `${mid}px`;
      if (displayEl.scrollWidth <= availableWidth + 0.5) {
        low = mid;
      } else {
        high = mid - 1;
      }
    }

    displayEl.style.fontSize = `${low}px`;
    if (displayEl.scrollWidth > availableWidth + 0.5) {
      displayEl.style.whiteSpace = "normal";
    }
  }, []);

  useLayoutEffect(() => {
    fitPreviewFont();
  }, [fitPreviewFont, previewText, styleId]);

  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl || typeof window === "undefined") {
      return;
    }

    let active = true;
    const refit = () => {
      if (!active) return;
      fitPreviewFont();
    };

    const handleResize = () => {
      lastStageWidthRef.current = stageEl.clientWidth;
      refit();
    };

    window.addEventListener("resize", handleResize, { passive: true });

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      lastStageWidthRef.current = stageEl.clientWidth;
      resizeObserver = new ResizeObserver(() => {
        const nextWidth = stageEl.clientWidth;
        if (Math.abs(nextWidth - lastStageWidthRef.current) > 0.5) {
          lastStageWidthRef.current = nextWidth;
          refit();
        }
      });
      resizeObserver.observe(stageEl);
    }

    if (typeof document !== "undefined" && document.fonts) {
      void document.fonts.ready.then(refit);
    }

    return () => {
      active = false;
      window.removeEventListener("resize", handleResize);
      resizeObserver?.disconnect();
    };
  }, [fitPreviewFont]);

  const handleInputChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const value = event.currentTarget.value;
      if (isComposingRef.current) {
        setRawInput(value);
        return;
      }

      const bounded = value.length > MAX_NAME_LENGTH ? value.slice(0, MAX_NAME_LENGTH) : value;
      setRawInput(bounded);
      setCommittedInput(bounded);
      setStatusKind((prev) => (prev === "error" ? "idle" : prev));
    },
    [],
  );

  const handleCompositionStart = useCallback(() => {
    isComposingRef.current = true;
  }, []);

  const handleCompositionEnd = useCallback((event: CompositionEvent<HTMLInputElement>) => {
    isComposingRef.current = false;
    const value = event.currentTarget.value;
    const bounded = value.length > MAX_NAME_LENGTH ? value.slice(0, MAX_NAME_LENGTH) : value;
    setRawInput(bounded);
    setCommittedInput(bounded);
    setStatusKind((prev) => (prev === "error" ? "idle" : prev));
  }, []);

  const handleStyleSelect = useCallback(
    (nextStyle: KeepsakeStyleId) => {
      const isChanging = nextStyle !== styleId;
      setStyleId(nextStyle);
      setAnnouncedStyle(nextStyle);
      setStatusKind("idle");

      if (!isChanging) {
        return;
      }

      cancelPendingFade();

      if (prefersReducedMotion() || typeof window === "undefined") {
        setIsFading(false);
        return;
      }

      setIsFading(true);
      fadeFrame1Ref.current = window.requestAnimationFrame(() => {
        fadeFrame1Ref.current = null;
        fadeFrame2Ref.current = window.requestAnimationFrame(() => {
          fadeFrame2Ref.current = null;
          setIsFading(false);
        });
      });
    },
    [cancelPendingFade, styleId],
  );

  const handleDownload = useCallback(async () => {
    if (busyRef.current) {
      return;
    }

    const capturedName = sanitizedName || ar.studio.defaultName;
    const capturedStyle = styleId;

    busyRef.current = true;
    setIsBusy(true);
    setAnnouncedStyle(null);
    setStatusKind("busy");

    try {
      await exportKeepsake({ name: capturedName, style: capturedStyle });
      if (mountedRef.current) {
        setStatusKind("done");
      }
    } catch {
      if (mountedRef.current) {
        setStatusKind("error");
      }
    } finally {
      busyRef.current = false;
      if (mountedRef.current) {
        setIsBusy(false);
      }
    }
  }, [sanitizedName, styleId]);

  const announcedStyleLabel = useMemo(() => {
    if (!announcedStyle) return null;
    const match = ar.studio.styles.find((item) => item.id === announcedStyle);
    return match ? match.label : null;
  }, [announcedStyle]);

  const statusPrimaryText =
    statusKind === "busy"
      ? ar.studio.statusBusy
      : statusKind === "done"
        ? ar.studio.statusDone
        : statusKind === "error"
          ? ar.studio.statusError
          : ar.studio.statusIdle;

  const displayClasses = [
    "studio-name-display",
    isPlaceholder ? "studio-name-display--placeholder" : "",
    styleId === "nastaliq" ? "studio-name-display--nastaliq" : "",
    isFading ? "studio-name-display--fading" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const displayStyle = {
    "--name-font": STYLE_FONT_STACKS[styleId],
  } as CSSProperties;

  return (
    <section id="name-studio" className="studio-section" aria-labelledby="studio-title">
      <InterlaceVertical className="studio-interlace" />
      <div className="wrap">
        <div className="studio-header">
          <p className="eyebrow">{ar.studio.eyebrow}</p>
          <h2 id="studio-title">{ar.studio.title}</h2>
          <p className="lead">{ar.studio.lead}</p>
        </div>

        <div className="studio-workbench">
          <div className="studio-field-group">
            <label className="studio-label" htmlFor="studio-name-input">
              {ar.studio.fieldLabel}
            </label>
            <input
              id="studio-name-input"
              className="studio-input"
              type="text"
              dir="rtl"
              maxLength={MAX_NAME_LENGTH}
              autoComplete="off"
              spellCheck={false}
              placeholder={ar.studio.placeholder}
              value={rawInput}
              onChange={handleInputChange}
              onCompositionStart={handleCompositionStart}
              onCompositionEnd={handleCompositionEnd}
            />
          </div>

          <div className="studio-styles-group">
            <span className="studio-label" id="studio-styles-label">
              {ar.studio.styleGroupLabel}
            </span>
            <div
              className="studio-style-grid"
              role="group"
              aria-labelledby="studio-styles-label"
            >
              {ar.studio.styles.map((style) => (
                <button
                  key={style.id}
                  type="button"
                  className="choice-chip"
                  aria-pressed={styleId === style.id}
                  onClick={() => handleStyleSelect(style.id)}
                >
                  {style.label}
                </button>
              ))}
            </div>
          </div>

          <div className="studio-preview-col">
            <div className="studio-preview-shell">
              <div className="studio-preview">
                <RulingBracket className="studio-bracket-tr" />
                <RulingBracket className="studio-bracket-bl" />
                <div className="studio-name-stage" ref={stageRef}>
                  <span
                    ref={displayRef}
                    className={displayClasses}
                    data-style={styleId}
                    style={displayStyle}
                  >
                    {previewText}
                  </span>
                </div>
                <div className="studio-caption">
                  <span>{ar.studio.captionLine1}</span>
                  <span>{ar.studio.captionLine2}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="studio-actions">
            <button
              type="button"
              className="btn-primary studio-download-btn"
              aria-busy={isBusy}
              onClick={handleDownload}
            >
              <span>{isBusy ? ar.studio.busyLabel : ar.studio.downloadLabel}</span>
              <DownloadIcon className="studio-download-icon" />
            </button>

            <div
              className={
                statusKind === "error"
                  ? "studio-status studio-status--error"
                  : "studio-status"
              }
              aria-live="polite"
              aria-atomic="true"
            >
              {statusKind === "idle" && announcedStyleLabel && (
                <span>
                  {ar.studio.styleChosenPrefix}
                  {announcedStyleLabel}
                </span>
              )}
              <span>{statusPrimaryText}</span>
            </div>
          </div>

          <p className="studio-note">{ar.studio.honestyNote}</p>
        </div>
      </div>
      <Divider name="studio" />
    </section>
  );
}
