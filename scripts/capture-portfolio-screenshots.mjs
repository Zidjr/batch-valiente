import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";
import sharp from "sharp";

const ROOT = process.cwd();
const PROJECT_SLUG = "batch-valiente";
const BASE_PATH = "/batch-valiente";
const PORT = 4173;
const ORIGIN = `http://127.0.0.1:${PORT}`;
const OUT_DIR = path.join(ROOT, "portfolio-screenshots", PROJECT_SLUG);
const WEB_DIR = path.join(OUT_DIR, "web");

async function waitForServer(url, timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.status === 200) return;
    } catch {
      // retry until ready
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`Timed out waiting for preview server at ${url}`);
}

async function launchBrowser() {
  try {
    return await chromium.launch({ channel: "chrome" });
  } catch {
    return await chromium.launch();
  }
}

async function prepareCleanShot(page, { freezeHeroVideo = false } = {}) {
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);

  if (freezeHeroVideo) {
    await page.evaluate(async () => {
      const video = document.querySelector("video");
      if (!video) return;
      if (video.readyState < 2) {
        await Promise.race([
          new Promise((resolve) =>
            video.addEventListener("loadeddata", resolve, { once: true })
          ),
          new Promise((resolve) => setTimeout(resolve, 2500)),
        ]);
      }
      if (video.readyState >= 2 && Number.isFinite(video.duration) && video.duration > 2.2) {
        video.currentTime = 2.0;
        await Promise.race([
          new Promise((resolve) =>
            video.addEventListener("seeked", resolve, { once: true })
          ),
          new Promise((resolve) => setTimeout(resolve, 1500)),
        ]);
        video.pause();
      }
    });
  }

  // Verify every visible image is fully decoded and non-broken
  const broken = await page.evaluate(async () => {
    const imgs = Array.from(document.querySelectorAll("img"));
    for (const img of imgs) {
      const style = getComputedStyle(img);
      if (style.display === "none" || style.visibility === "hidden") continue;
      if (!img.complete) {
        await Promise.race([
          new Promise((resolve) => {
            img.addEventListener("load", resolve, { once: true });
            img.addEventListener("error", resolve, { once: true });
          }),
          new Promise((resolve) => setTimeout(resolve, 5000)),
        ]);
      }
    }
    return imgs
      .filter((img) => {
        const rect = img.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0 && (!img.complete || img.naturalWidth === 0);
      })
      .map((img) => img.src);
  });

  if (broken.length > 0) {
    throw new Error(`Broken visible images before capture: ${broken.join(", ")}`);
  }

  // Hide dev/toast overlays & disable animations/carets for razor-sharp shots
  await page.addStyleTag({
    content: `
      *, *::before, *::after {
        animation-duration: 0s !important;
        animation-delay: 0s !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0s !important;
        transition-delay: 0s !important;
        caret-color: transparent !important;
      }
      nextjs-portal,
      [data-nextjs-toast],
      [data-nextjs-dialog-overlay],
      #__next-build-watcher {
        display: none !important;
      }
    `,
  });

  await page.evaluate(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  });
  await page.waitForTimeout(150);
}

async function generateWebp(inputPath, outputPath, maxWidth, quality = 84) {
  await sharp(inputPath)
    .resize({ width: maxWidth, withoutEnlargement: true })
    .webp({ quality, effort: 6 })
    .toFile(outputPath);
}

async function generateCardCover(heroPath, coverPath) {
  let quality = 84;
  // 2880x1512 matches exact 1200:630 aspect ratio: includes header + full hero wordmark & statement cleanly above bottom CTA bar
  while (quality >= 50) {
    await sharp(heroPath)
      .extract({ left: 0, top: 0, width: 2880, height: 1512 })
      .resize(1200, 630)
      .webp({ quality, effort: 6 })
      .toFile(coverPath);
    const size = fs.statSync(coverPath).size;
    if (size < 180 * 1024) {
      return size;
    }
    quality -= 6;
  }
  return fs.statSync(coverPath).size;
}

async function main() {
  fs.mkdirSync(WEB_DIR, { recursive: true });

  const serverProc = spawn("node", ["scripts/serve-out.mjs"], {
    cwd: ROOT,
    env: { ...process.env, PORT: String(PORT) },
    stdio: "pipe",
  });

  let browser;
  try {
    await waitForServer(`${ORIGIN}${BASE_PATH}/`);
    browser = await launchBrowser();

    // --- DESKTOP SHOTS (1440x900 @2x) ---
    const desktopContext = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 2,
    });
    const desktopPage = await desktopContext.newPage();

    // 01: Desktop Hero
    await desktopPage.goto(`${ORIGIN}${BASE_PATH}/`, { waitUntil: "networkidle" });
    await prepareCleanShot(desktopPage, { freezeHeroVideo: true });
    const shot1 = path.join(OUT_DIR, "01-desktop-hero.png");
    await desktopPage.screenshot({ path: shot1, fullPage: false });

    // 03: Desktop Full Landing Page (capture while already hydrated & crisp)
    const shot3 = path.join(OUT_DIR, "03-desktop-full.png");
    await desktopPage.screenshot({ path: shot3, fullPage: true });

    // 02: Desktop Feature — Shop Editorial Catalogue Showcase
    await desktopPage.goto(`${ORIGIN}${BASE_PATH}/shop`, { waitUntil: "networkidle" });
    await prepareCleanShot(desktopPage);
    await desktopPage.evaluate(() => {
      const controls = document.querySelector('[data-testid="shop-controls-bar"]');
      if (controls) {
        const y = controls.getBoundingClientRect().top + window.scrollY - 24;
        window.scrollTo(0, Math.max(0, y));
      }
    });
    await desktopPage.waitForTimeout(150);
    const shot2 = path.join(OUT_DIR, "02-desktop-feature.png");
    await desktopPage.screenshot({ path: shot2, fullPage: false });
    await desktopContext.close();

    // --- MOBILE SHOTS (390x844 @2x, isMobile, hasTouch) ---
    const mobileContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    const mobilePage = await mobileContext.newPage();

    // 04: Mobile Hero + Slim Top Bar + Fixed Bottom Tab Bar
    await mobilePage.goto(`${ORIGIN}${BASE_PATH}/`, { waitUntil: "networkidle" });
    await prepareCleanShot(mobilePage, { freezeHeroVideo: true });
    const shot4 = path.join(OUT_DIR, "04-mobile-hero.png");
    await mobilePage.screenshot({ path: shot4, fullPage: false });

    // 05: Mobile Signature Interaction — Shop 2-Col Grid + Filter Bottom Sheet Open
    await mobilePage.goto(`${ORIGIN}${BASE_PATH}/shop`, { waitUntil: "networkidle" });
    await prepareCleanShot(mobilePage);
    await mobilePage.evaluate(() => {
      const controls = document.querySelector('[data-testid="shop-controls-bar"]');
      if (controls) {
        const y = controls.getBoundingClientRect().top + window.scrollY - 56;
        window.scrollTo(0, Math.max(0, y));
      }
    });
    await mobilePage.waitForTimeout(100);
    await mobilePage.getByTestId("shop-filter-trigger").click();
    await mobilePage.getByTestId("shop-filter-sheet").waitFor({ state: "visible" });
    await mobilePage.getByTestId("filter-cat-ringer-tees").click();
    await mobilePage.evaluate(() => {
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
    });
    await mobilePage.waitForTimeout(150);
    const shot5 = path.join(OUT_DIR, "05-mobile-interaction.png");
    await mobilePage.screenshot({ path: shot5, fullPage: false });
    await mobileContext.close();

    // --- 06: Card Cover WebP (1200x630 < 180 KB) ---
    const shot6 = path.join(OUT_DIR, "06-card-cover.webp");
    await generateCardCover(shot1, shot6);

    // --- WebP Optimized Copies in ./portfolio-screenshots/batch-valiente/web/ ---
    const webOutputs = [
      [shot1, path.join(WEB_DIR, "01-desktop-hero.webp"), 1600],
      [shot2, path.join(WEB_DIR, "02-desktop-feature.webp"), 1600],
      [shot3, path.join(WEB_DIR, "03-desktop-full.webp"), 1600],
      [shot4, path.join(WEB_DIR, "04-mobile-hero.webp"), 780],
      [shot5, path.join(WEB_DIR, "05-mobile-interaction.webp"), 780],
    ];
    for (const [src, dest, maxWidth] of webOutputs) {
      await generateWebp(src, dest, maxWidth, 84);
    }

    // Print summary table
    const allFiles = [
      shot1,
      shot2,
      shot3,
      shot4,
      shot5,
      shot6,
      ...webOutputs.map(([, dest]) => dest),
    ];

    const rows = [];
    for (const filePath of allFiles) {
      const meta = await sharp(filePath).metadata();
      const bytes = fs.statSync(filePath).size;
      rows.push({
        file: path.relative(ROOT, filePath),
        dimensions: `${meta.width}x${meta.height}`,
        sizeKb: (bytes / 1024).toFixed(1),
      });
    }
    console.log(JSON.stringify(rows, null, 2));
  } finally {
    if (browser) await browser.close();
    serverProc.kill("SIGTERM");
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
