import { expect, test } from "@playwright/test";

test("Valiente home page returns 200, uses free Inter + Space Grotesk weight 400 uppercase, #e7a196 canvas, #ff1a00 ink, 64px play circle, zero rounded cards", async ({
  page,
  request,
}) => {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];

  page.on("console", (msg) => {
    if (msg.type() === "error") {
      consoleErrors.push(msg.text());
    }
  });
  page.on("pageerror", (err) => {
    pageErrors.push(err.message);
  });

  await page.setViewportSize({ width: 1280, height: 800 });
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);

  const heading = page.getByRole("heading", { name: /^BATCH$/ });
  await expect(heading).toBeVisible();
  await expect(
    page.locator('img[src*="batch-logo-primary.svg"]')
  ).toHaveCount(0);

  const playButton = page.getByTestId("valiente-hero-play");
  await expect(playButton).toBeVisible();

  await page.evaluate(() => document.fonts.ready);

  const styleCheck = await heading.evaluate((el) => {
    const h1Style = getComputedStyle(el);
    const bodyStyle = getComputedStyle(document.body);
    const playEl = document.querySelector(
      '[data-testid="valiente-hero-play"]'
    ) as HTMLElement | null;
    const playStyle = playEl ? getComputedStyle(playEl) : null;
    const toggleEl = document.querySelector(
      '[data-testid="lang-toggle"]'
    ) as HTMLElement | null;
    const toggleStyle = toggleEl ? getComputedStyle(toggleEl) : null;
    const loadedFamilies = Array.from(document.fonts)
      .filter((f) => f.status === "loaded")
      .map((f) => f.family);

    return {
      h1Family: h1Style.fontFamily,
      h1Weight: h1Style.fontWeight,
      h1Transform: h1Style.textTransform,
      h1SizePx: parseFloat(h1Style.fontSize),
      bodyFamily: bodyStyle.fontFamily,
      bodyWeight: bodyStyle.fontWeight,
      bodyTransform: bodyStyle.textTransform,
      bodyBg: bodyStyle.backgroundColor,
      bodyColor: bodyStyle.color,
      playWidth: playEl ? playEl.getBoundingClientRect().width : 0,
      playHeight: playEl ? playEl.getBoundingClientRect().height : 0,
      playRadius: playStyle ? playStyle.borderRadius : "",
      playBorderColor: playStyle ? playStyle.borderColor : "",
      toggleRadius: toggleStyle ? toggleStyle.borderRadius : "",
      loadedFamilies,
    };
  });

  expect(styleCheck.h1Family.toLowerCase()).toContain("inter");
  expect(styleCheck.h1Weight).toBe("400");
  expect(styleCheck.h1Transform).toBe("uppercase");
  expect(styleCheck.h1SizePx).toBeGreaterThanOrEqual(128);
  expect(styleCheck.h1SizePx).toBeLessThanOrEqual(245);

  expect(styleCheck.bodyFamily).toContain("Space Grotesk");
  expect(styleCheck.bodyWeight).toBe("400");
  expect(styleCheck.bodyTransform).toBe("uppercase");
  expect(styleCheck.bodyBg).toBe("rgb(231, 161, 150)");
  expect(styleCheck.bodyColor).toBe("rgb(255, 26, 0)");

  expect(Math.round(styleCheck.playWidth)).toBe(64);
  expect(Math.round(styleCheck.playHeight)).toBe(64);
  expect(styleCheck.playRadius).toBe("9999px");
  expect(styleCheck.playBorderColor).toBe("rgb(255, 26, 0)");
  expect(styleCheck.toggleRadius).toBe("0px");

  // Confirm single-video hero (no 6-slot carousel)
  const heroSection = page.locator('section[aria-label="Hero showcase"]');
  const heroVideos = heroSection.locator("video");
  await expect(heroVideos).toHaveCount(1);
  await expect(heroVideos.first()).toBeVisible();

  const videoCheck = await heroVideos.first().evaluate((el) => {
    const video = el as HTMLVideoElement;
    const style = getComputedStyle(video);
    return {
      src: video.getAttribute("src") ?? video.currentSrc,
      muted: video.muted,
      loop: video.loop,
      autoplay: video.autoplay,
      playsInline: video.playsInline,
      objectFit: style.objectFit,
    };
  });

  expect(videoCheck.src).toMatch(/\/videos\/first-drop\.mp4$/);
  expect(videoCheck.muted).toBe(true);
  expect(videoCheck.loop).toBe(true);
  expect(videoCheck.autoplay).toBe(true);
  expect(videoCheck.playsInline).toBe(true);
  expect(videoCheck.objectFit).toBe("cover");

  await expect(page.getByTestId("hero-reel-status")).toHaveCount(0);
  const heroText = (await heroSection.textContent()) ?? "";
  expect(heroText).not.toContain("01 / 06");
  expect(heroText).not.toContain("VIDEO SLOT READY");

  const videoRes = await request.get("/videos/first-drop.mp4");
  expect(videoRes.status()).toBe(200);
  expect(videoRes.headers()["content-type"] ?? "").toContain("video/mp4");
  const videoBody = await videoRes.body();
  expect(videoBody.byteLength).toBeGreaterThan(500_000);

  await playButton.click();

  await expect(page.locator('link[rel="icon"][href="/icon.svg"]')).toHaveCount(
    1
  );
  await expect(
    page.locator('link[rel="apple-touch-icon"][href="/apple-touch-icon.png"]')
  ).toHaveCount(1);
  await expect(
    page.locator('link[rel="manifest"][href="/site.webmanifest"]')
  ).toHaveCount(1);

  const assetPaths = [
    "/icon.svg",
    "/favicon.ico",
    "/favicon-32x32.png",
    "/apple-touch-icon.png",
    "/android-chrome-192x192.png",
    "/android-chrome-512x512.png",
    "/site.webmanifest",
  ];
  for (const assetPath of assetPaths) {
    const res = await request.get(assetPath);
    expect(res.status(), `Expected 200 for ${assetPath}`).toBe(200);
  }

  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth
  );
  expect(hasHorizontalOverflow).toBe(false);

  expect(consoleErrors).toEqual([]);
  expect(pageErrors).toEqual([]);
});
