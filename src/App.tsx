import { useRef, type MouseEvent } from "react";
import { ar } from "./content/ar";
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
import { Watch } from "./sections/Watch";
import { Sources } from "./sections/Sources";
import { Footer } from "./sections/Footer";

export function App() {
  const mainRef = useRef<HTMLElement>(null);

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
        <Watch />
        <Sources />
      </main>
      <Footer />
    </>
  );
}
