import { ar } from "../content/ar";
import { Reveal } from "../components/Reveal";
import { Divider, ProofreaderMark } from "../components/ornaments";

export function Fix() {
  return (
    <section id="fix" aria-labelledby="fix-title">
      <div className="wrap">
        <Reveal as="header" className="fix-header" index={0}>
          <p className="eyebrow">{ar.fix.eyebrow}</p>
          <h2 id="fix-title">{ar.fix.title}</h2>
          <p className="lead">{ar.fix.lead}</p>
        </Reveal>

        <ol className="proof-table">
          {ar.fix.corrections.map((item, index) => (
            <Reveal key={item.wrong} as="li" className="proof-row" index={index}>
              <div className="proof-cell">
                <span className="proof-sublabel">{ar.fix.wrongLabel}</span>
                <del className="proof-wrong">{item.wrong}</del>
              </div>

              <div className="proof-cell proof-cell--correct">
                <span className="proof-sublabel">{ar.fix.correctLabel}</span>
                <span className="proof-correct">{item.correct}</span>
              </div>

              <div className="proof-cell proof-cell--note">
                <p className="proof-explanation">{item.explanation}</p>
                <ProofreaderMark kind={item.mark} className="proof-mark" />
              </div>
            </Reveal>
          ))}
        </ol>
      </div>

      <Divider name="fix" />
    </section>
  );
}
