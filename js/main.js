console.log("[baer] intro build v9 — sky fade-up (inline trigger, bypasses Tailwind class observer)");

// ── Sky intro: logo assembly → descent → hero reveal ──────────────────────────
const ASSEMBLE_HOLD = 2300;   // ms from page load until descent may start
const VIDEO_WAIT_CAP = 4000;  // never hold the sky longer than this for buffering

function revealHero() {
  document.querySelectorAll(".hero-stagger").forEach((el, i) => {
    setTimeout(() => el.classList.add("visible"), 200 + i * 150);
  });

  // Sweep the tagline highlight just after the headline fades in
  setTimeout(() => {
    document.getElementById("necessities-highlight").classList.add("swept");
  }, 750);
}

(function skyIntro() {
  const loader = document.getElementById("loader-screen");
  const logoLayer = document.getElementById("intro-logo-layer");
  const logo = logoLayer.querySelector(".intro-logo");
  const chip = document.querySelector(".logo-chip");
  const video = document.getElementById("hero-image");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Split the wordmark into per-letter spans for the assembly animation
  const lines = [
    ["intro-line-1", "BAER"],
    ["intro-line-2", "NECESSITIES"],
  ];
  let letterCount = 0;
  lines.forEach(([id, word]) => {
    const el = document.getElementById(id);
    word.split("").forEach((ch) => {
      const s = document.createElement("span");
      s.className = "il";
      s.textContent = ch;
      s.style.setProperty("--d", (0.12 + letterCount * 0.055).toFixed(3) + "s");
      el.appendChild(s);
      letterCount++;
    });
  });

  // Video is visible beneath the sky from the start, so the wipe reveals it
  video.classList.add("reveal");

  // Skip / reduced motion: no flight — hide the wordmark, show the chip at once
  function dockInstant() {
    logoLayer.style.display = "none";
    if (chip) { chip.style.transition = "none"; chip.style.opacity = "1"; }
  }

  // FLIP: fly the centered wordmark onto the nav chip's box and crossfade into it.
  // transform-origin is top-left, so translating first→last top-left and scaling
  // by the width ratio lands the block on the chip regardless of scale.
  function flipToChip() {
    if (!chip) { logoLayer.style.display = "none"; return; }
    const first = logo.getBoundingClientRect();
    const last = chip.getBoundingClientRect();
    const scale = last.width / first.width;
    logo.style.transform =
      `translate(${last.left - first.left}px, ${last.top - first.top}px) scale(${scale})`;
    logoLayer.classList.add("flying"); // fades the flying wordmark out over the last ~30%
    chip.classList.add("chip-in");     // fades the real chip in over the same window
    function onEnd(e) {
      if (e.propertyName !== "transform") return;
      logoLayer.style.display = "none";
      logo.removeEventListener("transitionend", onEnd);
    }
    logo.addEventListener("transitionend", onEnd);
    setTimeout(() => { logoLayer.style.display = "none"; }, 1850); // safety if transitionend is missed
  }

  if (reduced) {
    logoLayer.querySelectorAll(".il").forEach((s) => s.classList.add("assembled"));
    dockInstant();
    loader.classList.add("hidden");
    revealHero();
    return;
  }

  requestAnimationFrame(() =>
    requestAnimationFrame(() =>
      logoLayer.querySelectorAll(".il").forEach((s) => s.classList.add("assembled"))
    )
  );

  let descended = false;
  function descend(instant) {
    if (descended) return;
    descended = true;
    if (instant) dockInstant();
    else flipToChip();
    // Drive the exit with INLINE styles, not a CSS class. Tailwind's CDN runtime
    // rebuilds its stylesheet on every class mutation, which cancels an in-flight
    // CSS transition — that's why the class-based exit snapped while the wordmark
    // (transitioned too, but triggered by an inline style) animates fine.
    // Defer one frame so the class changes inside flipToChip() settle first.
    loader.style.pointerEvents = "none";
    if (instant) loader.style.transitionDuration = "0.4s";
    requestAnimationFrame(() => {
      loader.style.opacity = "0";
      loader.style.transform = "translateY(-100%)";
    });
    loader.addEventListener("transitionend", () => { loader.style.visibility = "hidden"; }, { once: true });
    revealHero();
  }

  // Descend when the hold has elapsed AND the video can play (capped wait)
  const holdDone = new Promise((r) => setTimeout(r, ASSEMBLE_HOLD));
  const videoReady = new Promise((r) => {
    if (video.readyState >= 3) return r();
    video.addEventListener("canplay", r, { once: true });
    setTimeout(r, VIDEO_WAIT_CAP);
  });
  Promise.all([holdDone, videoReady]).then(() => descend(false));

  // Any input skips the intro instantly (fast fade, no flight).
  // Guard: once the exit is underway, input must not restart or shorten the
  // running fade — a trackpad tick mid-fade used to snap the sky to done.
  ["wheel", "touchstart", "keydown", "pointerdown"].forEach((ev) =>
    window.addEventListener(
      ev,
      () => {
        if (descended) return;
        descend(true); // fast exit; duration set inline inside descend()
      },
      { once: true, passive: true }
    )
  );
})();

// ── IntersectionObserver: scroll highlights + fade-ups ────────────────────────
(function () {
  if (!window.IntersectionObserver) return;

  const highlightObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        setTimeout(() => e.target.classList.add("swept"), 250);
        highlightObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.6 });
  document.querySelectorAll(".scroll-highlight").forEach((el) => highlightObs.observe(el));

  const fadeObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("visible");
        fadeObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll(".fade-up").forEach((el) => fadeObs.observe(el));
})();

// ── Background flowing paths (BackgroundPaths) ────────────────────────────────
(function () {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.getElementById("bg-svg");
  if (!svg) return;

  [1, -1].forEach((position) => {
    for (let i = 0; i < 36; i++) {
      const p = i * 5 * position;
      const d =
        `M-${380 - p} -${189 + i * 6}` +
        `C-${380 - p} -${189 + i * 6} -${312 - p} ${216 - i * 6} ${152 - p} ${343 - i * 6}` +
        `C${616 - p} ${470 - i * 6} ${684 - p} ${875 - i * 6} ${684 - p} ${875 - i * 6}`;
      const path = document.createElementNS(ns, "path");
      path.setAttribute("d", d);
      path.setAttribute("stroke", "white");
      path.setAttribute("stroke-width", String(0.5 + i * 0.03));
      path.setAttribute("fill", "none");
      path.style.cssText =
        `stroke-dasharray:500 2000;opacity:${(0.04 + i * 0.007).toFixed(3)};` +
        `animation:bgPathFlow ${(20 + Math.random() * 10).toFixed(1)}s linear ` +
        `${(-Math.random() * 30).toFixed(1)}s infinite`;
      svg.appendChild(path);
    }
  });
})();

// ── Particle burst on CTA click ───────────────────────────────────────────────
(function () {
  function spawnParticles(anchor) {
    anchor.addEventListener("click", () => {
      const rect = anchor.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      for (let i = 0; i < 8; i++) {
        const p = document.createElement("div");
        const angle = (i / 8) * Math.PI * 2;
        const dist = 40 + Math.random() * 25;
        const tx = Math.cos(angle) * dist;
        const ty = Math.sin(angle) * dist;
        p.style.cssText =
          `position:fixed;left:${cx}px;top:${cy}px;width:5px;height:5px;border-radius:50%;` +
          `background:${i % 2 ? "#418EC7" : "#1457C2"};pointer-events:none;z-index:100;` +
          `transform:translate(-50%,-50%);transition:transform 0.55s ease-out,opacity 0.55s ease-out;`;
        document.body.appendChild(p);
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            p.style.transform = `translate(calc(-50% + ${tx}px),calc(-50% + ${ty}px)) scale(0)`;
            p.style.opacity = "0";
            setTimeout(() => p.remove(), 600);
          })
        );
      }
    });
  }
  document.querySelectorAll(".btn-dark").forEach(spawnParticles);
})();
