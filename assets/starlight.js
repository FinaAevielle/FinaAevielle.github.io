/* AEVIELLE: STARLIGHT — lightweight shared interface enhancements. */
(() => {
  const year = document.getElementById("year");
  if (year && !year.textContent.trim()) year.textContent = String(new Date().getFullYear());

  // Display the visitor's own local clock; no location or external service is requested.
  const clock = document.querySelector("[data-st-clock]");
  const clockDate = document.querySelector("[data-st-date]");
  if (clock && clockDate) {
    const updateClock = () => {
      const now = new Date();
      clock.textContent = new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(now);
      clockDate.textContent = new Intl.DateTimeFormat(undefined, { weekday: "short", day: "2-digit", month: "short", year: "numeric" }).format(now);
    };
    updateClock();
    window.setInterval(updateClock, 30000);
  }

  // Mark the active page and, on the home page, the section currently in view.
  const path = location.pathname.replace(/\/$/, "") || "/";
  const navLinks = [...document.querySelectorAll(".nav-links a, .topbar nav a")];
  const normalizedPath = value => value.replace(/\/$/, "") || "/";
  const setCurrent = (active, value) => {
    navLinks.forEach(link => link.removeAttribute("aria-current"));
    active?.setAttribute("aria-current", value);
  };

  const sectionLinks = [];
  navLinks.forEach(link => {
    try {
      const target = new URL(link.href, location.href);
      if (target.origin !== location.origin || normalizedPath(target.pathname) !== path) return;
      if (!target.hash) {
        if (path !== "/") link.setAttribute("aria-current", "page");
        return;
      }
      const id = decodeURIComponent(target.hash.slice(1));
      const section = document.getElementById(id);
      if (section) sectionLinks.push({ link, section });
      if (target.hash === location.hash) setCurrent(link, "location");
    } catch {
      // Ignore malformed or non-navigation links.
    }
  });

  if (sectionLinks.length && "IntersectionObserver" in window) {
    const visible = new Map();
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        const match = sectionLinks.find(item => item.section === entry.target);
        if (!match) return;
        if (entry.isIntersecting) visible.set(match.link, entry.intersectionRatio);
        else visible.delete(match.link);
      });
      const active = [...visible.entries()].sort((a, b) => b[1] - a[1])[0];
      if (active) setCurrent(active[0], "location");
    }, { rootMargin: "-18% 0px -62% 0px", threshold: [0, .15, .35, .6, .85] });
    sectionLinks.forEach(item => observer.observe(item.section));
  }
})();