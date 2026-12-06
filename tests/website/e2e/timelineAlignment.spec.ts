import { expect, test, type Page } from "@playwright/test";

async function tipError(page: Page, id: string) {
  return page.evaluate((stationId) => {
    const canvas = document.querySelector<HTMLCanvasElement>('[data-testid="living-helix-overlay"] canvas');
    const group = document.querySelector<SVGGElement>(`[data-testid="milestone-encounter-${stationId}"]`);
    const anchor = group?.querySelector<SVGCircleElement>('[data-testid^="station-anchor-"] circle');
    const matrix = group?.getScreenCTM();
    if (!canvas || !anchor || !matrix || !canvas.dataset.threadTipX || !canvas.dataset.threadTipY) return Infinity;
    const point = new DOMPoint(anchor.cx.baseVal.value, anchor.cy.baseVal.value).matrixTransform(matrix);
    const rect = canvas.getBoundingClientRect();
    return Math.hypot(
      point.x - rect.left - Number(canvas.dataset.threadTipX),
      point.y - rect.top - Number(canvas.dataset.threadTipY),
    );
  }, id);
}

for (const viewport of [{ width: 1600, height: 1000 }, { width: 1440, height: 900 }, { width: 1280, height: 800 }]) {
  test(`pioneer anchor stays attached to helix in both scroll directions at ${viewport.width}x${viewport.height}`, async ({ page }) => {
    test.setTimeout(60000);
    await page.setViewportSize(viewport);
    await page.goto("/");
    const journey = page.getByTestId("journey-page");
    await expect(journey).toHaveAttribute("data-station-focus-offsets", /PION-06/);
    const stations = JSON.parse((await journey.getAttribute("data-station-focus-offsets"))!) as { id: string; y: number }[];

    for (const station of stations) {
      // Sample the reading band after arrival, then reverse within it.
      for (const offset of [100, 240, 120]) {
        const y = Math.round(station.y + offset);
        await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
        await expect.poll(async () => {
          const rendered = Number(await journey.getAttribute("data-rendered-scroll-y"));
          // Avoid accepting a coincident point left over from a previous frame.
          if (Math.abs(rendered - y) > 8) return Infinity;
          return tipError(page, station.id);
        }, { timeout: 3500, message: `${station.id} at offset ${offset}` }).toBeLessThanOrEqual(3);
      }
      // Do not leave the last exhibit dwelling long enough to auto-play formation.
    }
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await expect.poll(async () => Number(await journey.getAttribute("data-history-progress"))).toBeLessThan(0.01);
    for (const station of stations) {
      await expect(page.getByTestId(`milestone-encounter-${station.id}`)).not.toHaveAttribute("transform", /translate/);
    }
  });
}
