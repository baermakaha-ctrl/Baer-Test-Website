import puppeteer from "puppeteer";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(ROOT, "temporary screenshots");

const url = process.argv[2];
const label = process.argv[3];

if (!url) {
  console.error("Usage: node screenshot.mjs <url> [label]");
  process.exit(1);
}

fs.mkdirSync(OUT_DIR, { recursive: true });

function nextScreenshotPath() {
  const existing = fs
    .readdirSync(OUT_DIR)
    .map((f) => f.match(/^screenshot-(\d+)/))
    .filter(Boolean)
    .map((m) => parseInt(m[1], 10));
  const n = existing.length ? Math.max(...existing) + 1 : 1;
  const suffix = label ? `-${label}` : "";
  return path.join(OUT_DIR, `screenshot-${n}${suffix}.png`);
}

const browser = await puppeteer.launch();
const page = await browser.newPage();
await page.setViewport({ width: 430, height: 932, deviceScaleFactor: 2 });
await page.goto(url, { waitUntil: "networkidle0" });

// Scroll through the full page first so any scroll-triggered reveal
// animations fire before the screenshot is taken. Force instant scrolling
// so `scroll-behavior: smooth` doesn't leave the page mid-animation.
await page.evaluate(async () => {
  const previousBehavior = document.documentElement.style.scrollBehavior;
  document.documentElement.style.scrollBehavior = "auto";

  const distance = 400;
  const delay = (ms) => new Promise((r) => setTimeout(r, ms));
  let scrolled = 0;
  while (scrolled < document.body.scrollHeight) {
    window.scrollBy(0, distance);
    scrolled += distance;
    await delay(120);
  }
  window.scrollTo(0, 0);
  await delay(150);

  document.documentElement.style.scrollBehavior = previousBehavior;
});

// fullPage screenshots resize the viewport to the document's full height,
// which breaks position:fixed elements (they render at the wrong spot, or
// not at all, and off-screen ones can blow out the captured width). Pin
// on-screen fixed elements to absolute; hide off-screen ones entirely.
await page.evaluate(() => {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  document.querySelectorAll("*").forEach((el) => {
    if (getComputedStyle(el).position !== "fixed") return;
    const rect = el.getBoundingClientRect();
    const offscreen = rect.right <= 0 || rect.left >= vw || rect.bottom <= 0 || rect.top >= vh;
    if (offscreen) {
      el.style.display = "none";
    } else {
      el.style.position = "absolute";
      el.style.top = `${rect.top + window.scrollY}px`;
      el.style.left = `${rect.left + window.scrollX}px`;
    }
  });
});

const outPath = nextScreenshotPath();
await page.screenshot({ path: outPath, fullPage: true });
await browser.close();

console.log(`Saved ${outPath}`);
