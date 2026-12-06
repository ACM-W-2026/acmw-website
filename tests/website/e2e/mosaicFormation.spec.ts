import { expect, test, type Page } from "@playwright/test";

const journey = (page: Page) => page.getByTestId("journey-page");
const stage = (page: Page) => page.getByTestId("mosaic-formation");

async function enterStory(page: Page) {
  await page.goto("/");
  await expect(journey(page)).toHaveAttribute("data-formation-end", /^\d/);
}

test.use({ viewport: { width: 1600, height: 1000 } });

test("Fei-Fei Li stays readable until scrolling into formation", async ({ page }) => {
  await page.goto("/home");
  await page.evaluate(() => document.fonts.ready);
  const approved = await page.getByTestId("mosaic-svg").boundingBox();
  await enterStory(page);

  const end = Number(await journey(page).getAttribute("data-formation-start"));
  await expect(journey(page)).toHaveAttribute("data-station-focus-offsets", /PION-06/);
  const stations = JSON.parse((await journey(page).getAttribute("data-station-focus-offsets"))!) as { id: string; y: number }[];
  const focus = stations.find(({ id }) => id === "PION-06")!.y;
  await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), focus);
  await expect(page.locator('[data-exhibit-id="PION-06"]')).toHaveAttribute("data-exhibit-state", "open");
  await page.waitForTimeout(2500); // The previous trigger played automatically after 2200ms.
  await expect(page.locator('[data-exhibit-id="PION-06"]')).toHaveAttribute("data-exhibit-state", "open");
  await expect(journey(page)).not.toHaveAttribute("data-formation-playing");
  await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), Math.ceil(end));
  await expect(journey(page)).toHaveAttribute("data-formation-playing", "");
  await expect(stage(page).locator(".formation-narrative")).toHaveCSS("opacity", "1", { timeout: 6000 });
  await expect(stage(page).locator(".formation-home")).toHaveAttribute("inert", "");
  await expect(page.getByTestId("fork-branch-centre")).toHaveCount(0);

  // Playback owns the camera even if a visitor tries to scroll backwards.
  await page.mouse.wheel(0, -2000);
  await expect.poll(async () => Number(await journey(page).getAttribute("data-formation-progress")), { timeout: 8000 })
    .toBeGreaterThan(.6);
  await expect(page).toHaveURL(/\/home$/, { timeout: 12000 });
  await expect(stage(page)).toBeHidden();
  expect(await page.locator('main:visible').getByTestId("mosaic-svg").boundingBox()).toEqual(approved);
  await expect(page.locator('main:visible').getByTestId("mosaic-svg").getByRole("link")).toHaveCount(5);
  await expect(page.locator('main:visible').getByTestId("mosaic-region-cspathshala")).toBeDisabled();
  await page.getByRole("heading", { name: "Become part of the thread." }).scrollIntoViewIfNeeded();
  await expect(page.getByRole("link", { name: "acm-w@ssn.edu.in", exact: true })).toBeInViewport();

  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('[data-exhibit-id="PION-06"]')).toBeInViewport();
  await page.waitForTimeout(2400); // Beyond the automatic checkpoint hold.
  await expect(journey(page)).not.toHaveAttribute("data-formation-playing");
  await expect(page).toHaveURL(/\/$/);
});

test("Skip to Formation plays automatically without reaching the last exhibit", async ({ page }) => {
  await enterStory(page);
  await page.getByTestId("skip-to-formation-button").click();
  await expect(stage(page).locator(".formation-narrative")).toHaveCSS("opacity", "1");
  await expect(page).toHaveURL(/\/home$/, { timeout: 12000 });
  await expect(stage(page)).toBeHidden();
  await page.goBack();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(50);
});

test("reduced motion provides the completed Mosaic and no pinned sequence", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByTestId("skip-to-formation-button")).toBeHidden();
  await expect(stage(page).locator(".formation-home")).not.toHaveAttribute("inert");
  await expect(stage(page).locator(".formation-runway")).toHaveCSS("height", "0px");
  await page.getByTestId("skip-to-mosaic-button").click();
  await expect(page).toHaveURL(/\/home$/);
  await expect(page.getByTestId("mosaic-svg").getByRole("link")).toHaveCount(5);
  await expect(stage(page)).toBeHidden();
});
