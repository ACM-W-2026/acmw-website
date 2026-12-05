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
  await expect(page.locator("#orderbook")).toHaveClass("project-paper");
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


test("paper notes keep phone scrolling and settle back after interaction", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/projects");
  const note = page.locator("#orderbook.project-paper");
  await note.scrollIntoViewIfNeeded();
  await expect(note).toBeVisible();
  await expect(page.getByRole("button", { name: "Travel to Orderbook", exact: true })).toHaveAttribute("aria-current", "location");
  const original = await note.evaluate(e => getComputedStyle(e).transform);
  await page.getByRole("button", { name: "Lift Orderbook note", exact: true }).click();
  await page.waitForTimeout(800);
  expect(await note.evaluate(e => getComputedStyle(e).transform)).toBe(original);
  await expect(note.getByRole("link", { name: "Explore the code" })).toHaveAttribute("href", "https://github.com/gkavinrajanCodes/Orderbook");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(note).toHaveCSS("touch-action", "pan-y");
  await page.setViewportSize({ width: 844, height: 390 });
  await page.locator("#tcp-sniffer.project-paper").scrollIntoViewIfNeeded();
  await expect(page.getByRole("button", { name: "Travel to TCP Sniffer", exact: true })).toHaveAttribute("aria-current", "location");
});

test("desktop reduced-motion deep links open the requested paper note", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/projects#iisy");
  await expect(page.locator("#iisy.project-paper").getByRole("heading", { name: "IIsy", exact: true })).toBeInViewport();
  await expect(page.getByRole("button", { name: "Travel to IIsy", exact: true })).toHaveAttribute("aria-current", "location");
});
