import { ar } from "../content/ar";
import { Reveal } from "../components/Reveal";
import { ArrowLeft, Divider, LoanwordMark } from "../components/ornaments";

export function Words() {
  return (
    <section id="words" aria-labelledby="words-title">
      <div className="wrap">
        <Reveal as="header" className="words-header" index={0}>
          <p className="eyebrow">{ar.words.eyebrow}</p>
          <h2 id="words-title">{ar.words.title}</h2>
          <p className="lead">{ar.words.lead}</p>
        </Reveal>

        <Reveal as="div" index={1}>
          <ol className="words-drawer">
            {ar.words.loans.map((item) => (
              <li key={item.english} className="word-ticket">
                <span className="word-origin">{item.arabic}</span>
                <ArrowLeft className="word-arrow" />
                <div className="word-loan-col">
                  <bdi lang="en" dir="ltr" className="word-loan">
                    {item.english}
                  </bdi>
                  <span className="word-lang">{item.language}</span>
                </div>
                <span className="word-strip" aria-hidden="true">
                  <LoanwordMark kind={item.mark} className="word-mark" />
                </span>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>

      <Divider name="words" />
    </section>
  );
}
