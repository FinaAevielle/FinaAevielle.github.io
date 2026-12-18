(() => {
  const starNodes = document.querySelectorAll(".constellation .star-node");
  const starCount = document.getElementById("star-count");
  if (starCount) starCount.textContent = String(starNodes.length);

  const canvas = document.getElementById("stardust");
  const ctx = canvas?.getContext("2d");
  if (!canvas || !ctx || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  let stars = [];
  let frame = 0;
  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * ratio;
    canvas.height = window.innerHeight * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    stars = Array.from({ length: Math.min(70, Math.floor(window.innerWidth / 18)) }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      radius: Math.random() * 1.1 + .25,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * .012 + .004
    }));
  };
  const draw = () => {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (const star of stars) {
      star.phase += star.speed;
      const alpha = .18 + (Math.sin(star.phase) + 1) * .18;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(205,226,239,${alpha})`;
      ctx.fill();
    }
    frame = window.requestAnimationFrame(draw);
  };
  const stop = () => window.cancelAnimationFrame(frame);
  resize();
  draw();
  window.addEventListener("resize", resize, { passive: true });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
    else draw();
  });
})();
