import { expect, test } from "@playwright/test";

const ALL_SITE_ROUTES = [
  "/",
  "/home",
  "/about",
  "/events",
  "/projects",
  "/outreach",
  "/team",
  "/editorial",
];

async function measureSampleRafFps(page: import("@playwright/test").Page, durationMs = 450) {
  return page.evaluate(
    (dur) =>
      new Promise<{ frames: number; fps: number }>((resolve) => {
        const stamps: number[] = [];
        const start = performance.now();
        const step = (ts: number) => {
          stamps.push(ts);
          if (ts - start < dur) {
            requestAnimationFrame(step);
          } else {
            const elapsed = Math.max(1, (stamps[stamps.length - 1] ?? start) - (stamps[0] ?? start));
            const frames = Math.max(0, stamps.length - 1);
            resolve({ frames, fps: Math.round(((frames * 1000) / elapsed) * 10) / 10 });
          }
        };
        requestAnimationFrame(step);
      }),
    durationMs
  );
}

test.describe("Benchmark Readiness: Desktop & Mobile Interactions Across Site", () => {
  test("desktop: silk cloth drag stays glare-free over text, HD portrait responds & settles, all routes render cleanly", async ({
    page,
  }) => {
    test.setTimeout(90_000);
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });
    await page.waitForTimeout(500);

    // Scroll to Ada Lovelace (PION-01) open state
    await page.evaluate(() => window.scrollTo({ top: 1360, behavior: "instant" }));
    const adaExhibit = page.locator('[data-exhibit-id="PION-01"]');
    await expect.poll(async () => adaExhibit.getAttribute("data-exhibit-state"), { timeout: 6000 }).toBe("open");

    const sheet = adaExhibit.locator(".obsidian-sheet");
    const sheetBox = await sheet.boundingBox();
    expect(sheetBox).not.toBeNull();

    if (sheetBox) {
      await page.mouse.move(sheetBox.x + sheetBox.width * 0.2, sheetBox.y + sheetBox.height * 0.35);
      await page.mouse.down();
      await page.mouse.move(sheetBox.x + sheetBox.width * 0.72, sheetBox.y + sheetBox.height * 0.62, { steps: 10 });
      await expect.poll(async () => sheet.getAttribute("data-cloth-state"), { timeout: 3000 }).toBe("active");
      expect(parseFloat((await sheet.getAttribute("data-cloth-energy")) || "0")).toBeGreaterThan(0);

      // Primary scroll heading stays full opacity inside interactive deformation
      const titleOp = await adaExhibit
        .locator(".obsidian-content h2")
        .evaluate((el) => Number(getComputedStyle(el).opacity));
      expect(titleOp).toBe(1);

      await page.mouse.up();
      await page.mouse.move(10, 10);
      await expect.poll(async () => sheet.getAttribute("data-cloth-state"), { timeout: 8000 }).toBe("resting");
    }

    // HD Dot-Matrix Portrait at PION-01 has crisp dense particle count & reacts cleanly to pointer sweep
    const portrait = page.locator('[data-testid="milestone-PION-01"] [data-testid="dot-matrix-portrait"]');
    await expect.poll(
      async () => Number(await portrait.getAttribute("data-dotmatrix-count")),
      { timeout: 6000 }
    ).toBeGreaterThan(1500);

    const pBox = await portrait.boundingBox();
    expect(pBox).not.toBeNull();
    if (pBox) {
      await page.mouse.move(pBox.x + pBox.width * 0.25, pBox.y + pBox.height * 0.4);
      await page.mouse.move(pBox.x + pBox.width * 0.75, pBox.y + pBox.height * 0.5, { steps: 8 });
      await expect.poll(async () => portrait.getAttribute("data-dotmatrix-state"), { timeout: 3000 }).toBe("active");
      await page.mouse.move(10, 10);
      await expect.poll(async () => portrait.getAttribute("data-dotmatrix-state"), { timeout: 8000 }).toBe("resting");
    }

    // Verify every site route on desktop renders without horizontal overflow or rAF stall
    for (const route of ALL_SITE_ROUTES.filter((r) => r !== "/")) {
      await page.goto(route, { waitUntil: "domcontentloaded", timeout: 30000 });
      await page.waitForTimeout(300);
      const overflowX = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(overflowX, `Desktop overflow on ${route}`).toBe(false);
      const raf = await measureSampleRafFps(page, 350);
      expect(raf.frames, `Responsive rAF on desktop ${route}`).toBeGreaterThan(3);
    }

    expect(errors).toEqual([]);
  });

  test("mobile (390x844): compact dot-matrix portraits, responsive rAF, and zero overflow across all routes", async ({
    browser,
  }) => {
    test.setTimeout(90_000);
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    const page = await context.newPage();
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.goto("/", { waitUntil: "networkidle" });
    await page.waitForTimeout(450);

    // Mobile portrait dot-matrix renders cleanly with pan-y scroll safety
    const mobilePortrait = page
      .locator('[data-testid="mobile-milestone-PION-01"] [data-testid="dot-matrix-portrait"]')
      .first();
    await expect(mobilePortrait).toBeAttached();
    const touchAction = await mobilePortrait.evaluate((el) => getComputedStyle(el).touchAction);
    expect(touchAction).toBe("pan-y");
    await expect
      .poll(async () => Number(await mobilePortrait.getAttribute("data-dotmatrix-count")), { timeout: 6000 })
      .toBeGreaterThan(180);

    // Scroll timeline cleanly on mobile without desktop cloth canvas allocation
    const desktopCanvasAllocated = await page.evaluate(() => {
      const canvases = Array.from(document.querySelectorAll('[data-exhibit-id] canvas')) as HTMLCanvasElement[];
      return canvases.some((c) => c.width > 400);
    });
    expect(desktopCanvasAllocated).toBe(false);

    const mobileTimelineRaf = await measureSampleRafFps(page, 450);
    expect(mobileTimelineRaf.frames).toBeGreaterThan(5);

    for (const route of ALL_SITE_ROUTES.filter((r) => r !== "/")) {
      await page.goto(route, { waitUntil: "domcontentloaded", timeout: 30000 });
      await page.waitForTimeout(300);
      const overflowX = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(overflowX, `Mobile overflow on ${route}`).toBe(false);
      const raf = await measureSampleRafFps(page, 350);
      expect(raf.frames, `Responsive rAF on mobile ${route}`).toBeGreaterThan(3);
    }

    expect(errors).toEqual([]);
    await context.close();
  });
});
