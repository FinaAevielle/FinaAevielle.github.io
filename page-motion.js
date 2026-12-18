/* Aevielle — elements softly appear as they enter the viewport and fade away as they leave. */
(() => {
  const selector = [
    "main > section",
    "main > .section",
    ".page > section",
    ".hero-card",
    ".hero-art",
    ".panel",
    ".project",
    ".game-card",
    ".stat-card",
    ".music-player",
    ".socials",
    ".book-card",
    ".book-cover",
    ".about-library",
    ".login-card",
    ".desk",
    ".reader-tools",
    ".book-stage",
    ".reader-navigation",
    "footer"
  ].join(",");

  const initScrollReveal = () => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const items = [...document.querySelectorAll(selector)].filter((element, index, all) => {
      // Avoid animating a card twice when it is already contained by a reveal section.
      return !all.some(other => other !== element && other.contains(element) &&
        (other.matches("main > section, main > .section, .page > section, .panel-grid")));
    });

    if (reduceMotion || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        const element = entry.target;
        if (entry.isIntersecting) {
          element.classList.remove("aevielle-hidden");
          element.classList.add("aevielle-visible");
        } else {
          element.classList.remove("aevielle-visible");
          element.classList.add("aevielle-hidden");
        }
      });
    }, {
      threshold: 0.08,
      rootMargin: "0px 0px -6% 0px"
    });

    items.forEach(element => {
      element.classList.add("aevielle-reveal", "aevielle-hidden");
      observer.observe(element);
    });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initScrollReveal, { once: true });
  } else {
    initScrollReveal();
  }

  // Recalculate after a browser restores a page from its back/forward cache.
  window.addEventListener("pageshow", event => {
    if (event.persisted) initScrollReveal();
  });
})();
