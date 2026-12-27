/* STARLIGHT OBSERVATORY — no client-side secrets or fabricated metrics. */
(() => {
  const title = document.getElementById("observatory-title");
  if (!title) return;
  // Metrics remain unavailable until a real analytics source is configured.
  document.documentElement.dataset.analyticsState = "awaiting-connection";
})();
