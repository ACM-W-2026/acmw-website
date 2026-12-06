import { expect, test } from "@playwright/test";

test.describe("Ada Lovelace (PION-01) Obsidian Exhibit Lifecycle & Ownership", () => {
  test("verifies closed state, complete opening, timeline ownership, reverse close, rapid skip, and re-entry", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });
    await page.waitForTimeout(600);

    const journey = page.getByTestId("journey-page");
    await expect(journey).toHaveAttribute("data-station-focus-offsets", /PION-01/);
    const stations = JSON.parse((await journey.getAttribute("data-station-focus-offsets"))!) as { id: string; y: number }[];
    const focus = stations.find(({ id }) => id === "PION-01")!.y;

    const adaContainer = page.locator("#milestone-PION-01");
    const adaExhibit = page.locator('[data-exhibit-id="PION-01"]');
    const adaInnerConnector = page.locator("#inner-connector-PION-01");
    const adaContent = adaExhibit.locator(".obsidian-content");

    // 1. Initial closed state at origin
    await expect(adaExhibit).toBeAttached();
    await expect(adaExhibit).toHaveAttribute("data-exhibit-ownership", "timeline");
    await expect(adaExhibit).toHaveAttribute("data-exhibit-state", "closed");
    await expect(adaExhibit).toHaveAttribute("data-exhibit-progress", "0.000");
    await expect
      .poll(async () =>
        adaContainer.evaluate((el) => Number(window.getComputedStyle(el).opacity))
      )
      .toBe(0);
    await expect
      .poll(async () =>
        adaInnerConnector.evaluate((el) => Number(window.getComputedStyle(el).opacity))
      )
      .toBe(0);

    // 2. Scroll into Ada's focus glide window and verify complete opening (no stuck partial state)
    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), focus);

    await expect
      .poll(async () => adaExhibit.getAttribute("data-exhibit-state"), {
        timeout: 8000,
      })
      .toBe("open");
    await expect(adaExhibit).toHaveAttribute("data-exhibit-progress", "1.000");

    await expect
      .poll(async () =>
        adaContainer.evaluate((el) => Number(window.getComputedStyle(el).opacity))
      )
      .toBe(1);
    await expect
      .poll(async () =>
        adaContent.evaluate((el) => Number(window.getComputedStyle(el).opacity))
      )
      .toBeGreaterThanOrEqual(0.99);
    await expect
      .poll(async () =>
        adaInnerConnector.evaluate((el) => Number(window.getComputedStyle(el).opacity))
      )
      .toBeLessThanOrEqual(0.05);

    // Clicking inside the timeline-owned card must NOT override timeline GSAP state
    await adaExhibit.click({ force: true });
    await page.waitForTimeout(350);
    await expect(adaExhibit).toHaveAttribute("data-exhibit-state", "open");
    await expect(adaExhibit).toHaveAttribute("data-exhibit-progress", "1.000");

    // 3. Reverse scroll back to origin verifies complete reverse closing
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));

    await expect
      .poll(async () => adaExhibit.getAttribute("data-exhibit-state"), {
        timeout: 6000,
      })
      .toBe("closed");
    await expect(adaExhibit).toHaveAttribute("data-exhibit-progress", "0.000");
    await expect
      .poll(async () =>
        adaContainer.evaluate((el) => Number(window.getComputedStyle(el).opacity))
      )
      .toBe(0);

    // 4. Rapid scroll sweeping directly past Ada to deep timeline must settle closed
    const forkStart = Number(
      await page.getByTestId("journey-page").getAttribute("data-formation-start")
    );
    const deepTimelineY = Number.isFinite(forkStart) && forkStart > 2000
      ? Math.round(forkStart * 0.82)
      : 5400;
    for (const y of [focus, 3600, deepTimelineY]) {
      await page.evaluate((pos) => window.scrollTo({ top: pos, behavior: "instant" }), y);
      await page.waitForTimeout(25);
    }

    await expect
      .poll(async () => adaExhibit.getAttribute("data-exhibit-state"), {
        timeout: 6000,
      })
      .toBe("closed");
    await expect(adaExhibit).toHaveAttribute("data-exhibit-progress", "0.000");

    // 5. Re-entry back to Ada restores a complete open exhibit with no stuck intermediate state
    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), focus);

    await expect
      .poll(async () => adaExhibit.getAttribute("data-exhibit-state"), {
        timeout: 8000,
      })
      .toBe("open");
    await expect(adaExhibit).toHaveAttribute("data-exhibit-progress", "1.000");
    await expect
      .poll(async () =>
        adaContent.evaluate((el) => Number(window.getComputedStyle(el).opacity))
      )
      .toBeGreaterThanOrEqual(0.99);
  });
});
