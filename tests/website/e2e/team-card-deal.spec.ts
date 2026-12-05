import { expect, test } from "@playwright/test";

const expectedCounts = [5, 2, 5, 6, 7, 5, 5, 6];

test.describe("Team CardDeal scroll experience", () => {
  test("deals every member card through the responsive grid", async ({ page }) => {
    test.setTimeout(120_000);
    for (const width of [1280, 768, 390]) {
      await page.setViewportSize({ width, height: width < 640 ? 844 : 900 });
      await page.goto("/team");

      const verticals = page.getByTestId("team-vertical");
      const deals = page.getByTestId("card-deal-sequence");
      await expect(verticals).toHaveCount(8);
      await expect(deals).toHaveCount(8);

      const renderedCounts = await verticals.evaluateAll((sections) =>
        sections.map((section) => Number(section.getAttribute("data-card-count"))),
      );
      expect(renderedCounts).toEqual(expectedCounts);

      for (let index = 0; index < expectedCounts.length; index += 1) {
        const deal = deals.nth(index);
        await expect(deal.locator("[data-card]")).toHaveCount(expectedCounts[index]);
        await deal.evaluate((section) => {
          const top = window.scrollY + section.getBoundingClientRect().top;
          const range = section.getBoundingClientRect().height - window.innerHeight;
          window.scrollTo({ top: top + Math.max(0, range) * 0.4, behavior: "instant" });
        });
        const panel = deal.locator(".sticky");
        await expect.poll(async () => Math.abs(
          await panel.evaluate((element) => element.getBoundingClientRect().top),
        ), { timeout: 6000 }).toBeLessThanOrEqual(2);
        await expect.poll(async () => deal.locator("[data-card]").evaluateAll((cards) =>
          cards.filter((card) => {
            const element = card as HTMLElement;
            return Number(element.style.getPropertyValue("--fill")) > 0 &&
              !element.style.transform.includes("rotateY(0.00deg)");
          }).length,
        ), { timeout: 6000 }).toBeGreaterThanOrEqual(2);

        await deal.evaluate((section) => {
          const top = window.scrollY + section.getBoundingClientRect().top;
          const range = section.getBoundingClientRect().height - window.innerHeight;
          window.scrollTo({ top: top + Math.max(0, range), behavior: "instant" });
        });

        const layers = deal.locator("[data-deal-layers]");
        await expect.poll(async () => Number(await layers.evaluate((element) =>
          getComputedStyle(element).getPropertyValue("--form"),
        )), { timeout: 6000 }).toBe(1);

        const landedCards = await deal.locator("[data-card]").evaluateAll((cards) =>
          cards.every((card) => {
            const element = card as HTMLElement;
            const yRotation = Number(/rotateY\((-?[\d.]+)deg\)/.exec(element.style.transform)?.[1] ?? Infinity);
            const zRotation = Number(/rotateZ\((-?[\d.]+)deg\)/.exec(element.style.transform)?.[1] ?? Infinity);
            return element.style.visibility === "visible" &&
              Math.abs(yRotation) < 0.1 &&
              Math.abs(zRotation) < 0.1;
          }),
        );
        expect(landedCards).toBe(true);

        if (expectedCounts[index] === 5) {
          const rowCounts = await deal.locator("[data-card]").evaluateAll((cards) => {
            const rows = new Map<number, number>();
            for (const card of cards) {
              const row = Math.round(card.getBoundingClientRect().top);
              rows.set(row, (rows.get(row) ?? 0) + 1);
            }
            return [...rows.values()];
          });
          expect(rowCounts).toEqual(width < 700 ? [1, 1, 1, 1, 1] : [3, 2]);
        }
      }

      const noHorizontalOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      );
      expect(noHorizontalOverflow).toBe(true);
    }
  });

  test("renders every card immediately without 3D motion when reduced motion is preferred", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const width of [1280, 768, 390]) {
      await page.setViewportSize({ width, height: width < 640 ? 844 : 900 });
      await page.goto("/team");

      const verticals = page.getByTestId("team-vertical");
      const cards = page.locator("[data-card]");
      const portraits = page.locator("[data-member-id] img");
      await expect(cards).toHaveCount(41);
      await expect(portraits).toHaveCount(39);
      const centeredRows = await verticals.evaluateAll((sections) =>
        sections.every((section) => {
          const cards = [...section.querySelectorAll<HTMLElement>("[data-card]")];
          const grid = cards[0]?.parentElement;
          if (!grid) return false;
          const gridCenter = grid.getBoundingClientRect().left + grid.clientWidth / 2;
          const rows = new Map<number, DOMRect[]>();
          for (const card of cards) {
            const rect = card.getBoundingClientRect();
            const row = Math.round(rect.top);
            rows.set(row, [...(rows.get(row) ?? []), rect]);
          }
          return [...rows.values()].every((row) => {
            const rowCenter = (row[0].left + row[row.length - 1].right) / 2;
            return Math.abs(rowCenter - gridCenter) < 2;
          });
        }),
      );
      expect(centeredRows).toBe(true);

      const fiveMemberRows = await verticals.evaluateAll((sections) =>
        sections
          .filter((section) => section.getAttribute("data-card-count") === "5")
          .map((section) => {
            const rows = new Map<number, number>();
            for (const card of section.querySelectorAll<HTMLElement>("[data-card]")) {
              const row = Math.round(card.getBoundingClientRect().top);
              rows.set(row, (rows.get(row) ?? 0) + 1);
            }
            return [...rows.values()];
          }),
      );
      expect(fiveMemberRows).toHaveLength(4);
      expect(fiveMemberRows).toEqual(
        Array.from({ length: 4 }, () =>
          width < 700 ? [1, 1, 1, 1, 1] : [3, 2],
        ),
      );

      await portraits.evaluateAll((images) => {
        for (const image of images) {
          (image as HTMLImageElement).loading = "eager";
        }
      });
      await expect.poll(async () => portraits.evaluateAll((images) =>
        images.every((image) => {
          const portrait = image as HTMLImageElement;
          return portrait.complete && portrait.naturalWidth > 0;
        }),
      ), { timeout: 10000 }).toBe(true);
      await expect.poll(async () => cards.evaluateAll((items) =>
        items.every((card) => (card as HTMLElement).style.visibility === "visible"),
      ), { timeout: 10000 }).toBe(true);
      const remainingFill = await cards.evaluateAll((items) => items.map((card) =>
        Number((card as HTMLElement).style.getPropertyValue("--fill")),
      ));
      expect(remainingFill.every((fill) => fill < 0.001)).toBe(true);
      await expect(page.locator('[data-testid="card-deal-sequence"][data-reduced-motion="true"]')).toHaveCount(8);
    }
  });
});
