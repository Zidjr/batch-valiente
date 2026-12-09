import { expect, test } from "@playwright/test";

test("Valiente home page returns 200, uses #f6f1e7 canvas, #ff1a00 ink, Obviously Normal Black BATCH wordmark, Space Grotesk body, Inter hero statement, single autoplaying video, zero gradients/rounded cards", async ({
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

  const heading = page.getByTestId("hero-brand-wordmark");
  await expect(heading).toBeVisible();
  await expect(page.getByTestId("header-brand-wordmark")).toBeVisible();
  await expect(page.getByTestId("footer-brand-wordmark")).toBeVisible();
  await expect(page.getByTestId("hero-statement")).toBeVisible();
  await expect(
    page.locator('img[src*="batch-logo-primary.svg"]')
  ).toHaveCount(0);

  const playButton = page.getByTestId("valiente-hero-play");
  await expect(playButton).toHaveCount(0);
  await expect(
    page.locator('section[aria-label="Hero showcase"] button')
  ).toHaveCount(0);

  await page.evaluate(() => document.fonts.ready);

  const styleCheck = await heading.evaluate((el) => {
    const h1Style = getComputedStyle(el);
    const headerEl = document.querySelector(
      '[data-testid="header-brand-wordmark"]'
    ) as HTMLElement | null;
    const footerEl = document.querySelector(
      '[data-testid="footer-brand-wordmark"]'
    ) as HTMLElement | null;
    const statementEl = document.querySelector(
      '[data-testid="hero-statement"]'
    ) as HTMLElement | null;
    const scrimEl = document.querySelector(
      '[data-testid="valiente-hero-scrim"]'
    ) as HTMLElement | null;
    const headerStyle = headerEl ? getComputedStyle(headerEl) : null;
    const footerStyle = footerEl ? getComputedStyle(footerEl) : null;
    const statementStyle = statementEl ? getComputedStyle(statementEl) : null;
    const scrimStyle = scrimEl ? getComputedStyle(scrimEl) : null;
    const bodyStyle = getComputedStyle(document.body);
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
      h1Color: h1Style.color,
      h1Transform: h1Style.textTransform,
      headerFamily: headerStyle?.fontFamily ?? "",
      headerWeight: headerStyle?.fontWeight ?? "",
      headerColor: headerStyle?.color ?? "",
      headerTransform: headerStyle?.textTransform ?? "",
      footerFamily: footerStyle?.fontFamily ?? "",
      footerWeight: footerStyle?.fontWeight ?? "",
      footerColor: footerStyle?.color ?? "",
      footerTransform: footerStyle?.textTransform ?? "",
      statementFamily: statementStyle?.fontFamily ?? "",
      statementWeight: statementStyle?.fontWeight ?? "",
      statementColor: statementStyle?.color ?? "",
      statementBg: statementStyle?.backgroundColor ?? "",
      statementTransform: statementStyle?.textTransform ?? "",
      scrimBgImage: scrimStyle?.backgroundImage ?? "",
      bodyFamily: bodyStyle.fontFamily,
      bodyWeight: bodyStyle.fontWeight,
      bodyTransform: bodyStyle.textTransform,
      bodyBg: bodyStyle.backgroundColor,
      bodyColor: bodyStyle.color,
      toggleRadius: toggleStyle ? toggleStyle.borderRadius : "",
      loadedFamilies,
    };
  });

  expect(styleCheck.h1Family.toLowerCase()).toContain("obviously");
  expect(styleCheck.h1Weight).toBe("900");
  expect(styleCheck.h1Color).toBe("rgb(255, 26, 0)");
  expect(styleCheck.h1Transform).toBe("uppercase");

  expect(styleCheck.headerFamily.toLowerCase()).toContain("obviously");
  expect(styleCheck.headerWeight).toBe("900");
  expect(styleCheck.headerColor).toBe("rgb(255, 26, 0)");
  expect(styleCheck.headerTransform).toBe("uppercase");

  expect(styleCheck.footerFamily.toLowerCase()).toContain("obviously");
  expect(styleCheck.footerWeight).toBe("900");
  expect(styleCheck.footerColor).toBe("rgb(255, 26, 0)");
  expect(styleCheck.footerTransform).toBe("uppercase");

  expect(styleCheck.statementFamily.toLowerCase()).toContain("inter");
  expect(styleCheck.statementWeight).toBe("400");
  expect(styleCheck.statementColor).toBe("rgb(255, 255, 255)");
  expect(styleCheck.statementBg).toBe("rgba(0, 0, 0, 0)");
  expect(styleCheck.statementTransform).toBe("uppercase");
  expect(styleCheck.scrimBgImage).toBe("none");

  expect(styleCheck.bodyFamily).toContain("Space Grotesk");
  expect(styleCheck.bodyWeight).toBe("400");
  expect(styleCheck.bodyTransform).toBe("uppercase");
  expect(styleCheck.bodyBg).toBe("rgb(246, 241, 231)");
  expect(styleCheck.bodyColor).toBe("rgb(255, 26, 0)");

  expect(styleCheck.toggleRadius).toBe("0px");

  // Confirm single-video hero (no 6-slot carousel, no poster flash, no controls)
  const heroSection = page.locator('section[aria-label="Hero showcase"]');
  const heroVideos = heroSection.locator("video");
  await expect(heroVideos).toHaveCount(1);
  await expect(heroVideos.first()).toBeVisible();

  const videoCheck = await heroVideos.first().evaluate((el) => {
    const video = el as HTMLVideoElement;
    const style = getComputedStyle(video);
    return {
      src: video.getAttribute("src") ?? video.currentSrc,
      poster: video.getAttribute("poster"),
      controls: video.controls,
      muted: video.muted,
      loop: video.loop,
      autoplay: video.autoplay,
      playsInline: video.playsInline,
      objectFit: style.objectFit,
    };
  });

  expect(videoCheck.src).toMatch(/\/videos\/first-drop\.mp4$/);
  expect(videoCheck.poster).toBe("/videos/first-drop-poster.jpg");
  expect(videoCheck.poster).not.toContain("batch-01");
  expect(videoCheck.poster).not.toContain("/gallery/");
  expect(videoCheck.controls).toBe(false);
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
  expect(videoBody.byteLength).toBe(1_044_840);

  const posterRes = await request.get("/videos/first-drop-poster.jpg");
  expect(posterRes.status()).toBe(200);
  expect(posterRes.headers()["content-type"] ?? "").toContain("image/jpeg");

  // Confirm direct owner WhatsApp button (+20 122 269 6632) works with no form required
  const waDirect = page.getByTestId("whatsapp-direct-cta");
  await expect(waDirect).toBeVisible();
  await expect(waDirect).toHaveAttribute("href", "https://wa.me/201222696632");
  const waFooter = page.getByTestId("footer-whatsapp-cta");
  await expect(waFooter).toBeVisible();
  await expect(waFooter).toHaveAttribute("href", "https://wa.me/201222696632");

  // Confirm mobile viewport (390x844) has zero overflow and scales active video band past hero height (zero black bars)
  await page.setViewportSize({ width: 390, height: 844 });
  const mobileCheck = await heroSection.evaluate((sec) => {
    const video = sec.querySelector("video") as HTMLVideoElement | null;
    const secRect = sec.getBoundingClientRect();
    const vidRect = video ? video.getBoundingClientRect() : null;
    return {
      overflow: document.documentElement.scrollWidth > window.innerWidth,
      secHeight: secRect.height,
      vidHeight: vidRect ? vidRect.height : 0,
    };
  });
  expect(mobileCheck.overflow).toBe(false);
  expect(mobileCheck.vidHeight).toBeGreaterThanOrEqual(
    mobileCheck.secHeight * 3.1
  );
  await page.setViewportSize({ width: 1280, height: 800 });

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
