import type { MouseEvent } from "react";
import { ar } from "../content/ar";
import { ArrowUp, FooterRule } from "../components/ornaments";

export function Footer() {
  const handleBackToTop = (event: MouseEvent<HTMLAnchorElement>) => {
    const heroSection = document.getElementById("hero");
    const heroHeading =
      document.getElementById("hero-title") ??
      document.querySelector<HTMLElement>("#hero h1");
    const scrollTarget = heroSection ?? heroHeading;
    if (!scrollTarget) return;

    event.preventDefault();
    const reducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    scrollTarget.scrollIntoView({
      block: "start",
      behavior: reducedMotion ? "auto" : "smooth",
    });

    const focusTarget = heroHeading ?? heroSection;
    if (focusTarget) {
      if (!focusTarget.hasAttribute("tabindex")) {
        focusTarget.setAttribute("tabindex", "-1");
      }
      focusTarget.focus({ preventScroll: true });
    }
  };

  return (
    <footer className="site-footer" data-surface="dark">
      <div className="wrap">
        <div className="footer-grid">
          <div className="footer-colophon">
            <FooterRule className="footer-rule-svg" />
            <p className="footer-project">{ar.footer.project}</p>
            <p className="footer-credit">
              <span className="footer-credit-line">
                <bdi lang="en" dir="ltr">
                  {ar.footer.creditLine1}
                </bdi>
              </span>
              <span className="footer-credit-line">
                <bdi lang="en" dir="ltr">
                  {ar.footer.creditLine2}
                </bdi>
              </span>
            </p>
            <p className="footer-author">{ar.footer.school}</p>
            <p className="footer-disclaimer">{ar.footer.disclaimer}</p>
          </div>

          <div className="footer-back-wrap">
            <a
              href="#hero"
              className="footer-back-link"
              onClick={handleBackToTop}
            >
              <span>{ar.footer.backToTop}</span>
              <ArrowUp className="footer-back-arrow" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
