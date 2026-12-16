import { useCallback, useEffect, useRef, useState, type ChangeEvent } from "react";
import { ar } from "../content/ar";
import {
  AlphabetMark,
  CalligrapherMark,
  Divider,
  DottingDiagram,
  ProportionPlate,
  RoseSeal,
  Rosette,
  RulingBracket,
  ScriptPlate,
} from "../components/ornaments";
import { Reveal } from "../components/Reveal";

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function Letter() {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [hasCalligrapherOverflow, setHasCalligrapherOverflow] = useState(false);

  const [styleIndex, setStyleIndex] = useState(0);
  const [isFading, setIsFading] = useState(false);
  const fadeFrame1Ref = useRef<number | null>(null);
  const fadeFrame2Ref = useRef<number | null>(null);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || typeof window === "undefined") {
      return;
    }

    let active = true;
    const checkOverflow = () => {
      if (!active) return;
      setHasCalligrapherOverflow(el.scrollWidth > el.clientWidth + 1);
    };

    checkOverflow();
    window.addEventListener("resize", checkOverflow, { passive: true });

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(checkOverflow);
      resizeObserver.observe(el);
    }

    if (typeof document !== "undefined" && document.fonts) {
      void document.fonts.ready.then(checkOverflow);
    }

    return () => {
      active = false;
      window.removeEventListener("resize", checkOverflow);
      resizeObserver?.disconnect();
    };
  }, []);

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
    return () => {
      cancelPendingFade();
    };
  }, [cancelPendingFade]);

  const selectStyle = useCallback(
    (nextIndex: number) => {
      const clamped = Math.min(
        Math.max(0, nextIndex),
        ar.letter.comparator.styles.length - 1,
      );
      if (clamped === styleIndex) {
        return;
      }

      cancelPendingFade();
      setStyleIndex(clamped);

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
    [cancelPendingFade, styleIndex],
  );

  const handleRangeChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const parsed = Number.parseInt(event.currentTarget.value, 10);
      if (Number.isFinite(parsed)) {
        selectStyle(parsed);
      }
    },
    [selectStyle],
  );

  const activeStyle = ar.letter.comparator.styles[styleIndex] ?? ar.letter.comparator.styles[0];

  return (
    <section id="letter" aria-labelledby="letter-title">
      <div className="wrap">
        {/* Header rail + 14a. Opening proof */}
        <div className="letter-intro-spread">
          <div className="letter-header">
            <p className="eyebrow">{ar.letter.eyebrow}</p>
            <h2 id="letter-title">{ar.letter.title}</h2>
            <p className="lead">{ar.letter.lead}</p>
            <span className="letter-header-rule" aria-hidden="true" />
          </div>

          <Reveal className="letter-proof">
            <Rosette className="letter-proof-rosette" />
            <h3 className="letter-proof-title">{ar.letter.proof.title}</h3>
            <p>{ar.letter.proof.body}</p>
          </Reveal>
        </div>

        {/* 14b. Alphabet proof sheet */}
        <div className="letter-stop">
          <h3 className="alphabet-title">{ar.letter.alphabetTitle}</h3>
          <ol className="alphabet-grid">
            {ar.letter.alphabet.map((cell) => (
              <li className="alphabet-cell" tabIndex={0} key={cell.name}>
                <AlphabetMark kind={cell.mark} className="alphabet-mark" />
                <span className="alphabet-glyph-wrap">
                  <span className="alphabet-glyph">{cell.glyph}</span>
                  <span className="alphabet-glyph-reveal" aria-hidden="true">
                    {cell.glyph}
                  </span>
                </span>
                <span className="alphabet-name">{cell.name}</span>
                <span className="alphabet-example">{cell.example}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* 14c. Dotting note */}
        <Reveal className="letter-stop dotting-note">
          <h3 className="dotting-title">{ar.letter.dotting.title}</h3>
          <p className="dotting-text">{ar.letter.dotting.body}</p>
          <DottingDiagram
            glyph={ar.letter.dotting.diagramGlyph}
            className="dotting-diagram"
          />
        </Reveal>

        {/* 14d. Proportion card */}
        <Reveal className="letter-stop proportion-card">
          <div className="proportion-body">
            <h3>{ar.letter.proportion.title}</h3>
            <p>{ar.letter.proportion.body}</p>
            <ul className="pens-list">
              {ar.letter.proportion.pens.map((pen) => (
                <li className="pen-chip" key={pen}>
                  {pen}
                </li>
              ))}
            </ul>
          </div>
          <ProportionPlate className="proportion-plate" />
        </Reveal>

        {/* 14e. Scrollable chain of calligraphers */}
        <div className="letter-stop">
          <div className="calligraphers-head">
            <h3>{ar.letter.calligraphersTitle}</h3>
            {hasCalligrapherOverflow && (
              <p className="calligraphers-hint">{ar.letter.calligraphersHint}</p>
            )}
          </div>
          <div
            className="calligraphers-scroller"
            ref={scrollerRef}
            tabIndex={0}
            aria-label={ar.letter.calligraphersLabel}
          >
            <ol className="calligraphers-list">
              {ar.letter.calligraphers.map((person) => (
                <li className="calligrapher-slip" key={person.name}>
                  <CalligrapherMark kind={person.mark} className="calligrapher-mark" />
                  <h4 className="calligrapher-name">{person.name}</h4>
                  {person.date !== null && (
                    <p className="calligrapher-date">
                      <bdi>{person.date}</bdi>
                    </p>
                  )}
                  <span className="calligrapher-rule" aria-hidden="true" />
                  <p className="calligrapher-bio">{person.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* 14f. Egyptian archive slip */}
        <Reveal className="letter-stop egypt-slip">
          <div className="egypt-body">
            <h3>{ar.letter.egypt.title}</h3>
            <p>{ar.letter.egypt.body}</p>
          </div>
          <div className="egypt-stamp-rail">
            <span className="egypt-date">
              <bdi>{ar.letter.egypt.date}</bdi>
            </span>
            <RoseSeal className="egypt-rose" />
          </div>
        </Reveal>

        {/* 14g. Six script descriptions */}
        <div className="letter-stop">
          <h3 className="scripts-title">{ar.letter.scriptsTitle}</h3>
          <ol className="scripts-list">
            {ar.letter.scripts.map((script, index) => (
              <Reveal as="li" index={index} className="script-entry" key={script.name}>
                <div className="script-text">
                  <h4 className="script-name">{script.name}</h4>
                  <p className="script-desc">{script.description}</p>
                </div>
                <ScriptPlate kind={script.mark} className="script-plate" />
              </Reveal>
            ))}
          </ol>
        </div>

        {/* 14h. Display style comparator */}
        <div className="letter-stop comparator">
          <div className="comparator-head">
            <h3>{ar.letter.comparator.title}</h3>
            <p className="comparator-instruction">{ar.letter.comparator.instruction}</p>
          </div>

          <div className="comparator-stage">
            <div className="comparator-plate">
              <RulingBracket className="comparator-bracket-tr" />
              <RulingBracket className="comparator-bracket-bl" />
              <div className="comparator-word-wrap">
                <span className="sr-only">{ar.letter.comparator.sampleWord}</span>
                <span
                  className={
                    isFading
                      ? "comparator-word comparator-word--fading"
                      : "comparator-word"
                  }
                  data-style={activeStyle.id}
                  aria-hidden="true"
                >
                  {ar.letter.comparator.sampleWord}
                </span>
              </div>
            </div>
          </div>

          <div className="comparator-controls">
            <div className="comparator-range-group">
              <label className="comparator-range-label" htmlFor="comparator-style-range">
                {ar.letter.comparator.rangeLabel}
              </label>
              <input
                id="comparator-style-range"
                className="comparator-range"
                type="range"
                min={0}
                max={ar.letter.comparator.styles.length - 1}
                step={1}
                dir="rtl"
                value={styleIndex}
                aria-valuetext={activeStyle.label}
                onChange={handleRangeChange}
              />
            </div>

            <div className="comparator-buttons">
              {ar.letter.comparator.styles.map((style, index) => (
                <button
                  key={style.id}
                  type="button"
                  className="choice-chip"
                  aria-pressed={styleIndex === index}
                  onClick={() => selectStyle(index)}
                >
                  {style.label}
                </button>
              ))}
            </div>

            <p className="comparator-status" aria-live="polite" aria-atomic="true">
              {activeStyle.status}
            </p>
          </div>
        </div>

        {/* 14i. Inscription strip */}
        <Reveal className="letter-stop inscription-strip">
          <div className="inscription-content">
            <h3 className="inscription-title">{ar.letter.unesco.title}</h3>
            <p>{ar.letter.unesco.body}</p>
          </div>
          <div className="inscription-rail">
            <span className="inscription-year">
              <bdi>{ar.letter.unesco.date}</bdi>
            </span>
            <Rosette className="inscription-rosette" />
          </div>
        </Reveal>
      </div>
      <Divider name="letter" />
    </section>
  );
}
