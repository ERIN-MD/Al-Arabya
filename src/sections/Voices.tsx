import { ar } from "../content/ar";
import { DialectTabs } from "../components/DialectTabs";
import { Reveal } from "../components/Reveal";
import { ArabiziDots, Divider, VoicesComparisonBars } from "../components/ornaments";

export function Voices() {
  return (
    <section id="voices" aria-labelledby="voices-title">
      <div className="wrap">
        <header className="voices-header">
          <span className="voices-header-rule" aria-hidden="true" />
          <p className="eyebrow">{ar.voices.eyebrow}</p>
          <h2 id="voices-title">{ar.voices.title}</h2>
          <p className="lead">{ar.voices.lead}</p>
        </header>

        <DialectTabs />

        <div className="voices-commentary">
          {ar.voices.commentary.map((card, index) => {
            const isSpoken = card.id === "spokenVsWritten";
            return (
              <Reveal
                key={card.id}
                as="article"
                index={index}
                className={
                  isSpoken
                    ? "commentary-card commentary-card--spoken"
                    : "commentary-card commentary-card--arabizi"
                }
              >
                <div className="commentary-body">
                  <h3 className="commentary-title">{card.title}</h3>
                  <p className="commentary-text">{card.body}</p>
                </div>
                {isSpoken ? (
                  <VoicesComparisonBars className="commentary-bars-svg" />
                ) : (
                  <ArabiziDots className="commentary-dots" />
                )}
              </Reveal>
            );
          })}
        </div>
      </div>

      <Divider name="voices" />
    </section>
  );
}
