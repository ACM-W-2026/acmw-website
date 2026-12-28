import { expect, test } from "@playwright/test";

const destinations = [
  ["Events & Experiences", "/events"],
  ["Projects & Research", "/projects"],
  ["Gazette", "/editorial"],
  ["About ACM-W", "/about"],
  ["Our Team", "/team"],
] as const;

for (const mobile of [false, true]) {
  test.describe(mobile ? "phone history" : "desktop history", () => {
    test.use(mobile
      ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" }
      : { viewport: { width: 1440, height: 900 } });

    test("section returns preserve the Mosaic entry and browser forward", async ({ page }) => {
      const mosaic = page.getByRole("navigation", { name: "The Living Mosaic destinations" });
      const activate = (link: ReturnType<typeof page.getByRole>) => mobile ? link.tap() : link.click();

      for (const [label, path] of destinations) {
        await page.goto(mobile ? "/" : "/home");
        const destination = mosaic.getByRole("link", { name: label, exact: true });
        await activate(destination);
        await expect(page).toHaveURL(path);

        await page.goBack();
        await expect(page).toHaveURL("/home");
        await expect(destination).toBeInViewport();
        await expect(page.getByTestId("journey-page")).toBeHidden();
        await page.goForward();
        await expect(page).toHaveURL(path);

        await activate(page.getByRole("link", { name: "Back to Living Mosaic", exact: true }));
        await expect(page).toHaveURL("/home");
        await page.goForward();
        await expect(page).toHaveURL(path);
        await page.goBack();
        await expect(page).toHaveURL("/home");

        await activate(destination);
        await expect(page).toHaveURL(path);
        await activate(page.getByRole("link", { name: "Back to Living Mosaic", exact: true }));
        await expect(page).toHaveURL("/home");
      }
    });
  });
}

test("direct entry keeps native history and the visible arrow links to the Mosaic", async ({ page }) => {
  await page.goto("/about");
  await page.goto("/events");
  await page.goBack();
  await expect(page).toHaveURL("/about");
  await page.goForward();
  await expect(page).toHaveURL("/events");
  await page.getByRole("link", { name: "Back to Living Mosaic", exact: true }).click();
  await expect(page).toHaveURL("/home");
  await page.getByRole("link", { name: "Back to Timeline Story" }).click();
  await expect(page).toHaveURL("/");
});

test("return restores the Mosaic scroll position and preserves Team's internal history", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await page.goto("/home");
  await page.evaluate(() => scrollTo({ top: 140, behavior: "instant" }));
  await page.getByRole("link", { name: "Our Team", exact: true }).click();
  await expect(page).toHaveURL("/team");
  await page.locator("#open-technical-team").click();
  await expect(page).toHaveURL("/team#technical-team");

  await page.goBack();
  await expect(page).toHaveURL("/team");
  await page.goForward();
  await expect(page).toHaveURL("/team#technical-team");
  await page.goBack();
  await expect(page).toHaveURL("/team");
  await page.getByRole("link", { name: "Back to Living Mosaic", exact: true }).click();
  await expect(page).toHaveURL("/home");
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(140);
});

test("the Projects arrow preserves Forward after a project updates its URL", async ({ page }) => {
  await page.goto("/home");
  await page.getByRole("link", { name: "Projects & Research", exact: true }).click();
  await expect(page.locator(".lab-loading")).toBeHidden({ timeout: 60000 });
  await page.locator("#lab-project-index").getByRole("button", { name: "IIsy" }).click();
  await expect(page).toHaveURL("/projects#iisy");
  await page.getByRole("link", { name: "Back to Living Mosaic", exact: true }).click();
  await expect(page).toHaveURL("/home");
  await page.goForward();
  await expect(page).toHaveURL("/projects#iisy");
});
