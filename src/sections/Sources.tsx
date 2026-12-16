import { ar } from "../content/ar";
import { Reveal } from "../components/Reveal";
import { Divider } from "../components/ornaments";

export function Sources() {
  return (
    <section id="sources" aria-labelledby="sources-title">
      <div className="wrap">
        <Reveal as="header" className="sources-header" index={0}>
          <p className="eyebrow">{ar.sources.eyebrow}</p>
          <h2 id="sources-title">{ar.sources.title}</h2>
          <p className="lead">{ar.sources.lead}</p>
          <p className="sources-access-date">{ar.sources.accessDate}</p>
        </Reveal>

        <Reveal as="div" index={1}>
          <ol className="sources-list">
            {ar.sources.items.map((item, index) => (
              <li key={item.url} className="source-item">
                <span className="source-num" aria-hidden="true">
                  {ar.sources.numerals[index]}
                </span>
                <a
                  className="source-link"
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="source-link-title">{item.label}</span>
                  <span className="source-link-meta">
                    <bdi dir="ltr" className="source-domain">
                      {item.domain}
                    </bdi>
                    <svg
                      className="source-ext-icon"
                      width={14}
                      height={14}
                      viewBox="0 0 16 16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M6.5 3.5H3.5v9h9v-3" />
                      <path d="M9.5 3.5h3v3" />
                      <path d="M7.5 8.5l5-5" />
                    </svg>
                    <span className="sr-only"> ({ar.sources.externalHint})</span>
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>

      <Divider name="sources" />
    </section>
  );
}
