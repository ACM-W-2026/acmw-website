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
  await page.getByRole("button", { name: "Return from TCP Sniffer to projects board", exact: true }).click();
  await expect(page.locator("main")).toHaveAttribute("data-station", "0", { timeout: 10000 });
  await page.getByRole("button", { name: "Travel to Orderbook", exact: true }).click();
  await expect(page.locator("main")).toHaveAttribute("data-station", "1", { timeout: 10000 });
  await page.waitForTimeout(1500);
  await page.mouse.wheel(0, -10000);
  await expect(page.locator("main")).toHaveAttribute("data-station", "0", { timeout: 10000 });
  await page.getByRole("button", { name: "Reading view" }).click();
  await expect(page.locator(".lab-flat-content")).toBeVisible();
  await expect(page.locator("#tcp-sniffer")).toContainText("Offline .pcap analysis");
  await expect(page.locator("#orderbook")).toHaveClass(/dossier-section/);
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


test("dossier keeps phone content readable without an obstructing index", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/projects");
  const note = page.locator("#orderbook.dossier-section");
  await note.scrollIntoViewIfNeeded();
  await expect(note).toBeVisible();
  expect(await note.evaluate(e => getComputedStyle(e, "::before").display)).toBe("none");
  await expect(page.locator("#lab-project-index")).toHaveCount(0);
  await expect(note.getByRole("link", { name: "Explore the code" })).toHaveAttribute("href", "https://github.com/gkavinrajanCodes/Orderbook");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.locator("h1")).toHaveCount(1);
  await page.setViewportSize({ width: 844, height: 390 });
  await page.locator("#tcp-sniffer.dossier-section").scrollIntoViewIfNeeded();
  await expect(page.locator("#lab-project-index")).toHaveCount(0);
});

test("desktop reduced-motion deep links open the requested dossier", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/projects#iisy");
  await expect(page.locator("#iisy.dossier-section").getByRole("heading", { name: "IIsy", exact: true })).toBeInViewport();
  await expect(page.locator("#lab-project-index")).toHaveCount(0);
});

test("reading thread advances and reverses with scroll and stops for reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/projects");
  const thread = page.getByTestId("dossier-thread");
  await expect(thread).toHaveAttribute("data-progress", /[0-9]/);
  const initial = Number(await thread.getAttribute("data-progress"));
  await page.evaluate(() => window.scrollTo({ top: 1200, behavior: "instant" }));
  await expect.poll(async () => Number(await thread.getAttribute("data-progress"))).toBeGreaterThan(initial + 0.1);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect.poll(async () => Number(await thread.getAttribute("data-progress"))).toBeCloseTo(initial, 2);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(thread).toBeHidden();
});


test("fully focused monitors return to the board by clicking the visible X", async ({ page }) => {
  await page.goto("/projects#orderbook");
  await expect(page.locator(".lab-loading")).toBeHidden({ timeout: 60000 });
  for (const [index, title] of ["Orderbook", "IIsy", "TCP Sniffer"].entries()) {
    if (index > 0) await page.getByRole("button", { name: `Travel to ${title}`, exact: true }).click();
    await expect(page.locator("main")).toHaveAttribute("data-station", String(index + 1));
    await page.waitForTimeout(3500);
    const close = page.getByRole("button", { name: `Return from ${title} to projects board`, exact: true });
    await close.click({ trial: true });
    const rect = await close.boundingBox();
    expect(rect).not.toBeNull();
    await page.mouse.click(rect!.x + rect!.width / 2, rect!.y + rect!.height / 2);
    await expect(page.locator("main")).toHaveAttribute("data-station", "0", { timeout: 10000 });
    await page.waitForTimeout(3500);
  }
  const wordmark = page.locator(".lab-wordmark");
  expect((await wordmark.boundingBox())!.x).toBeLessThan(50);
});
