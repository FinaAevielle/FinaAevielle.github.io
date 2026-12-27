(() => {
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".menu-toggle");
  const links = document.querySelector(".nav-links");

  const updateHeader = () => header?.classList.toggle("scrolled", window.scrollY > 18);
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  const closeMenu = (restoreFocus = false) => {
    if (!toggle || !links) return;
    const wasOpen = links.classList.contains("open");
    links.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open navigation");
    if (restoreFocus && wasOpen) toggle.focus();
  };

  if (toggle && links) {
    toggle.addEventListener("click", () => {
      const open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    });

    links.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => closeMenu());
    });

    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && links.classList.contains("open")) {
        closeMenu(true);
      }
    });

    document.addEventListener("pointerdown", event => {
      if (links.classList.contains("open") &&
          !links.contains(event.target) && !toggle.contains(event.target)) {
        closeMenu();
      }
    });

    const desktopQuery = window.matchMedia("(min-width: 761px)");
    desktopQuery.addEventListener?.("change", event => {
      if (event.matches) closeMenu();
    });
  }

  const canvas = document.getElementById("stardust");
  const ctx = canvas?.getContext("2d");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (canvas && ctx && !reducedMotion.matches) {
    let stars = [];
    let frame = 0;
    let running = false;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = innerWidth * dpr;
      canvas.height = innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = Array.from({ length: Math.min(65, Math.floor(innerWidth / 20)) }, () => ({
        x: Math.random() * innerWidth,
        y: Math.random() * innerHeight,
        r: Math.random() * 1.25 + .25,
        a: Math.random() * .45 + .12,
        s: Math.random() * .12 + .025,
        p: Math.random() * 6
      }));
    };

    const draw = () => {
      if (running || document.hidden) return;
      running = true;
      const tick = () => {
        ctx.clearRect(0, 0, innerWidth, innerHeight);
        for (const star of stars) {
          star.y -= star.s;
          star.p += .012;
          if (star.y < 0) star.y = innerHeight;
          ctx.beginPath();
          ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(205,226,239," + (star.a * (.65 + .35 * Math.sin(star.p))) + ")";
          ctx.fill();
        }
        if (!document.hidden && !reducedMotion.matches) frame = requestAnimationFrame(tick);
        else running = false;
      };
      frame = requestAnimationFrame(tick);
    };

    const stop = () => {
      cancelAnimationFrame(frame);
      running = false;
    };
    resize();
    draw();
    addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", () => document.hidden ? stop() : draw());
    reducedMotion.addEventListener?.("change", event => event.matches ? stop() : draw());
  }

  document.addEventListener("click", event => {
    const target = event.target.closest?.("a,button");
    if (!target || reducedMotion.matches) return;
    const mark = document.createElement("span");
    mark.className = "sparkle";
    mark.textContent = "✧";
    mark.style.left = event.clientX + "px";
    mark.style.top = event.clientY + "px";
    document.body.append(mark);
    window.setTimeout(() => mark.remove(), 1050);
  });

  const audio = document.getElementById("audio");
  const play = document.getElementById("playButton");
  const status = document.getElementById("trackStatus");
  const fill = document.getElementById("progressFill");
  const progress = document.getElementById("audioProgress");
  const trackTime = document.getElementById("trackTime");

  const formatTime = seconds => {
    if (!Number.isFinite(seconds)) return "--:--";
    const value = Math.max(0, Math.floor(seconds));
    return Math.floor(value / 60) + ":" + String(value % 60).padStart(2, "0");
  };

  const updateProgress = () => {
    if (!audio || !progress || !fill) return;
    const percent = audio.duration ? Math.min(100, (audio.currentTime / audio.duration) * 100) : 0;
    fill.style.width = percent + "%";
    progress.setAttribute("aria-valuenow", String(Math.round(percent)));
    progress.setAttribute("aria-valuetext", Math.round(percent) + " percent played");
    if (trackTime) trackTime.textContent = formatTime(audio.currentTime) + " / " + formatTime(audio.duration);
  };

  play?.addEventListener("click", async () => {
    if (!audio?.getAttribute("src")) {
      if (status) status.textContent = "No audio file is available yet.";
      return;
    }
    if (audio.paused) {
      try {
        await audio.play();
      } catch {
        if (status) status.textContent = "Unable to play the audio file. Please try again.";
      }
    } else {
      audio.pause();
    }
  });

  audio?.addEventListener("loadedmetadata", updateProgress);
  audio?.addEventListener("timeupdate", updateProgress);
  audio?.addEventListener("play", () => {
    if (play) {
      play.textContent = "Ⅱ";
      play.setAttribute("aria-label", "Pause music");
      play.setAttribute("aria-pressed", "true");
    }
    if (status) status.textContent = "Now playing";
  });
  audio?.addEventListener("pause", () => {
    if (play) {
      play.textContent = "▶";
      play.setAttribute("aria-label", "Play music");
      play.setAttribute("aria-pressed", "false");
    }
    if (status && !audio.ended) status.textContent = "Paused";
  });
  audio?.addEventListener("ended", () => {
    if (play) {
      play.textContent = "▶";
      play.setAttribute("aria-label", "Play music");
      play.setAttribute("aria-pressed", "false");
    }
    if (status) status.textContent = "Finished — play again?";
    updateProgress();
  });
  audio?.addEventListener("error", () => {
    if (status) status.textContent = "The audio file could not be loaded.";
  });
  updateProgress();

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();