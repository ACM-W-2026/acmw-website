import { expect, test } from "@playwright/test";
import { CHAPTER_TENURES } from "../../../src/data/chapterTeam";

const groups = CHAPTER_TENURES[0].verticals;

for (const width of [1440, 768, 390]) {
  test(`interlace shows every role with photographs at ${width}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    const photos: string[] = [];
    page.on("request", (request) => {
      if (request.url().includes("team_photos_ready"))
        photos.push(request.url());
    });
    await page.goto("/team");
    await expect(page.locator("[data-vertical-id]")).toHaveCount(groups.length);
    await expect(page.locator("article")).toHaveCount(0);
    await expect(page.locator(".loom-art")).toBeInViewport();
    expect(photos).toEqual([]);
    await page.locator("#open-" + groups[0].id).click();
    for (const group of groups) {
      await page.getByLabel("Switch team").selectOption(group.id);
      await expect(page.locator("article")).toHaveCount(group.members.length);
      for (const member of group.members) {
        const record = page.locator('[data-member-id="' + member.id + '"]');
        await expect(record.locator("img")).toHaveAttribute("alt", member.image.kind === "photo" ? member.image.alt : "");
        await record.scrollIntoViewIfNeeded();
        await expect.poll(() => record.locator("img").evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
        await expect(record).toHaveAttribute("data-level", member.level);
        await expect(record).toContainText(member.name);
        await expect(record).toContainText(member.designation);
        await expect(record).toContainText(member.yearOfStudy);
      }
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width);
    }
    const leaders = page.locator(".loom-leads article");
    await expect(leaders).toHaveCount(2);
    expect(
      await leaders.evaluateAll(
        (items) => new Set(items.map((item) => item.clientWidth)).size,
      ),
    ).toBe(1);
    await page.getByText("All teams").click();
    await expect(page.locator("#open-public-relations")).toBeFocused();
    await page.locator("#open-faculty-coordinator").click();
    await expect(page.getByTestId("faculty-coordinator-card")).toContainText(
      "Dr. P. Mirunalini",
    );
    await page.keyboard.press("Escape");
    await expect(page.locator("#open-faculty-coordinator")).toBeFocused();
    expect(photos.length).toBeGreaterThan(0);
  });
}
test("keyboard, deep links, reduced motion and history", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/team");
  const button = page.locator("#open-technical-team");
  await button.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("h2")).toBeFocused();
  await expect(page).toHaveURL(/#technical-team$/);
  expect(
    await page
      .locator("main")
      .evaluate((e) => e.getAnimations({ subtree: true }).length),
  ).toBe(0);
  await page.goBack();
  await expect(button).toBeFocused();
  await page.goForward();
  await expect(page.locator("article")).toHaveCount(6);
  await page.reload();
  await expect(page.locator("article")).toHaveCount(6);
  await page.getByRole("link", { name: "Back to Living Mosaic" }).click();
  await expect(page).toHaveURL(/\/home$/);
});

test("the interlaced yarn and its label select the same group", async ({
  page,
}) => {
  await page.goto("/team");
  const art = page.locator(".loom-art");
  await expect(art.locator("canvas").first()).toHaveAttribute("width", /\d+/);
  await art.evaluate(async (el) => {
    await Promise.all(el.getAnimations().map((a) => a.finished));
  });
  const box = await art.boundingBox();
  const position = { x: box!.width * 0.015, y: box!.height / 8 };
  await art.hover({ position });
  await expect(page.locator("#open-office-bearers-seniors")).toHaveAttribute(
    "data-lit",
    "true",
  );
  await art.click({ position });
  await expect(page.locator("article")).toHaveCount(5);
  await page.getByText("All teams").click();
  await expect(page.locator("#open-office-bearers-seniors")).toBeFocused();
});
