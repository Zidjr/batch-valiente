import { expect, test } from "@playwright/test";

const BASE = "/batch-valiente";

const MOBILE_VIEWPORTS = [
  { name: "360x800", width: 360, height: 800 },
  { name: "390x844", width: 390, height: 844 },
  { name: "430x932", width: 430, height: 932 },
] as const;

const PUBLIC_ROUTES = [
  `${BASE}/`,
  `${BASE}/shop`,
  `${BASE}/order`,
  `${BASE}/sizes`,
  `${BASE}/track`,
  `${BASE}/size-guide`,
  `${BASE}/checkout`,
  `${BASE}/admin/login`,
] as const;

test.describe("Mobile-First UX, Technical Audit & Desktop Regression", () => {
  for (const vp of MOBILE_VIEWPORTS) {
    test(`zero overflow, broken images, overlap, console errors & 16px form ergonomics at ${vp.name}`, async ({
      page,
    }) => {
      const consoleErrors: string[] = [];
      const pageErrors: string[] = [];
      page.on("console", (msg) => {
        if (msg.type() === "error") consoleErrors.push(msg.text());
      });
      page.on("pageerror", (err) => pageErrors.push(err.message));

      await page.setViewportSize({ width: vp.width, height: vp.height });

      for (const route of PUBLIC_ROUTES) {
        const res = await page.goto(route, { waitUntil: "networkidle" });
        expect(res?.status(), `HTTP 200 on ${route}`).toBe(200);
        await page.evaluate(() => document.fonts.ready);

        // 1. Viewport meta check (viewport-fit=cover, never disables user scaling)
        const viewportMeta = await page
          .locator('meta[name="viewport"]')
          .getAttribute("content");
        expect(viewportMeta ?? "").toContain("viewport-fit=cover");
        expect(viewportMeta ?? "").not.toMatch(/maximum-scale\s*=\s*1\b/i);
        expect(viewportMeta ?? "").not.toMatch(/user-scalable\s*=\s*(0|no)/i);

        // 2. Zero horizontal overflow
        const overflow = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth,
        }));
        expect(
          overflow.scrollWidth,
          `Horizontal overflow on ${route} at ${vp.name}`
        ).toBeLessThanOrEqual(overflow.clientWidth);

        // 3. Slim sticky top bar (<= 58px) + fixed bottom tab bar (>= 64px) with labels
        const navMetrics = await page.evaluate(() => {
          const header = document.querySelector("header");
          const bottomNav = document.querySelector(
            '[data-testid="mobile-bottom-nav"]'
          );
          const langBtn = document.querySelector('[data-testid="lang-toggle"]');
          const menuBtn = document.querySelector(
            '[data-testid="mobile-menu-trigger"]'
          );
          const tabLinks = bottomNav
            ? Array.from(bottomNav.querySelectorAll("a")).map((a) => ({
                text: (a.textContent ?? "").trim(),
                height: a.getBoundingClientRect().height,
                width: a.getBoundingClientRect().width,
              }))
            : [];

          return {
            headerHeight: header ? header.getBoundingClientRect().height : 0,
            bottomNavHeight: bottomNav
              ? bottomNav.getBoundingClientRect().height
              : 0,
            bottomNavTop: bottomNav ? bottomNav.getBoundingClientRect().top : 0,
            langRect: langBtn ? langBtn.getBoundingClientRect() : null,
            menuRect: menuBtn ? menuBtn.getBoundingClientRect() : null,
            tabLinks,
          };
        });

        expect(
          navMetrics.headerHeight,
          `Slim top bar height on ${route}`
        ).toBeLessThanOrEqual(58);
        expect(navMetrics.bottomNavHeight).toBeGreaterThanOrEqual(64);
        expect(navMetrics.tabLinks).toHaveLength(5);
        for (const tab of navMetrics.tabLinks) {
          expect(tab.text.length, "Bottom tab must have visible label").toBeGreaterThan(0);
          expect(tab.height).toBeGreaterThanOrEqual(48);
          expect(tab.width).toBeGreaterThanOrEqual(44);
        }
        expect(navMetrics.langRect?.height ?? 0).toBeGreaterThanOrEqual(44);
        expect(navMetrics.langRect?.width ?? 0).toBeGreaterThanOrEqual(44);
        expect(navMetrics.menuRect?.height ?? 0).toBeGreaterThanOrEqual(44);
        expect(navMetrics.menuRect?.width ?? 0).toBeGreaterThanOrEqual(44);

        // 4. Footer CTA clearance above fixed bottom tab bar (zero overlap at scroll bottom)
        await page.evaluate(() =>
          window.scrollTo(0, document.documentElement.scrollHeight)
        );
        const footerClearance = await page.evaluate(() => {
          const wa = document.querySelector('[data-testid="footer-whatsapp-cta"]');
          const bottomNav = document.querySelector(
            '[data-testid="mobile-bottom-nav"]'
          );
          if (!wa || !bottomNav) return { ok: true, gap: 0 };
          const waRect = wa.getBoundingClientRect();
          const navRect = bottomNav.getBoundingClientRect();
          return {
            ok: waRect.bottom <= navRect.top + 1,
            gap: navRect.top - waRect.bottom,
          };
        });
        expect(
          footerClearance.ok,
          `Footer WhatsApp CTA overlapped by bottom nav on ${route} at ${vp.name} (gap=${footerClearance.gap})`
        ).toBe(true);

        // 5. All visible form inputs/selects/textareas >= 16px on mobile (prevent iOS zoom)
        const smallInputs = await page.evaluate(() => {
          const controls = Array.from(
            document.querySelectorAll("input, select, textarea")
          );
          const failing: Array<{ id: string; tag: string; size: number }> = [];
          for (const el of controls) {
            const rect = el.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) continue;
            if (
              el instanceof HTMLInputElement &&
              (el.type === "checkbox" || el.type === "radio" || el.type === "file")
            ) {
              continue;
            }
            const size = Number.parseFloat(getComputedStyle(el).fontSize);
            if (size < 16) {
              failing.push({ id: el.id || el.getAttribute("type") || "", tag: el.tagName, size });
            }
          }
          return failing;
        });
        expect(
          smallInputs,
          `Sub-16px mobile inputs on ${route} at ${vp.name}`
        ).toEqual([]);

        // 6. Zero broken images
        const brokenImgs = await page.evaluate(async () => {
          const imgs = Array.from(document.querySelectorAll("img"));
          for (const img of imgs) {
            if (!img.complete) {
              await Promise.race([
                new Promise((resolve) => {
                  img.addEventListener("load", resolve, { once: true });
                  img.addEventListener("error", resolve, { once: true });
                }),
                new Promise((resolve) => setTimeout(resolve, 4000)),
              ]);
            }
          }
          return imgs
            .filter((img) => !img.complete || img.naturalWidth === 0)
            .map((img) => img.src);
        });
        expect(brokenImgs, `Broken images on ${route} at ${vp.name}`).toEqual([]);
      }

      expect(consoleErrors).toEqual([]);
      expect(pageErrors).toEqual([]);
    });
  }

  test("mobile thumb-zone UX: 2-col shop grid, search submit, filter bottom sheet + Back-button dismissal, stepper, drawer & Arabic RTL", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });

    // 1. Hero LCP poster fetchpriority + mobile menu drawer Back-button dismissal
    await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
    const heroPosterPriority = await page
      .locator('section[aria-label="Hero showcase"] img')
      .first()
      .getAttribute("fetchpriority");
    expect(heroPosterPriority).toBe("high");

    await page.getByTestId("mobile-menu-trigger").click();
    await expect(page.getByTestId("mobile-menu-drawer")).toBeVisible();
    await page.goBack();
    await expect(page.getByTestId("mobile-menu-drawer")).toHaveCount(0);

    // 2. Shop 2-column scannable grid + search submit + filter bottom sheet + chips + Back dismissal
    await page.goto(`${BASE}/shop`, { waitUntil: "networkidle" });

    // Verify 2 cards sit side by side on the first row (grid-cols-2)
    const firstTwoPositions = await page.evaluate(() => {
      const cards = Array.from(
        document.querySelectorAll(
          '[data-testid^="product-slot-"], [data-testid^="product-card-"]'
        )
      ).slice(0, 2);
      return cards.map((c) => {
        const r = c.getBoundingClientRect();
        return { top: Math.round(r.top), left: Math.round(r.left), width: Math.round(r.width) };
      });
    });
    expect(firstTwoPositions).toHaveLength(2);
    expect(Math.abs(firstTwoPositions[0].top - firstTwoPositions[1].top)).toBeLessThanOrEqual(4);
    expect(firstTwoPositions[1].left).toBeGreaterThan(firstTwoPositions[0].left + 100);

    // Explicit search input attributes + submit button
    const searchInput = page.getByTestId("shop-search-input");
    await expect(searchInput).toHaveAttribute("inputmode", "search");
    await expect(searchInput).toHaveAttribute("enterkeyhint", "search");
    await searchInput.fill("hoodie");
    await page.getByTestId("shop-search-submit").click();
    await expect(page.getByTestId("active-chip-search")).toBeVisible();
    await expect(
      page.locator('[data-testid^="product-slot-"], [data-testid^="product-card-"]')
    ).toHaveCount(2);
    await page.getByTestId("active-chip-search").click();
    await expect(
      page.locator('[data-testid^="product-slot-"], [data-testid^="product-card-"]')
    ).toHaveCount(5);

    // Open Filter Bottom Sheet, filter by Shirts, verify chip, clear
    await page.getByTestId("shop-filter-trigger").click();
    await expect(page.getByTestId("shop-filter-sheet")).toBeVisible();
    await page.getByTestId("filter-cat-shirts").click();
    await page.getByTestId("shop-filter-apply").click();
    await expect(page.getByTestId("shop-filter-sheet")).toHaveCount(0);
    await expect(page.getByTestId("active-chip-category")).toBeVisible();
    await expect(
      page.locator('[data-testid^="product-slot-"], [data-testid^="product-card-"]')
    ).toHaveCount(1);
    await page.getByTestId("active-chips-clear").click();
    await expect(
      page.locator('[data-testid^="product-slot-"], [data-testid^="product-card-"]')
    ).toHaveCount(5);

    // Re-open Filter Bottom Sheet after scrolling and verify sticky header stays pinned + Back-button dismissal
    await page.evaluate(() => window.scrollTo(0, 180));
    await page.getByTestId("shop-filter-trigger").click();
    await expect(page.getByTestId("shop-filter-sheet")).toBeVisible();
    const stickyHeaderTop = await page.evaluate(
      () => document.querySelector("header")?.getBoundingClientRect().top ?? -1
    );
    expect(stickyHeaderTop).toBeGreaterThanOrEqual(-1);
    expect(stickyHeaderTop).toBeLessThanOrEqual(1);
    await page.goBack();
    await expect(page.getByTestId("shop-filter-sheet")).toHaveCount(0);

    // 3. Quantity Stepper on /order (>= 44x44px buttons)
    await page.goto(`${BASE}/order`, { waitUntil: "networkidle" });
    const incBtn = page.getByTestId("order-qty-inc");
    const decBtn = page.getByTestId("order-qty-dec");
    const incBox = await incBtn.boundingBox();
    const decBox = await decBtn.boundingBox();
    expect(incBox?.width ?? 0).toBeGreaterThanOrEqual(44);
    expect(incBox?.height ?? 0).toBeGreaterThanOrEqual(44);
    expect(decBox?.width ?? 0).toBeGreaterThanOrEqual(44);
    expect(decBox?.height ?? 0).toBeGreaterThanOrEqual(44);
    await incBtn.click();
    await expect(page.locator("#order-qty")).toHaveValue("2");
    await decBtn.click();
    await expect(page.locator("#order-qty")).toHaveValue("1");

    // 4. Arabic / RTL check at 360x800: zero overflow, letter-spacing: 0 on Arabic, dir="ltr" on phone
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
    await page.getByTestId("lang-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");

    const rtlAudit = await page.evaluate(() => {
      const h2 = document.querySelector("#how-it-works h2");
      const phoneInput = document.querySelector("#contact-phone");
      const brand = document.querySelector('[data-testid="header-brand-wordmark"]');
      return {
        overflow:
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth,
        h2LetterSpacing: h2 ? getComputedStyle(h2).letterSpacing : "",
        phoneDir: phoneInput?.getAttribute("dir") ?? "",
        brandDir: brand?.getAttribute("dir") ?? "",
      };
    });
    expect(rtlAudit.overflow).toBe(false);
    expect(["0px", "normal"]).toContain(rtlAudit.h2LetterSpacing);
    expect(rtlAudit.phoneDir).toBe("ltr");
    expect(rtlAudit.brandDir).toBe("ltr");
  });

  test("desktop 1440x900 remains intact with bottom nav hidden and zero overflow", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    for (const route of [`${BASE}/`, `${BASE}/shop`, `${BASE}/size-guide`]) {
      const res = await page.goto(route, { waitUntil: "networkidle" });
      expect(res?.status()).toBe(200);
      await expect(page.getByTestId("mobile-bottom-nav")).toBeHidden();
      await expect(page.getByTestId("mobile-menu-trigger")).toBeHidden();
      await expect(page.locator('nav[aria-label="Primary navigation"]')).toBeVisible();
      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth
      );
      expect(overflow, `Desktop overflow on ${route}`).toBe(false);
    }

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });
});
