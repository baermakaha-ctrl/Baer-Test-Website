/* Mesh-gradient background + momentum scrolling (all pages).
   Same shader as @paper-design/shaders-react's <MeshGradient>, mounted via the
   framework-agnostic core so the static site needs no React build. */

const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ── Mesh gradient background ─────────────────────────────────────────────
   Palette: black-dominant per the brand rule, swirling up through deep navy
   into the hero sky blues (#1457C2 → #418EC7). */
(async () => {
  const host = document.getElementById("bg-paths");
  if (!host) return;
  try {
    const { ShaderMount, getShaderColorFromString, meshGradientFragmentShader } =
      await import("https://esm.sh/@paper-design/shaders@0.0.77");
    // black-weighted: three dark stops keep the page reading black overall
    const colors = ["#000000", "#02070E", "#04101F", "#0A2A5E", "#1457C2", "#418EC7"];
    document.getElementById("bg-svg")?.remove(); // shader replaces the flowing lines
    new ShaderMount(
      host,
      meshGradientFragmentShader,
      {
        u_colors: colors.map(getShaderColorFromString),
        u_colorsCount: colors.length,
        u_distortion: 0.8,
        u_swirl: 0.2,
        u_grainMixer: 0,
        u_grainOverlay: 0,
        u_fit: 2, // cover
        u_rotation: 0,
        u_scale: 1,
        u_offsetX: 0,
        u_offsetY: 0,
        u_originX: 0.5,
        u_originY: 0.5,
        u_worldWidth: 0,
        u_worldHeight: 0,
      },
      undefined,
      REDUCED ? 0 : 0.5
    );
  } catch (e) {
    /* CDN unreachable: the flowing-lines SVG stays as the fallback background */
  }
})();

/* ── Momentum scrolling ───────────────────────────────────────────────────
   Lerp-eased wheel scrolling (Lenis-style). Wheel only — touch and keyboard
   keep native behavior; external scrolls (anchors, scrollbar) re-sync. */
if (!REDUCED && matchMedia("(hover: hover) and (pointer: fine)").matches) {
  const maxScroll = () => document.documentElement.scrollHeight - innerHeight;
  let target = scrollY;
  let current = scrollY;
  let raf = null;

  addEventListener(
    "wheel",
    (e) => {
      if (e.ctrlKey || e.metaKey) return; // pinch-zoom
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; // horizontal (card rail)
      e.preventDefault();
      const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      target = Math.max(0, Math.min(maxScroll(), target + dy));
      if (!raf) raf = requestAnimationFrame(step);
    },
    { passive: false }
  );

  // Keyboard, scrollbar, or anchor scrolls: adopt the new position.
  addEventListener(
    "scroll",
    () => {
      if (Math.abs(scrollY - current) > 1.5) target = current = scrollY;
    },
    { passive: true }
  );

  function step() {
    current += (target - current) * 0.05; // lower = longer, slower glide
    if (Math.abs(target - current) < 0.5) {
      current = target;
      raf = null;
    } else {
      raf = requestAnimationFrame(step);
    }
    scrollTo({ top: current, behavior: "instant" });
  }
}
