import { test, expect } from "@playwright/test";

test("lab travels through the index, reverses on scroll, and preserves source links", async ({ page }) => {
  await page.goto("/projects");
  await expect(page.locator(".lab-loading")).toBeHidden({ timeout: 60000 });
  await expect(page.locator(".lab-viewport canvas")).toBeVisible();
  await page.locator("#lab-project-index").getByRole("button", { name: "IIsy" }).click();
  await expect(page.locator("main")).toHaveAttribute("data-station", "2", { timeout: 10000 });
  await expect(page).toHaveURL(/#iisy$/);
  await expect(page.locator("#iisy a").first()).toHaveAttribute("href", "https://github.com/gkavinrajanCodes/iisy");
  await page.getByRole("button", { name: "Travel to TCP Sniffer", exact: true }).click();
  await expect(page.locator("main")).toHaveAttribute("data-station", "3", { timeout: 10000 });
  await page.waitForTimeout(1500);
  await page.mouse.wheel(0, -10000);
  await expect(page.locator("main")).toHaveAttribute("data-station", "0", { timeout: 10000 });
  await page.getByRole("button", { name: "Reading view" }).click();
  await expect(page.locator(".lab-flat-content")).toBeVisible();
  await expect(page.locator("#tcp-sniffer")).toContainText("Offline .pcap analysis");
  await expect(page.locator("#orderbook")).toHaveCSS("--station-color", "#65bdeb");
  await page.getByRole("button", { name: "Return to 3D lab" }).click();
  await expect(page.locator(".lab-viewport canvas")).toBeVisible();
  await expect(page.locator(".lab-loading")).toBeHidden({ timeout: 60000 });
});

test("project deep links enter the correct station", async ({ page }) => {
  await page.goto("/projects#orderbook");
  await expect(page.locator(".lab-loading")).toBeHidden({ timeout: 60000 });
  await expect(page.locator("main")).toHaveAttribute("data-station", "1");
});

test("reduced motion provides all projects without a moving camera", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/projects");
  await expect(page.locator(".lab-flat-content")).toBeVisible();
  await expect(page.locator(".lab-viewport canvas")).toHaveCount(0);
  for (const name of ["Orderbook", "IIsy", "TCP Sniffer"]) await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("phones default to reading view and can explicitly opt into 3D", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/projects#tcp-sniffer");
  await expect(page.locator(".lab-flat-content")).toBeVisible();
  await expect(page.locator(".lab-viewport canvas")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "TCP Sniffer", exact: true })).toBeInViewport();
  await page.getByRole("button", { name: "Return to 3D lab" }).click();
  await expect(page.locator(".lab-loading")).toBeHidden({ timeout: 60000 });
  await expect(page.locator(".lab-viewport canvas")).toBeVisible();
});
