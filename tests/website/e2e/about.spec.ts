import { expect, test } from "@playwright/test";

test.describe("About the chapter", () => {
  test("renders the editorial story and photo slots at desktop sizes", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    await page.goto("/about");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Advancing computing.");
    await expect(page.getByText("28 February 2018.")).toBeVisible();
    await expect(page.locator("[data-about-section]")).toHaveCount(7);
    await expect(page.locator("[data-about-photo]")).toHaveCount(8);
    await expect(page.locator("[data-about-photo] img:not([alt])")).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Meet our team" })).toHaveAttribute("href", "/team");

    for (const [width, height] of [[1600, 1000], [1440, 900], [1280, 800], [375, 667]]) {
      await page.setViewportSize({ width, height });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    }
    expect(errors).toEqual([]);
  });

  test("opens About directly and preserves native navigation and history", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/home");
    await page.getByTestId("mosaic-region-about").click();
    await expect(page).toHaveURL(/\/about$/);
    await expect(page.locator(".about-thread > path").last()).toBeVisible();
    await expect(page.locator("[data-about-handoff]")).toHaveCount(0);
    await page.goBack();
    await expect(page.getByTestId("mosaic-region-about")).toBeInViewport();
    await page.goForward();
    await expect(page).toHaveURL(/\/about$/);

    await page.getByRole("link", { name: "Meet our team" }).click();
    await expect(page).toHaveURL(/\/team$/);
    await page.goBack();
    await page.getByRole("link", { name: "Become part of the chapter" }).click();
    await expect(page).toHaveURL(/\/home#join-us$/);
    await expect(page.getByRole("heading", { name: "Become part of the thread." })).toBeInViewport();

    await page.goto("/home");
    await page.getByTestId("mosaic-region-events").click();
    await expect(page).toHaveURL(/\/events$/);
  });

  test("renders the whole thread during fast scrolling and supports reduced-motion navigation", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/about");
    const thread = page.locator(".about-thread > path").last();
    await expect(thread).toBeVisible();
    await page.evaluate(() => window.scrollTo({ top: 1800, behavior: "instant" }));
    await expect(page.getByRole("heading", { name: "Behind every thread, a person." })).toBeInViewport();
    await expect(thread).toBeVisible();
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
    await expect(thread).toHaveCSS("animation-name", "none");

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.getByRole("link", { name: "Return to the Living Mosaic" }).click();
    await expect(page).toHaveURL(/\/home$/);
    await page.getByTestId("mosaic-region-about").click();
    await expect(page).toHaveURL(/\/about$/);
    await expect(page.locator("[data-about-handoff]")).toHaveCount(0);
  });
});
