import { expect, test, type Page } from "@playwright/test";

type Station = {
  id: string;
  y: number;
  approach: number;
  attach: number;
  ready: number;
  departure: number;
  closeEnd: number;
  release: number;
};

async function watchCanvasEndpoint(page: Page) {
  // Read the endpoint that reaches CanvasRenderingContext2D.stroke, including
  // its drawing transform. Do not reconstruct it from the station's progress.
  await page.addInitScript(() => {
    const ctx = CanvasRenderingContext2D.prototype;
    const end = new WeakMap<CanvasRenderingContext2D, { x: number; y: number } | null>();
    const lineTo = ctx.lineTo;
    const stroke = ctx.stroke;
    ctx.lineTo = function (x, y) {
      if (!end.has(this)) {
        end.set(this, this.canvas.closest('[data-testid="living-helix-overlay"]') ? { x, y } : null);
      }
      const point = end.get(this);
      if (point) {
        point.x = x;
        point.y = y;
      }
      lineTo.call(this, x, y);
    };
    ctx.stroke = function (path?: Path2D) {
      const point = end.get(this);
      if (point && !path && this.lineWidth === 2) {
        // The solid center strand is the final 2px stroke in each frame.
        const drawn = new DOMPoint(point.x, point.y).matrixTransform(this.getTransform());
        this.canvas.dataset.testEndpoint = JSON.stringify([drawn.x, drawn.y]);
      }
      Reflect.apply(stroke, this, path ? [path] : []);
    };
  });
}

async function moveTo(page: Page, offset: number) {
  const y = Math.round(offset);
  await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
  await expect.poll(async () => {
    const rendered = await page.getByTestId("journey-page").getAttribute("data-rendered-scroll-y");
    return Math.abs(Number(rendered) - y);
  }).toBeLessThan(0.5);
}

async function tipError(page: Page, id: string) {
  return page.evaluate((stationId) => {
    const canvas = document.querySelector<HTMLCanvasElement>('[data-testid="living-helix-overlay"] canvas');
    const anchor = document.querySelector<SVGCircleElement>(`#station-anchor-${stationId} circle`);
    const bead = document.querySelector<SVGCircleElement>('[data-testid="travelling-golden-bead"]');
    if (!canvas?.dataset.testEndpoint || !anchor || !bead) return Infinity;
    const rect = canvas.getBoundingClientRect();
    const [x, y] = JSON.parse(canvas.dataset.testEndpoint) as [number, number];
    const anchorRect = anchor.getBoundingClientRect();
    const beadRect = bead.getBoundingClientRect();
    return Math.max(
      Math.hypot(anchorRect.x + anchorRect.width / 2 - rect.left - x * rect.width / canvas.width,
        anchorRect.y + anchorRect.height / 2 - rect.top - y * rect.height / canvas.height),
      Math.hypot(anchorRect.x + anchorRect.width / 2 - beadRect.x - beadRect.width / 2,
        anchorRect.y + anchorRect.height / 2 - beadRect.y - beadRect.height / 2),
    );
  }, id);
}

const midway = (a: number, b: number) => (a + b) / 2;

for (const viewport of [{ width: 1600, height: 1000 }, { width: 1440, height: 900 },
  { width: 1280, height: 800 }, { width: 1440, height: 600 }]) {
  test(`pioneer arrival, reading and reversal at ${viewport.width}x${viewport.height}`, async ({ page }) => {
    test.setTimeout(90000);
    await watchCanvasEndpoint(page);
    await page.setViewportSize(viewport);
    await page.goto("/");
    const journey = page.getByTestId("journey-page");
    await expect(journey).toHaveAttribute("data-station-focus-offsets", /PION-06/);
    await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
    });
    const stations = JSON.parse((await journey.getAttribute("data-station-focus-offsets"))!) as Station[];
    expect(stations.length).toBeGreaterThan(1);
    const gaps = stations.slice(1).map((station, i) => station.y - stations[i].y);
    expect(Math.max(...gaps) / Math.min(...gaps)).toBeLessThan(1.12);
    const anchors = await page.locator('[data-testid^="station-anchor-"] circle:first-child')
      .evaluateAll((circles) => circles.map((circle) => Number(circle.getAttribute("cy"))));
    const worldGaps = anchors.slice(1).map((y, i) => y - anchors[i]);
    expect(Math.max(...worldGaps) - Math.min(...worldGaps)).toBeLessThanOrEqual(1);

    for (const station of stations) {
      const group = page.getByTestId(`milestone-encounter-${station.id}`);
      const exhibit = page.locator(`[data-exhibit-id="${station.id}"]`);
      const content = exhibit.locator(".obsidian-content");
      expect(station.departure - station.ready).toBeGreaterThan(station.ready - station.attach);
      await moveTo(page, station.approach - 16);
      await expect(group).not.toHaveAttribute("transform", /translate/);
      await moveTo(page, midway(station.approach, station.attach));
      await expect(group).toHaveAttribute("transform", /translate/);
      await expect(exhibit).toHaveAttribute("data-exhibit-state", "closed");

      for (const offset of [station.attach + 16, midway(station.attach, station.ready), station.y,
        midway(station.y, station.departure), station.departure + 16, midway(station.departure, station.closeEnd),
        station.y, midway(station.attach, station.ready)]) {
        await moveTo(page, offset);
        await expect.poll(() => tipError(page, station.id)).toBeLessThanOrEqual(3);
        const reading = offset >= station.ready && offset < station.departure;
        if (reading) {
          // Inspect immediately after arrival in rendered scroll, before any wait for opening.
          const metrics = await content.evaluate((el) => {
            const rect = el.getBoundingClientRect();
            return { opacity: Number(getComputedStyle(el).opacity), top: rect.top, bottom: rect.bottom };
          });
          expect(metrics.opacity).toBeGreaterThanOrEqual(.99);
          expect(metrics.top).toBeGreaterThanOrEqual(0);
          expect(metrics.bottom).toBeLessThanOrEqual(viewport.height);
        }
        if (offset === midway(station.attach, station.ready) || offset === midway(station.departure, station.closeEnd)) {
          await expect(exhibit).toHaveAttribute("data-exhibit-state", "transitioning");
        }
      }
      await moveTo(page, midway(station.approach, station.attach));
      await expect(exhibit).toHaveAttribute("data-exhibit-state", "closed");
      await moveTo(page, station.release + 16);
      await expect(group).not.toHaveAttribute("transform", /translate/);
      await expect(exhibit).toHaveAttribute("data-exhibit-state", "closed");
    }
    await moveTo(page, 0);
    for (const { id } of stations) {
      await expect(page.getByTestId(`milestone-encounter-${id}`)).not.toHaveAttribute("transform", /translate/);
    }
  });
}

test("continuous scrolling makes Hamilton readable before focus", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const journey = page.getByTestId("journey-page");
  await expect(journey).toHaveAttribute("data-station-focus-offsets", /PION-04/);
  const stations = JSON.parse((await journey.getAttribute("data-station-focus-offsets"))!) as Station[];
  const station = stations.find(({ id }) => id === "PION-04")!;
  await moveTo(page, station.approach - 80);
  const result = await page.evaluate(({ id, y, departure }) => new Promise<{ firstReadable: number; firstFocusOpacity: number }>((resolve) => {
    const journey = document.querySelector<HTMLElement>('[data-testid="journey-page"]')!;
    const content = document.querySelector<HTMLElement>(`[data-exhibit-id="${id}"] .obsidian-content`)!;
    const initialScroll = window.scrollY;
    const started = performance.now();
    let firstReadable = -1;
    let firstFocusOpacity = -1;
    function frame(now: number) {
      const rendered = Number(journey.dataset.renderedScrollY);
      const opacity = Number(getComputedStyle(content).opacity);
      if (firstReadable < 0 && opacity >= 0.99) firstReadable = rendered;
      if (firstFocusOpacity < 0 && rendered >= y) firstFocusOpacity = opacity;
      if (rendered >= y + 10 || now - started > 6000) {
        resolve({ firstReadable, firstFocusOpacity });
        return;
      }
      window.scrollTo({ top: Math.min(departure - 10, initialScroll + (now - started) * 0.44), behavior: "instant" });
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }), station);
  expect(result.firstReadable).toBeGreaterThan(station.attach);
  expect(result.firstReadable).toBeLessThan(station.y);
  expect(result.firstFocusOpacity).toBeGreaterThanOrEqual(.99);
});
