import { useEffect, useRef, useState } from "react";
import { ar } from "../content/ar";
import { Reveal } from "../components/Reveal";
import { requestScrollRecompute } from "../components/useScrollProgress";
import { CloseIcon, Divider, FilmCornerMark, PlayIcon } from "../components/ornaments";

const YOUTUBE_HOST = "www.youtube.com";
const VIDEO_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;
const FALLBACK_DELAY_MS = 6000;

interface FilmStatus {
  text: string;
  isError: boolean;
}

type PendingFocus =
  | { type: "close" }
  | { type: "trigger"; index: number }
  | null;

function extractYouTubeId(watchHref: string, anchorHref?: string | null): string | null {
  try {
    const parsed = new URL(watchHref);
    if (
      parsed.protocol !== "https:" ||
      parsed.hostname !== YOUTUBE_HOST ||
      parsed.port !== ""
    ) {
      return null;
    }
    if (anchorHref) {
      const anchorUrl = new URL(anchorHref);
      if (anchorUrl.origin !== parsed.origin) {
        return null;
      }
    }
    const videoId = parsed.searchParams.get("v");
    if (!videoId || !VIDEO_ID_PATTERN.test(videoId)) {
      return null;
    }
    return videoId;
  } catch {
    return null;
  }
}

function buildEmbedUrl(watchHref: string, anchorHref: string | null): string | null {
  const videoId = extractYouTubeId(watchHref, anchorHref);
  if (!videoId) {
    return null;
  }
  return `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`;
}

export function Watch() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [activeEmbedUrl, setActiveEmbedUrl] = useState<string | null>(null);
  const [statuses, setStatuses] = useState<Record<number, FilmStatus>>({});
  const [thumbErrors, setThumbErrors] = useState<Record<number, boolean>>({});

  const triggerRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const anchorRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const pendingFocusRef = useRef<PendingFocus>(null);

  useEffect(() => {
    const pending = pendingFocusRef.current;
    if (pending) {
      if (pending.type === "close" && activeIndex !== null) {
        closeBtnRef.current?.focus();
        pendingFocusRef.current = null;
      } else if (pending.type === "trigger" && activeIndex === null) {
        triggerRefs.current[pending.index]?.focus();
        pendingFocusRef.current = null;
      }
    }
    requestScrollRecompute();
  }, [activeIndex, activeEmbedUrl]);

  useEffect(() => {
    if (activeIndex === null || !activeEmbedUrl) {
      return;
    }
    const openedIndex = activeIndex;
    const timerId = window.setTimeout(() => {
      setStatuses((prev) => {
        const current = prev[openedIndex];
        if (!current || current.text !== ar.watch.statusLoading) {
          return prev;
        }
        return {
          ...prev,
          [openedIndex]: { text: ar.watch.statusFallback, isError: false },
        };
      });
    }, FALLBACK_DELAY_MS);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [activeIndex, activeEmbedUrl]);

  const handleOpen = (index: number) => {
    const film = ar.watch.films[index];
    if (!film) return;

    const anchorHref = anchorRefs.current[index]?.href ?? null;
    const embedUrl = buildEmbedUrl(film.href, anchorHref);

    if (!embedUrl) {
      const previousIndex = activeIndex;
      pendingFocusRef.current = null;
      setActiveIndex(null);
      setActiveEmbedUrl(null);
      setStatuses((prev) => {
        const next = { ...prev };
        if (previousIndex !== null && previousIndex !== index) {
          delete next[previousIndex];
        }
        next[index] = { text: ar.watch.statusError, isError: true };
        return next;
      });
      return;
    }

    const previousIndex = activeIndex;
    pendingFocusRef.current = { type: "close" };
    setActiveIndex(index);
    setActiveEmbedUrl(embedUrl);
    setStatuses((prev) => {
      const next = { ...prev };
      if (previousIndex !== null && previousIndex !== index) {
        delete next[previousIndex];
      }
      next[index] = { text: ar.watch.statusLoading, isError: false };
      return next;
    });
  };

  const handleClose = (index: number) => {
    pendingFocusRef.current = { type: "trigger", index };
    setActiveIndex(null);
    setActiveEmbedUrl(null);
    setStatuses((prev) => {
      if (!(index in prev)) return prev;
      const next = { ...prev };
      delete next[index];
      return next;
    });
  };

  const handleIframeLoad = (index: number) => {
    setStatuses((prev) => {
      const current = prev[index];
      if (!current || current.isError) return prev;
      if (current.text === ar.watch.statusFallback) return prev;
      return {
        ...prev,
        [index]: { text: ar.watch.statusFallback, isError: false },
      };
    });
  };

  const handleIframeError = (index: number) => {
    pendingFocusRef.current = { type: "trigger", index };
    setActiveIndex(null);
    setActiveEmbedUrl(null);
    setStatuses((prev) => ({
      ...prev,
      [index]: { text: ar.watch.statusError, isError: true },
    }));
  };

  const renderFilmEntry = (index: number, isLead: boolean) => {
    const film = ar.watch.films[index];
    const isOpen = activeIndex === index && activeEmbedUrl !== null;
    const status = statuses[index];
    const videoId = extractYouTubeId(film.href);
    const hasThumb = videoId !== null && !thumbErrors[index];
    const triggerClasses = [
      "film-trigger",
      isLead ? "film-trigger--lead" : "",
      hasThumb ? "film-trigger--has-thumb" : "",
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <article
        key={film.href}
        className={isLead ? "film-entry film-entry--lead" : "film-entry"}
      >
        <h3 className="film-title">{film.title}</h3>

        <button
          ref={(node) => {
            triggerRefs.current[index] = node;
          }}
          type="button"
          className={triggerClasses}
          aria-label={`${ar.watch.playLabelPrefix}${film.title}`}
          hidden={isOpen}
          onClick={() => handleOpen(index)}
        >
          {hasThumb && (
            <>
              <img
                className="film-thumb"
                src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
                alt=""
                loading="lazy"
                decoding="async"
                onError={() => {
                  setThumbErrors((prev) => (prev[index] ? prev : { ...prev, [index]: true }));
                }}
              />
              <span className="film-trigger-scrim" aria-hidden="true" />
            </>
          )}
          <span className="film-trigger-content">
            <span className="film-play-icon" aria-hidden="true">
              <PlayIcon className="film-play-svg" />
            </span>
            <span>{ar.watch.playLabel}</span>
          </span>
          <FilmCornerMark kind={film.cornerMark} className="film-corner-mark" />
        </button>

        {isOpen && activeEmbedUrl && (
          <div className="film-player-panel">
            <div className="film-player-bar">
              <button
                ref={closeBtnRef}
                type="button"
                className="film-close-btn"
                onClick={() => handleClose(index)}
              >
                <span>{ar.watch.closeLabel}</span>
                <CloseIcon className="film-close-svg" />
              </button>
            </div>
            <div className="film-frame-wrap">
              <iframe
                width={560}
                height={315}
                loading="lazy"
                title={film.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
                src={activeEmbedUrl}
                className="film-iframe"
                onLoad={() => handleIframeLoad(index)}
                onError={() => handleIframeError(index)}
              />
            </div>
          </div>
        )}

        <p className="film-desc">{film.description}</p>

        <a
          ref={(node) => {
            anchorRefs.current[index] = node;
          }}
          href={film.href}
          target="_blank"
          rel="noopener noreferrer"
          className="film-watch-link"
        >
          {ar.watch.youtubeLinkLabel}
        </a>

        <p
          className={status?.isError ? "film-status film-status--error" : "film-status"}
          role="status"
          aria-live="polite"
        >
          {status ? status.text : ""}
        </p>
      </article>
    );
  };

  const secondaryIndices = ar.watch.films.slice(1).map((_, offset) => offset + 1);

  return (
    <section id="watch" aria-labelledby="watch-title">
      <div className="wrap">
        <Reveal as="header" className="watch-header" index={0}>
          <p className="eyebrow">{ar.watch.eyebrow}</p>
          <h2 id="watch-title">{ar.watch.title}</h2>
          <p className="lead">{ar.watch.lead}</p>
        </Reveal>

        <div className="film-sleeve">
          {renderFilmEntry(0, true)}

          <div className="film-secondary-list">
            {secondaryIndices.map((filmIndex) => renderFilmEntry(filmIndex, false))}
          </div>
        </div>
      </div>

      <Divider name="watch" />
    </section>
  );
}
