import { useRef, useState, type FocusEvent, type KeyboardEvent } from "react";
import { ar } from "../content/ar";
import { DoubleDot } from "./ornaments";

const DIAGRAM_X = [212, 148, 84, 20] as const;

export function DialectTabs() {
  const dialects = ar.voices.dialects;
  const count = dialects.length;

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [focusedIndex, setFocusedIndex] = useState(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const tablistRef = useRef<HTMLDivElement>(null);

  const isTwoRowLayout = (): boolean => {
    const first = tabRefs.current[0];
    const third = tabRefs.current[2];
    if (!first || !third) {
      return false;
    }
    return Math.abs(third.getBoundingClientRect().top - first.getBoundingClientRect().top) > 4;
  };

  const focusTab = (index: number) => {
    setFocusedIndex(index);
    tabRefs.current[index]?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    switch (event.key) {
      case "ArrowRight": {
        event.preventDefault();
        focusTab((index - 1 + count) % count);
        break;
      }
      case "ArrowLeft": {
        event.preventDefault();
        focusTab((index + 1) % count);
        break;
      }
      case "Home": {
        event.preventDefault();
        focusTab(0);
        break;
      }
      case "End": {
        event.preventDefault();
        focusTab(count - 1);
        break;
      }
      case "ArrowUp":
      case "ArrowDown": {
        if (isTwoRowLayout()) {
          event.preventDefault();
          focusTab((index + 2) % count);
        }
        break;
      }
      case "Enter":
      case " ": {
        event.preventDefault();
        setSelectedIndex(index);
        setFocusedIndex(index);
        break;
      }
      default:
        break;
    }
  };

  const handleTablistBlur = (event: FocusEvent<HTMLDivElement>) => {
    const nextTarget = event.relatedTarget;
    if (!(nextTarget instanceof Node) || !tablistRef.current?.contains(nextTarget)) {
      setFocusedIndex(selectedIndex);
    }
  };

  return (
    <div className="dialect-deck">
      <div
        ref={tablistRef}
        className="dialect-tablist"
        role="tablist"
        aria-label={ar.voices.tablistLabel}
        onBlur={handleTablistBlur}
      >
        {dialects.map((dialect, index) => {
          const isSelected = index === selectedIndex;
          const isRoving = index === focusedIndex;
          return (
            <button
              key={dialect.id}
              ref={(node) => {
                tabRefs.current[index] = node;
              }}
              type="button"
              id={`dialect-tab-${dialect.id}`}
              role="tab"
              aria-selected={isSelected}
              aria-controls={`dialect-panel-${dialect.id}`}
              tabIndex={isRoving ? 0 : -1}
              className={isSelected ? "dialect-tab is-selected" : "dialect-tab"}
              onClick={() => {
                setSelectedIndex(index);
                setFocusedIndex(index);
              }}
              onFocus={() => setFocusedIndex(index)}
              onKeyDown={(event) => handleKeyDown(event, index)}
            >
              {dialect.region}
            </button>
          );
        })}
      </div>

      <div className="dialect-spread">
        <div className="dialect-panels">
          {dialects.map((dialect, index) => {
            const isSelected = index === selectedIndex;
            return (
              <div
                key={dialect.id}
                id={`dialect-panel-${dialect.id}`}
                role="tabpanel"
                aria-labelledby={`dialect-tab-${dialect.id}`}
                tabIndex={isSelected ? 0 : undefined}
                hidden={!isSelected}
                className={isSelected ? "dialect-panel is-selected" : "dialect-panel"}
              >
                <p className="dialect-panel-region">{dialect.region}</p>
                <p className="dialect-panel-phrase">{dialect.phrase}</p>
                <p className="dialect-panel-note">{dialect.note}</p>
              </div>
            );
          })}
        </div>

        <div className="dialect-diagram">
          <svg
            viewBox="0 0 232 50"
            className="dialect-diagram-svg"
            aria-hidden="true"
            focusable="false"
          >
            <line x1={20} y1={18} x2={212} y2={18} stroke="var(--gold)" strokeWidth={1} />
            {dialects.map((dialect, index) => {
              const cx = DIAGRAM_X[index];
              const isSelected = index === selectedIndex;
              return (
                <g key={dialect.id}>
                  {dialect.mark === "diamond" && (
                    <polygon
                      points={`${cx},2.5 ${cx + 2.5},5 ${cx},7.5 ${cx - 2.5},5`}
                      fill="var(--gold)"
                    />
                  )}
                  {dialect.mark === "twoTicks" && (
                    <path
                      d={`M${cx - 4} 3.5 H${cx + 4} M${cx - 4} 6.5 H${cx + 4}`}
                      stroke="var(--gold)"
                      strokeWidth={1}
                    />
                  )}
                  {dialect.mark === "openCircle" && (
                    <circle cx={cx} cy={5} r={2.5} fill="none" stroke="var(--gold)" strokeWidth={1} />
                  )}
                  {dialect.mark === "twoDots" && (
                    <>
                      <circle cx={cx - 2.5} cy={5} r={1} fill="var(--gold)" />
                      <circle cx={cx + 2.5} cy={5} r={1} fill="var(--gold)" />
                    </>
                  )}

                  {isSelected ? (
                    <>
                      <circle cx={cx} cy={18} r={8} fill="var(--paper)" stroke="var(--gold)" strokeWidth={1} />
                      <circle cx={cx} cy={18} r={5} fill="var(--teal)" />
                    </>
                  ) : (
                    <circle cx={cx} cy={18} r={5} fill="var(--paper)" stroke="var(--gold)" strokeWidth={1} />
                  )}
                </g>
              );
            })}
          </svg>

          <ul className="dialect-diagram-labels">
            {dialects.map((dialect, index) => {
              const isSelected = index === selectedIndex;
              return (
                <li
                  key={dialect.id}
                  className={isSelected ? "dialect-diagram-label is-selected" : "dialect-diagram-label"}
                >
                  {dialect.region}
                </li>
              );
            })}
          </ul>

          <p className="dialect-diagram-caption">{ar.voices.diagramCaption}</p>
        </div>
      </div>

      <p className="dialect-conclusion">
        <DoubleDot className="dialect-conclusion-mark" />
        <span>{ar.voices.conclusion}</span>
      </p>
    </div>
  );
}
