import { expect, test } from "@playwright/test";

test.describe("Origin Interactive Dot-Matrix SSN ACM-W Emblem (/)", () => {
  test("converges into an HD particle emblem, responds to pointer wake, recovers to rest, and resizes cleanly", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    page.on("pageerror", (err) => errors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });
    await page.waitForTimeout(450);

    // Scroll into post-convergence emblem window where converged particle logo is live
    await page.evaluate(() => window.scrollTo({ top: 360, behavior: "instant" }));
    const overlay = page.getByTestId("living-helix-overlay");
    await expect(overlay).toBeVisible();
    await expect
      .poll(async () => Number(await overlay.getAttribute("data-emblem-count")), { timeout: 6000 })
      .toBeGreaterThan(800);
    await expect
      .poll(async () => Number(await overlay.getAttribute("data-emblem-y")), { timeout: 6000 })
      .toBeGreaterThan(50);
    await expect(overlay).toHaveAttribute("data-emblem-state", "resting");

    // Sweep pointer across live origin emblem center to part dots
    const ex = Number(await overlay.getAttribute("data-emblem-x"));
    const ey = Number(await overlay.getAttribute("data-emblem-y"));
    await page.mouse.move(ex - 95, ey);
    await page.mouse.move(ex + 95, ey, { steps: 10 });
    await expect.poll(async () => overlay.getAttribute("data-emblem-state"), { timeout: 3000 }).toBe("active");
    expect(parseFloat((await overlay.getAttribute("data-emblem-energy")) || "0")).toBeGreaterThan(0.05);

    // Move pointer clear and confirm elastic recovery back to rest
    await page.mouse.move(20, 20);
    await expect.poll(async () => overlay.getAttribute("data-emblem-state"), { timeout: 8000 }).toBe("resting");
    expect(parseFloat((await overlay.getAttribute("data-emblem-energy")) || "1")).toBe(0);

    await page.setViewportSize({ width: 1024, height: 768 });
    await expect(overlay).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("stays calm in prefers-reduced-motion: reduce", async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    await page.goto("/", { waitUntil: "networkidle" });
    const overlay = page.getByTestId("living-helix-overlay");
    await expect(overlay).toBeVisible();
    await page.mouse.move(620, 280);
    await page.mouse.move(820, 280, { steps: 6 });
    await expect(overlay).toHaveAttribute("data-emblem-state", "resting");
    await context.close();
  });

  test("preserves smooth touch scroll at y=0 and past emblem on mobile (375x667)", async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 375, height: 667 },
      hasTouch: true,
    });
    const page = await context.newPage();
    await page.goto("/", { waitUntil: "networkidle" });

    const overlay = page.getByTestId("living-helix-overlay");
    await expect(overlay).toBeVisible();
    await page.evaluate(() => window.scrollTo({ top: 380, behavior: "instant" }));
    await expect
      .poll(async () => Number(await overlay.getAttribute("data-emblem-count")), { timeout: 6000 })
      .toBeGreaterThan(450);

    await page.evaluate(() => window.scrollTo({ top: 900, behavior: "instant" }));
    const scrollY = await page.evaluate(() => window.scrollY);
    expect(scrollY).toBeGreaterThan(500);
    await context.close();
  });
});
