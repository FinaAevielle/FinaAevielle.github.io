/* Aevielle — page entrance and viewport-aware reveal motion. */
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

  let revealObserver = null;

  const prefersReducedMotion = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const startPageEntrance = () => {
    if (!prefersReducedMotion() && document.body) {
      document.body.classList.add("aevielle-page-enter");
    }
  };

  const initScrollReveal = () => {
    if (revealObserver) {
      revealObserver.disconnect();
      revealObserver = null;
    }

    const items = [...document.querySelectorAll(selector)].filter((element, index, all) => {
      // Prefer the containing section over animating its child cards separately.
      return !all.some(other => other !== element && other.contains(element) &&
        other.matches("main > section, main > .section, .page > section, .panel-grid"));
    });

    if (prefersReducedMotion()) {
      items.forEach(element => {
        element.classList.remove("aevielle-reveal", "aevielle-hidden");
        element.classList.add("aevielle-visible");
      });
      return;
    }

    if (!("IntersectionObserver" in window)) {
      items.forEach(element => {
        element.classList.remove("aevielle-hidden");
        element.classList.add("aevielle-reveal", "aevielle-visible");
      });
      return;
    }

    revealObserver = new IntersectionObserver(entries => {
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
      threshold: 0.01,
      rootMargin: "0px 0px -5% 0px"
    });

    items.forEach(element => {
      element.classList.add("aevielle-reveal", "aevielle-hidden");
      revealObserver.observe(element);
    });
  };

  // This file is loaded at the end of each page, so the body is available.
  startPageEntrance();

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initScrollReveal, { once: true });
  } else {
    initScrollReveal();
  }

  // Re-observe after a page is restored from the browser back/forward cache.
  window.addEventListener("pageshow", event => {
    if (event.persisted) {
      startPageEntrance();
      initScrollReveal();
    }
  });
})();
