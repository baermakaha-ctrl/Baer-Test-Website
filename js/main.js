// ── Loader + hero reveal ──────────────────────────────────────────────────────
const MIN_LOADER_TIME = 1600;
const loadStart = Date.now();

function revealHero() {
  document.getElementById("hero-image").classList.add("reveal");

  document.querySelectorAll(".hero-stagger").forEach((el, i) => {
    setTimeout(() => el.classList.add("visible"), 200 + i * 150);
  });

  // Sweep the NECESSITIES highlight just after the headline fades in
  setTimeout(() => {
    document.getElementById("necessities-highlight").classList.add("swept");
  }, 750);
}

function hideLoaderAndReveal() {
  const elapsed = Date.now() - loadStart;
  const remaining = Math.max(0, MIN_LOADER_TIME - elapsed);
  setTimeout(() => {
    document.getElementById("loader-screen").classList.add("hidden");
    revealHero();
  }, remaining);
}

window.addEventListener("load", hideLoaderAndReveal);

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
          `background:${i % 2 ? "#1FA858" : "#1457C2"};pointer-events:none;z-index:100;` +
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
