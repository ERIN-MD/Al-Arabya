import { ar } from "../content/ar";
import { Reveal } from "../components/Reveal";
import {
  Divider,
  ProverbOrnament,
  RosettePattern,
  VerseOrnament,
  type VerseOrnamentKind,
} from "../components/ornaments";

const VERSE_ORNAMENT_CLASS: Record<VerseOrnamentKind, string> = {
  diamondRule: "verse-ornament verse-ornament--diamond",
  fourDots: "verse-ornament verse-ornament--dots",
  openScroll: "verse-ornament verse-ornament--scroll",
};

export function Poetry() {
  return (
    <section id="poetry" aria-labelledby="poetry-title">
      <div className="wrap">
        <Reveal as="header" className="poetry-header" index={0}>
          <p className="eyebrow">{ar.poetry.eyebrow}</p>
          <h2 id="poetry-title">{ar.poetry.title}</h2>
          <p className="lead">{ar.poetry.lead}</p>
        </Reveal>

        <div className="poetry-spread">
          <RosettePattern className="poetry-rosette-bg" />

          <div className="verse-suite">
            {ar.poetry.verses.map((verse, index) => {
              const ornamentClass = VERSE_ORNAMENT_CLASS[verse.mark];
              return (
                <Reveal key={verse.text} as="figure" className="verse-leaf" index={index}>
                  {verse.mark === "fourDots" && (
                    <VerseOrnament kind={verse.mark} className={ornamentClass} />
                  )}
                  <blockquote className="verse-quote">{verse.text}</blockquote>
                  {verse.mark === "diamondRule" && (
                    <VerseOrnament kind={verse.mark} className={ornamentClass} />
                  )}
                  <figcaption className="verse-attribution">{verse.poet}</figcaption>
                  {verse.mark === "openScroll" && (
                    <VerseOrnament kind={verse.mark} className={ornamentClass} />
                  )}
                </Reveal>
              );
            })}
          </div>

          <Reveal as="div" className="proverb-index" index={3}>
            <ul className="proverb-list">
              {ar.poetry.proverbs.map((proverb) => (
                <li key={proverb.text} className="proverb-strip">
                  <p className="proverb-text">{proverb.text}</p>
                  <ProverbOrnament kind={proverb.mark} className="proverb-mark" />
                </li>
              ))}
            </ul>
            <p className="proverb-source">{ar.poetry.proverbsSource}</p>
          </Reveal>
        </div>
      </div>

      <Divider name="poetry" />
    </section>
  );
}
