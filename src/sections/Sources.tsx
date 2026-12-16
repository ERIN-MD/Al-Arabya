import { ar } from "../content/ar";
import { Reveal } from "../components/Reveal";
import { Divider, DoubleDot, OpenSquare } from "../components/ornaments";

export function Sources() {
  return (
    <section id="sources" aria-labelledby="sources-title">
      <div className="wrap">
        <Reveal as="header" className="sources-header" index={0}>
          <p className="eyebrow">{ar.sources.eyebrow}</p>
          <h2 id="sources-title">{ar.sources.title}</h2>
          <p className="lead">{ar.sources.lead}</p>
        </Reveal>

        <div className="sources-motifs" aria-hidden="true">
          <span className="sources-motif">
            <DoubleDot className="sources-motif-svg" />
          </span>
          <span className="sources-motif sources-motif--second">
            <OpenSquare className="sources-motif-svg" />
          </span>
        </div>

        <Reveal as="div" index={1}>
          <ol className="sources-list">
            {ar.sources.items.map((label, index) => (
              <li key={label} className="source-item">
                <span className="source-num" aria-hidden="true">
                  {ar.sources.numerals[index]}
                </span>
                <span className="source-label">{label}</span>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>

      <Divider name="sources" />
    </section>
  );
}
