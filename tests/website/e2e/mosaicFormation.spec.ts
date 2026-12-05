import { expect, test, type Page } from "@playwright/test";

const journey = (page: Page) => page.getByTestId("journey-page");
const stage = (page: Page) => page.getByTestId("mosaic-formation");

async function enterStory(page: Page) {
  await page.goto("/");
  await expect(journey(page)).toHaveAttribute("data-formation-end", /^\d/);
}

async function scrollThrough(page: Page, progress: number) {
  await journey(page).evaluate((element, fraction) => {
    const start = Number(element.dataset.formationStart);
    const end = Number(element.dataset.formationEnd);
    window.scrollTo({ top: Math.round(start + (end - start) * fraction), behavior: "instant" });
  }, progress);
  if (progress >= 1) await expect(journey(page)).toHaveAttribute("data-formation-progress", "1.0000");
  else await expect.poll(async () => Number(await journey(page).getAttribute("data-formation-progress")))
    .toBeCloseTo(Math.max(0, progress), 2);
}

test.use({ viewport: { width: 1600, height: 1000 } });

test("scrubs connected boundaries, artwork and navigation in both directions", async ({ page }) => {
  await enterStory(page);
  await scrollThrough(page, -.035);
  await expect(page.getByTestId("travelling-golden-bead")).toBeAttached();
  await scrollThrough(page, .08);
  await expect(stage(page).locator(".formation-narrative")).toHaveCSS("opacity", "1");
  await expect(page.getByTestId("fork-branch-centre")).toHaveCount(0);
  await expect(stage(page).locator(".formation-home")).toHaveAttribute("inert", "");

  const stroke = stage(page).locator("[data-weave-start]").first();
  await scrollThrough(page, .45);
  const firstDraw = Number(await stroke.getAttribute("stroke-dashoffset"));
  expect(firstDraw).toBeGreaterThan(0);
  expect(firstDraw).toBeLessThan(1);

  await scrollThrough(page, .81);
  const artwork = stage(page).locator(".formation-artwork").first();
  await expect(artwork).toHaveAttribute("mask", /formation/);
  await scrollThrough(page, .45);
  expect(Number(await stroke.getAttribute("stroke-dashoffset"))).toBeCloseTo(firstDraw, 3);
  await scrollThrough(page, .18);
  await expect(stroke).toHaveAttribute("stroke-dashoffset", "1.0000");
  await scrollThrough(page, .92);
  await scrollThrough(page, .24);
  await scrollThrough(page, 1);
  await expect(artwork).not.toHaveAttribute("mask");
  await expect(stage(page).locator(".formation-home")).not.toHaveAttribute("inert");
  await expect(page).toHaveURL(/\/$/);
  await scrollThrough(page, .65);
  await expect(stage(page).locator(".formation-home")).toHaveAttribute("inert", "");
  await scrollThrough(page, -.05);
  await expect(page.getByTestId("timeline-living-atmosphere")).toHaveCount(1);
});

test("the same SVG settles into the approved homepage and keeps scrolling to Join Us", async ({ page }) => {
  await page.goto("/home");
  const approved = await page.getByTestId("mosaic-svg").boundingBox();
  await enterStory(page);
  const svg = await page.getByTestId("mosaic-svg").elementHandle();
  await scrollThrough(page, .45);
  await scrollThrough(page, 1);
  const settled = await page.getByTestId("mosaic-svg").boundingBox();
  expect(settled).toEqual(approved);
  expect(await svg?.evaluate((node) => node === document.querySelector('[data-testid="mosaic-svg"]'))).toBe(true);
  await expect(page.getByTestId("mosaic-svg").getByRole("link")).toHaveCount(5);
  await expect(page.getByTestId("mosaic-region-cspathshala")).toBeDisabled();
  for (const destination of ["events", "projects", "editorial", "about", "team"]) {
    const link = page.getByTestId(`mosaic-region-${destination}`);
    await expect(link).toHaveAttribute("href", `/${destination}`);
    await link.click();
    await expect(page).toHaveURL(new RegExp(`/${destination}$`));
    await expect(stage(page)).toBeHidden();
    await page.goBack();
    await expect(journey(page)).toHaveAttribute("data-formation-progress", "1.0000");
    await expect(page.getByTestId("mosaic-svg")).toBeInViewport({ ratio: 1 });
  }
  await page.mouse.wheel(0, 830);
  await expect(page.getByRole("heading", { name: "Become part of the thread." })).toBeInViewport();
  await expect(page.getByRole("link", { name: "Email the chapter" })).toHaveAttribute("href", /^mailto:/);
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
