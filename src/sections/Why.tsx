import { ar } from "../content/ar";
import { Divider, DossierSeal } from "../components/ornaments";
import { Reveal } from "../components/Reveal";

export function Why() {
  return (
    <section id="why" aria-labelledby="why-title">
      <div className="wrap">
        <div className="why-header">
          <p className="eyebrow">{ar.why.eyebrow}</p>
          <h2 id="why-title">{ar.why.title}</h2>
          <p className="lead">{ar.why.lead}</p>
        </div>

        <ol className="dossier-list">
          {ar.why.documents.map((doc, index) => (
            <Reveal as="li" index={index} className="dossier-doc" key={doc.date}>
              <div className="dossier-body">
                <h3 className="dossier-title">{doc.title}</h3>
                <p className="dossier-text">{doc.body}</p>
              </div>
              <div className="dossier-meta">
                <span className="dossier-date">
                  <bdi>{doc.date}</bdi>
                </span>
                <DossierSeal kind={doc.seal} className="dossier-seal" />
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
      <Divider name="why" />
    </section>
  );
}
