import { useRef, type ReactNode } from "react";
import { ar } from "../content/ar";
import { Divider, TimelineMark } from "../components/ornaments";
import { Reveal } from "../components/Reveal";
import { useTimelineProgress } from "../components/useTimelineProgress";

const NUMERIC_RANGE_RE = /^[\u0660-\u0669\u2013-]+$/;

function renderTimelineDate(date: string): ReactNode {
  const eraSuffix = ar.timeline.eraSuffix;
  if (date.endsWith(eraSuffix)) {
    const core = date.slice(0, date.length - eraSuffix.length);
    if (NUMERIC_RANGE_RE.test(core)) {
      return (
        <>
          <bdi dir="ltr">{core}</bdi>
          {eraSuffix}
        </>
      );
    }
  }
  if (NUMERIC_RANGE_RE.test(date)) {
    return <bdi dir="ltr">{date}</bdi>;
  }
  return date;
}

export function Timeline() {
  const spineRef = useRef<HTMLDivElement>(null);
  const firstDotRef = useRef<HTMLSpanElement>(null);
  const lastDotRef = useRef<HTMLSpanElement>(null);

  useTimelineProgress({ spineRef, firstDotRef, lastDotRef });

  const lastIndex = ar.timeline.entries.length - 1;

  return (
    <section id="timeline" aria-labelledby="timeline-title">
      <div className="wrap">
        <div className="timeline-header">
          <p className="eyebrow">{ar.timeline.eyebrow}</p>
          <h2 id="timeline-title">{ar.timeline.title}</h2>
          <p className="lead">{ar.timeline.lead}</p>
          <span className="timeline-header-rule" aria-hidden="true" />
        </div>

        <div className="timeline-track">
          <div className="timeline-spine" ref={spineRef} aria-hidden="true">
            <div className="timeline-spine-fill" />
          </div>

          <ol className="timeline-list">
            {ar.timeline.entries.map((entry, index) => {
              const sideClass =
                entry.side === "right" ? "timeline-item--right" : "timeline-item--left";
              const dotRef =
                index === 0 ? firstDotRef : index === lastIndex ? lastDotRef : undefined;
              const markClass =
                entry.mark === "sealDot"
                  ? "timeline-edge-mark timeline-edge-mark--seal"
                  : "timeline-edge-mark";

              return (
                <li className={`timeline-item ${sideClass}`} key={entry.title}>
                  <span className="timeline-marker" aria-hidden="true">
                    <span className="timeline-dot" ref={dotRef} />
                  </span>
                  <Reveal className="timeline-card" index={index}>
                    <span className="timeline-date">{renderTimelineDate(entry.date)}</span>
                    <h3 className="timeline-title">{entry.title}</h3>
                    <p className="timeline-body">{entry.body}</p>
                    <TimelineMark kind={entry.mark} className={markClass} />
                  </Reveal>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
      <Divider name="timeline" />
    </section>
  );
}
