import { useEffect, useRef, type MouseEvent } from "react";
import { ar, SITE_NAME } from "./content/ar";
import { OrnamentDefs } from "./components/ornaments";
import { Header } from "./sections/Header";
import { Hero } from "./sections/Hero";
import { Numbers } from "./sections/Numbers";
import { Why } from "./sections/Why";
import { Timeline } from "./sections/Timeline";
import { Letter } from "./sections/Letter";
import { NameStudio } from "./sections/NameStudio";
import { Voices } from "./sections/Voices";
import { Fix } from "./sections/Fix";
import { Poetry } from "./sections/Poetry";
import { Words } from "./sections/Words";
import { Sources } from "./sections/Sources";
import { Footer } from "./sections/Footer";

function isHomePath(): boolean {
  if (typeof window === "undefined") {
    return true;
  }
  const normalized = window.location.pathname.replace(/\/+$/, "") || "/";
  return normalized === "/" || normalized === "/index.html";
}

export function App() {
  const mainRef = useRef<HTMLElement>(null);
  const isHome = isHomePath();

  useEffect(() => {
    if (!isHome) {
      document.title = `${ar.notFound.code} — ${SITE_NAME}`;
    }
  }, [isHome]);

  useEffect(() => {
    if (!isHome || !window.location.hash) return;
    const id = decodeURIComponent(window.location.hash.slice(1));
    document.getElementById(id)?.scrollIntoView({ block: "start" });
  }, [isHome]);

  if (!isHome) {
    return (
      <>
        <OrnamentDefs />
        <main
          id="main"
          className="not-found-page"
          aria-labelledby="not-found-title"
          tabIndex={-1}
        >
          <section className="not-found-card">
            <p className="not-found-code" aria-hidden="true">
              {ar.notFound.code}
            </p>
            <h1 id="not-found-title" className="not-found-title">
              {ar.notFound.title}
            </h1>
            <p className="not-found-body">{ar.notFound.body}</p>
            <a className="not-found-btn" href="/">
              {ar.notFound.backHome}
            </a>
          </section>
        </main>
      </>
    );
  }

  function handleSkip(event: MouseEvent<HTMLAnchorElement>) {
    const target = mainRef.current;
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ block: "start" });
    target.focus({ preventScroll: true });
  }

  return (
    <>
      <a className="skip-link" href="#main" onClick={handleSkip}>
        {ar.nav.skip}
      </a>
      <OrnamentDefs />
      <Header />
      <main id="main" ref={mainRef} tabIndex={-1}>
        <Hero />
        <Numbers />
        <Why />
        <Timeline />
        <Letter />
        <NameStudio />
        <Voices />
        <Fix />
        <Poetry />
        <Words />
        <Sources />
      </main>
      <Footer />
    </>
  );
}
