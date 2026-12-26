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

  // Mark the current navigation destination without changing existing routing.
  const path = location.pathname.replace(/\/$/, "") || "/";
  document.querySelectorAll(".nav-links a, .topbar nav a").forEach(link => {
    try {
      const target = new URL(link.href, location.href);
      const targetPath = target.pathname.replace(/\/$/, "") || "/";
      if (targetPath === path && target.hash === location.hash) {
        link.setAttribute("aria-current", "page");
      }
    } catch { /* Ignore non-URL navigation items. */ }
  });

  // Keep the mobile menu keyboard and touch friendly on pages using the shared header.
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav-links");
  if (toggle && nav) {
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && nav.classList.contains("open")) {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
  }
})();
