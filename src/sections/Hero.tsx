import { ar } from "../content/ar";
import { ArrowDown, Divider, Girih, TwinDiamonds } from "../components/ornaments";

export function Hero() {
  return (
    <section id="hero" className="hero" aria-labelledby="hero-title">
      <div className="wrap">
        <div className="hero-grid">
          <div className="hero-title-group">
            <p className="hero-eyebrow">{ar.hero.eyebrow}</p>
            <h1 id="hero-title" className="hero-title" tabIndex={-1}>
              {ar.hero.title}
            </h1>
            <p className="hero-lead">{ar.hero.lead}</p>
            <p className="hero-theme">{ar.hero.theme}</p>
          </div>

          <div className="hero-word-panel">
            <Girih className="hero-panel-girih" />
            <svg
              className="hero-word-svg"
              viewBox="0 0 360 190"
              aria-hidden="true"
              focusable="false"
            >
              <text
                className="hero-word-base"
                x={180}
                y={111}
                textAnchor="middle"
                direction="rtl"
                fontFamily='"Aref Ruqaa", "Amiri", serif'
                fontSize={91}
              >
                {ar.hero.word}
              </text>
              <text
                className="hero-word-outline"
                x={180}
                y={111}
                textAnchor="middle"
                direction="rtl"
                fontFamily='"Aref Ruqaa", "Amiri", serif'
                fontSize={91}
              >
                {ar.hero.word}
              </text>
              <text
                className="hero-word-fill"
                x={180}
                y={111}
                textAnchor="middle"
                direction="rtl"
                fontFamily='"Aref Ruqaa", "Amiri", serif'
                fontSize={91}
              >
                {ar.hero.word}
              </text>
              <path
                className="hero-reed-stroke"
                d="M286 135 C259 147 219 150 175 151 S95 147 75 153"
              />
            </svg>
            <TwinDiamonds className="hero-panel-diamonds" />
          </div>

          <ul className="hero-ledger">
            {ar.hero.ledger.map((item) => (
              <li className="hero-ledger-item" key={item}>
                {item}
              </li>
            ))}
          </ul>

          <a className="hero-scroll-cue" href="#numbers">
            <span>{ar.hero.cue}</span>
            <ArrowDown className="hero-scroll-arrow" />
          </a>
        </div>
      </div>
      <Divider name="hero" />
    </section>
  );
}
