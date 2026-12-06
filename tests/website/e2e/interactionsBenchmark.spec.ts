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
    const journey = page.getByTestId("journey-page");
    await expect(journey).toHaveAttribute("data-station-focus-offsets", /PION-01/);
    const stations = JSON.parse((await journey.getAttribute("data-station-focus-offsets"))!) as { id: string; y: number }[];
    const focus = stations.find(({ id }) => id === "PION-01")!.y;
    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), focus);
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

    // Archival cutout portrait at PION-01 loads crisp image with ethereal drop-shadow glow
    const portraitImg = page.locator('[data-testid="milestone-PION-01"] img[alt*="Ada Lovelace"]');
    await expect(portraitImg).toBeVisible({ timeout: 6000 });
    const portraitCheck = await portraitImg.evaluate((el: HTMLImageElement) => ({
      complete: el.complete,
      naturalWidth: el.naturalWidth,
      filter: getComputedStyle(el).filter,
    }));
    expect(portraitCheck.complete).toBe(true);
    expect(portraitCheck.naturalWidth).toBeGreaterThan(50);
    expect(portraitCheck.filter).toContain("drop-shadow");

    // Interactive origin HD dot-matrix emblem at top responds & recovers cleanly
    await page.evaluate(() => window.scrollTo({ top: 360, behavior: "instant" }));
    const overlay = page.getByTestId("living-helix-overlay");
    await expect
      .poll(async () => Number(await overlay.getAttribute("data-emblem-count")), { timeout: 6000 })
      .toBeGreaterThan(2000);
    await expect.poll(async () => Number(await journey.getAttribute("data-rendered-scroll-y")))
      .toBeCloseTo(360, 0);
    await expect.poll(async () => Number(await overlay.getAttribute("data-emblem-y")))
      .toBeGreaterThan(50);
    const ex = Number(await overlay.getAttribute("data-emblem-x"));
    const ey = Number(await overlay.getAttribute("data-emblem-y"));
    await page.mouse.move(ex - 70, ey);
    await page.mouse.move(ex + 70, ey, { steps: 6 });
    await expect.poll(async () => overlay.getAttribute("data-emblem-state"), { timeout: 3000 }).toBe("active");
    await page.mouse.move(10, 10);
    await expect.poll(async () => overlay.getAttribute("data-emblem-state"), { timeout: 8000 }).toBe("resting");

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

    // Mobile cutout silhouette renders cleanly alongside HD emblem at top
    const mobileCutout = page
      .locator('[data-testid="mobile-milestone-PION-01"] img[alt*="Ada Lovelace"]')
      .first();
    await expect(mobileCutout).toBeAttached();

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
