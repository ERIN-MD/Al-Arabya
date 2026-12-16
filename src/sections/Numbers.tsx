import { useMemo, useRef, type ReactNode } from "react";
import { ar } from "../content/ar";
import { Divider, FigureMark } from "../components/ornaments";
import { Reveal } from "../components/Reveal";
import { useCounters } from "../components/useCounters";

function renderVisualCounter(
  animatedText: string,
  prefix: string,
  suffix: string,
): ReactNode {
  const withoutPrefix =
    prefix.length > 0 && animatedText.startsWith(prefix)
      ? animatedText.slice(prefix.length)
      : animatedText;
  const numericCore =
    suffix.length > 0 && withoutPrefix.endsWith(suffix)
      ? withoutPrefix.slice(0, withoutPrefix.length - suffix.length)
      : withoutPrefix;

  const tightPrefix = prefix.length > 0 && !prefix.endsWith(" ");
  const tightSuffix = suffix.length > 0 && !suffix.startsWith(" ");

  return (
    <>
      {!tightPrefix && prefix}
      <bdi>
        {tightPrefix ? prefix : ""}
        {numericCore}
        {tightSuffix ? suffix : ""}
      </bdi>
      {!tightSuffix && suffix}
    </>
  );
}

export function Numbers() {
  const ledgerRef = useRef<HTMLOListElement>(null);
  const targets = useMemo(() => ar.numbers.figures.map((figure) => figure.value), []);
  const animatedValues = useCounters(ledgerRef, targets);

  return (
    <section id="numbers" aria-labelledby="numbers-title">
      <div className="wrap">
        <div className="numbers-layout">
          <div className="numbers-header">
            <p className="eyebrow">{ar.numbers.eyebrow}</p>
            <h2 id="numbers-title">{ar.numbers.title}</h2>
            <p className="lead">{ar.numbers.lead}</p>
            <span className="numbers-header-rule" aria-hidden="true" />
          </div>

          <div className="numbers-body">
            <ol className="numbers-ledger" ref={ledgerRef}>
              {ar.numbers.figures.map((figure, index) => {
                const visibleText = animatedValues[index] ?? figure.value;
                return (
                  <Reveal as="li" index={index} className="stat-card" key={figure.value}>
                    {figure.mark === "doubleDot" && (
                      <FigureMark
                        kind={figure.mark}
                        className="stat-mark stat-mark--top-right"
                      />
                    )}
                    <p className="stat-value">
                      <span className="sr-only">{figure.value}</span>
                      <span aria-hidden="true">
                        {renderVisualCounter(visibleText, figure.prefix, figure.suffix)}
                      </span>
                    </p>
                    <p className="stat-label">{figure.label}</p>
                    <p className="stat-source">
                      <span>{figure.source}</span>
                      {figure.mark === "diamond" && (
                        <FigureMark
                          kind={figure.mark}
                          className="stat-mark stat-mark--beside-source"
                        />
                      )}
                    </p>
                    {figure.mark === "threeLines" && (
                      <FigureMark
                        kind={figure.mark}
                        className="stat-mark stat-mark--below-source"
                      />
                    )}
                    {figure.mark === "openSquareDot" && (
                      <FigureMark
                        kind={figure.mark}
                        className="stat-mark stat-mark--far-left"
                      />
                    )}
                  </Reveal>
                );
              })}
            </ol>

            <p className="numbers-note">
              <a className="numbers-note-link" href="#sources">
                {ar.numbers.note}
              </a>
            </p>
          </div>
        </div>
      </div>
      <Divider name="numbers" />
    </section>
  );
}
