# Baer Necessities — Site Reference

## Brand

| | |
|---|---|
| **Name** | Baer Necessities |
| **Tagline** | Web Design, Refined to Its Necessities. |
| **Domain** | baernecessities.com |
| **Phone** | 808-224-0029 |
| **Location** | Remote — serving clients worldwide |
| **Booking link** | https://calendar.app.google/yqSfQvTywwgpD6DH9 |

---

## Colors

| Name | Hex | Usage |
|------|-----|-------|
| Cream | `#F2EEE4` | Loader ring, text |
| Ink / Black | `#000000` | Background |
| Bronze | `#6B5A42` | Divider bar, footer icons |
| Fog | `#A6A095` | Secondary text |
| Kelp Green | `#1FA858` | Highlight gradient start, CTA glow, pills |
| Kelp Blue | `#1457C2` | Highlight gradient end, CTA glow |

---

## Typography

| Role | Font | Weight |
|------|------|--------|
| Display / Headings | Archivo | 500, 600, 700 |
| Body / UI | Inter | 400, 500, 600 |

Google Fonts import:
```
https://fonts.googleapis.com/css2?family=Archivo:wght@500;600;700&family=Inter:wght@400;500;600&display=swap
```

---

## File Structure

```
website design/
├── index.html          ← main page
├── css/
│   └── styles.css      ← all styles
├── js/
│   └── main.js         ← all JavaScript
├── images/
│   ├── hero-kelp.jpg
│   └── hero-kelp.mp4   ← hero background video
└── vercel.json
```

---

## Page Sections

### 1. Hero
- **Left column (60%):** Heading "BAER / NECESSITIES", bronze divider, tagline, CTA button
- **Right column (40%):** Kelp video (`images/hero-kelp.mp4`), diagonal clip-path reveal animation
- CTA: "Book Appointment" → Google Calendar booking link

### 2. Manifesto
- Pill label: "✦ The philosophy"
- Heading: "Most sites are built to impress other designers. Yours should work for your clients."
- Body: "We call it necessities because that's the standard. Strip out everything that doesn't earn its place..."

### 3. Services (2×2 grid)
| Service | Description |
|---------|-------------|
| Custom Websites | Built from scratch, no themes or templates |
| Landing Pages | One page, one job: convert |
| Visual Identity | Color, type, and logo systems |
| Strategy Sessions | Free 30-min call before spending a dollar on design |

---

## Animations

| Animation | How it works |
|-----------|-------------|
| **Loader** | Two morphing rounded rectangles, CSS keyframes, 2.5s loop, fades out after 1.6s min |
| **Hero stagger** | `.hero-stagger` elements fade up one by one, 150ms apart, triggered on load |
| **Image reveal** | `clip-path` diagonal wipe from right → left, 1.2s cubic-bezier |
| **NECESSITIES highlight** | `background-size` sweep from 0% → 100%, kelp gradient, 1.4s ease, 750ms delay |
| **Scroll highlights** | Same sweep effect, triggered by IntersectionObserver at 60% visibility |
| **Fade-up sections** | `.fade-up` elements, IntersectionObserver at 15% visibility, 0.9s ease |
| **Background paths** | 72 SVG paths, `stroke-dashoffset` flow, randomized speed + delay |
| **Particle burst** | 8 particles burst from CTA button on click, green/blue alternating |

---

## Key CSS Classes

| Class | Purpose |
|-------|---------|
| `.kelp-highlight` | Green-to-blue background-size sweep effect |
| `.scroll-highlight` | Same as above but IntersectionObserver-triggered |
| `.hero-stagger` | Fade-up entrance on load |
| `.fade-up` | Scroll-triggered fade-up |
| `.section-fade` | Top/bottom edge fade via `::before`/`::after` |
| `.glass-button-wrap` | CTA button entrance + hover lift |
| `.btn-dark` | The actual button (dark pill with glow) |
| `.service-card` | Service grid cards with hover lift |
| `.glow-blob` | Blurred colored circles for ambient background light |
| `.section-pill` | Green pill label above section headings |

---

## Deployment

- **Platform:** Vercel
- **URL:** https://baer-website-three.vercel.app
- **GitHub:** https://github.com/baermakaha-ctrl/Baer-Test-Website
- **Auto-deploy:** Yes — every push to `main` triggers a new deployment
- **Config:** `vercel.json` uses `@vercel/static` builder

To deploy manually:
```bash
cd ~/Desktop/website\ design
vercel deploy --prod --yes
```
