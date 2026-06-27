---
name: liquid_button
description: Drop in the Baer Necessities "liquid glass" CTA button - a frosted, curved-glass button with a pointer-tracked specular highlight that works in Chrome/Safari/Firefox without relying on SVG backdrop-filter (which only Firefox supports). Use whenever the user asks for a "liquid glass button," "glass button," or wants the same button style used on the hero ("Book Appointment").
---

# Liquid Button

A vanilla HTML/CSS/JS glass-morphism button, built for this project's static
Tailwind-CDN setup (no React/shadcn). First built for the hero's
"Book Appointment" CTA in `hero-with-loader.html`.

## Why it looks "liquid" without an SVG filter

True pixel-level refraction (`backdrop-filter: url(#svg-filter)`) only renders
in Firefox. Chrome and Safari silently ignore it. This version fakes the same
feel with three stacked layers instead:

1. **Refraction layer** - heavy `backdrop-filter: blur() saturate() brightness() contrast()`
   so whatever sits behind the button (shader lines, images, gradients) blurs
   and shifts color through it like real glass.
2. **Specular layer** - a `radial-gradient` highlight positioned via CSS
   custom properties (`--mx`, `--my`) that a `pointermove` listener updates,
   so light visibly slides across the surface as the cursor moves - this is
   the detail that actually sells "liquid."
3. **Depth layer** - layered `inset` box-shadows (top highlight, bottom
   shade, left/right edge tints) plus a soft drop shadow to fake curvature.

## Markup

```html
<div id="cta-wrap" class="glass-button-wrap">
  <a href="#book" class="glass-button">
    <span class="glass-button-refraction"></span>
    <span class="glass-button-specular"></span>
    <span class="glass-button-depth"></span>
    <span class="relative">Book Appointment</span>
  </a>
</div>
```

Swap the `<a>` for a `<button>` if it doesn't navigate/scroll anywhere.
Swap the label text and `href`/`#anchor` target per use case.

## CSS

```css
.glass-button-wrap {
  position: relative;
  display: inline-block;
  opacity: 0;
  transform: translateY(8px);
  transition: opacity 0.7s cubic-bezier(0.16, 1, 0.3, 1), transform 0.7s cubic-bezier(0.16, 1, 0.3, 1);
}
.glass-button-wrap.visible {
  opacity: 1;
  transform: translateY(0);
}

.glass-button {
  position: relative;
  isolation: isolate;
  display: inline-flex;
  align-items: center;
  cursor: pointer;
  border-radius: 9999px;
  padding: 0.95rem 2.1rem;
  font-family: "Inter", sans-serif;
  font-weight: 600;
  font-size: 0.95rem;
  letter-spacing: -0.01em;
  color: #15130F;
  text-decoration: none;
  transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1);
}

/* Layer 1: the glass surface - heavy blur/saturate so whatever sits
   behind genuinely warps in color and softness as it passes through. */
.glass-button-refraction {
  position: absolute;
  inset: 0;
  z-index: -3;
  border-radius: 9999px;
  background: rgba(242, 238, 228, 0.12);
  backdrop-filter: blur(20px) saturate(220%) brightness(1.12) contrast(1.08);
  -webkit-backdrop-filter: blur(20px) saturate(220%) brightness(1.12) contrast(1.08);
  transition: background 0.35s ease;
}

/* Layer 2: a soft specular highlight that follows the pointer - the part
   that actually sells "liquid" - light sliding across a curved surface. */
.glass-button-specular {
  position: absolute;
  inset: 0;
  z-index: -2;
  border-radius: 9999px;
  background: radial-gradient(
    120px 90px at var(--mx, 30%) var(--my, 20%),
    rgba(255, 255, 255, 0.55),
    rgba(255, 255, 255, 0) 70%
  );
  mix-blend-mode: screen;
  opacity: 0.8;
  pointer-events: none;
  transition: opacity 0.35s ease;
}

/* Layer 3: edge depth - top highlight, bottom shade, faint outer ring */
.glass-button-depth {
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: 9999px;
  box-shadow:
    inset 0 1px 1px rgba(255, 255, 255, 0.6),
    inset 0 -10px 14px -6px rgba(21, 19, 15, 0.12),
    inset 6px 0 10px -8px rgba(255, 255, 255, 0.4),
    inset -6px 0 10px -8px rgba(21, 19, 15, 0.08),
    0 1px 2px rgba(21, 19, 15, 0.06),
    0 10px 24px -8px rgba(107, 90, 66, 0.38);
  border: 1px solid rgba(21, 19, 15, 0.14);
  transition: box-shadow 0.35s ease, border-color 0.35s ease;
  pointer-events: none;
}

.glass-button-wrap:hover .glass-button {
  transform: translateY(-2px) scale(1.015);
}
.glass-button-wrap:hover .glass-button-refraction {
  background: rgba(242, 238, 228, 0.2);
}
.glass-button-wrap:hover .glass-button-specular {
  opacity: 1;
}
.glass-button-wrap:hover .glass-button-depth {
  border-color: rgba(21, 19, 15, 0.22);
  box-shadow:
    inset 0 1px 1px rgba(255, 255, 255, 0.7),
    inset 0 -10px 14px -6px rgba(21, 19, 15, 0.14),
    inset 6px 0 10px -8px rgba(255, 255, 255, 0.45),
    inset -6px 0 10px -8px rgba(21, 19, 15, 0.1),
    0 2px 4px rgba(21, 19, 15, 0.08),
    0 16px 32px -8px rgba(107, 90, 66, 0.48);
}
.glass-button-wrap:active .glass-button {
  transform: translateY(0) scale(0.985);
}
.glass-button:focus-visible {
  outline: 2px solid #6B5A42;
  outline-offset: 3px;
}

@media (prefers-reduced-motion: reduce) {
  .glass-button-wrap, .glass-button, .glass-button-depth { transition: none; }
}
```

## JS (pointer-tracked specular highlight)

```html
<script>
(function specularTracking() {
  const wrap = document.getElementById("cta-wrap");
  const button = wrap.querySelector(".glass-button");
  button.addEventListener("pointermove", (e) => {
    const rect = button.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * 100;
    const my = ((e.clientY - rect.top) / rect.height) * 100;
    button.style.setProperty("--mx", `${mx}%`);
    button.style.setProperty("--my", `${my}%`);
  });
})();
</script>
```

If reusing this multiple times on one page, give each `.glass-button-wrap`
a unique `id` and loop `document.querySelectorAll(".glass-button-wrap")`
instead of grabbing one by id.

## Customizing per brand

The colors here are this project's brand tokens (`cream #F2EEE4`,
`ink #15130F`, `bronze #6B5A42`). To reuse on a different palette:

- `.glass-button-refraction` background tint -> swap `rgba(242, 238, 228, ...)`
  for the new background/surface color.
- `.glass-button-depth` outer drop shadow color -> swap the
  `rgba(107, 90, 66, ...)` (bronze) tones for the new accent color.
- Text color on `.glass-button` -> swap `#15130F` for the new ink/foreground.
- Specular highlight stays white in almost all cases - that's the "glass"
  catching ambient light, not a brand color.

## Known limitations

- True per-pixel refraction (bending the actual background image/lines) is
  not possible in Chrome/Safari via CSS alone; this fakes the look with
  blur + saturation shift + a moving highlight. If true distortion is a hard
  requirement, it needs a canvas/WebGL approach, not CSS.
- Needs a background with *some* texture or contrast behind it (the shader,
  an image, a gradient) to read as glass. Over a completely flat solid
  background, the blur layer has nothing to distort and it just looks like a
  soft translucent pill.
