/* Aevielle — replay the gentle entrance on each document visit. */
(() => {
  const playEntrance = () => {
    const page = document.body;
    if (!page) return;
    page.classList.remove("aevielle-page-enter");
    void page.offsetWidth;
    page.classList.add("aevielle-page-enter");
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", playEntrance, { once: true });
  } else {
    playEntrance();
  }

  // Pages restored from the browser's back/forward cache need a fresh entrance.
  window.addEventListener("pageshow", event => {
    if (event.persisted) playEntrance();
  });
})();
