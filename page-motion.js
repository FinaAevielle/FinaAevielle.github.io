/* Aevielle — accessible page entrance and one-time viewport reveals. */
(() => {
  const selector = [
    "main > section", "main > .section", ".page > section", ".hero-card",
    ".hero-art", ".panel", ".project", ".game-card", ".stat-card",
    ".music-player", ".socials", ".book-card", ".book-cover",
    ".about-library", ".login-card", ".desk", ".reader-tools",
    ".book-stage", ".reader-navigation", "footer"
  ].join(",");

  let revealObserver = null;
  const prefersReducedMotion = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const startPageEntrance = () => {
    if (document.body && !prefersReducedMotion()) {
      document.body.classList.add("aevielle-page-enter");
    } else {
      document.body?.classList.remove("aevielle-page-enter");
    }
  };

  const initScrollReveal = () => {
    revealObserver?.disconnect();
    revealObserver = null;

    const items = [...document.querySelectorAll(selector)].filter((element, index, all) =>
      !all.some(other => other !== element && other.contains(element) &&
        other.matches("main > section, main > .section, .page > section, .panel-grid"))
    );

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

    const pendingItems = items.filter(element => !element.classList.contains("aevielle-visible"));
    if (!pendingItems.length) return;

    revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove("aevielle-hidden");
        entry.target.classList.add("aevielle-visible");
        revealObserver?.unobserve(entry.target);
      });
    }, { threshold: 0.01, rootMargin: "0px 0px -5% 0px" });

    pendingItems.forEach(element => {
      element.classList.add("aevielle-reveal", "aevielle-hidden");
      revealObserver.observe(element);
    });
  };

  startPageEntrance();
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initScrollReveal, { once: true });
  } else {
    initScrollReveal();
  }

  window.addEventListener("pageshow", event => {
    if (event.persisted) {
      startPageEntrance();
      initScrollReveal();
    }
  });

  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  motionPreference.addEventListener?.("change", event => {
    if (event.matches) {
      revealObserver?.disconnect();
      revealObserver = null;
      document.querySelectorAll(".aevielle-reveal, .aevielle-hidden").forEach(element => {
        element.classList.remove("aevielle-reveal", "aevielle-hidden");
        element.classList.add("aevielle-visible");
      });
      document.body?.classList.remove("aevielle-page-enter");
    }
  });
})();