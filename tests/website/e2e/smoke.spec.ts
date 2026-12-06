import { test, expect } from "@playwright/test";

const CANONICAL_ROUTES = [
  { path: "/", title: "SSN ACM-W Student Chapter", testId: "journey-page" },
  { path: "/home", title: "SSN ACM-W Student Chapter", heading: "The Living World of SSN ACM-W" },
  { path: "/about", title: "SSN ACM-W Student Chapter", heading: "About ACM-W" },
  // Events & Experiences section (src/sections/events), owned by Aarthi.
  { path: "/events", title: "SSN ACM-W Student Chapter", heading: "Events & Experiences" },
  { path: "/projects", title: "SSN ACM-W Student Chapter", heading: "Projects & Research" },
  { path: "/outreach", title: "SSN ACM-W Student Chapter", heading: "Outreach & CSpathshala" },
  { path: "/team", title: "SSN ACM-W Student Chapter", heading: "Team & Leadership" },
  { path: "/join-us", title: "SSN ACM-W Student Chapter", heading: "Join Us · The Future" },
];

test.describe("Canonical Eight-Route Topology & Accessibility Smoke Suite", () => {
  for (const route of CANONICAL_ROUTES) {
    test(`route ${route.path} responds successfully with accessible skip link and valid heading`, async ({
      page,
    }) => {
      const response = await page.goto(route.path);
      expect(response?.status()).toBe(200);

      // Verify skip to main content accessibility link
      const skipLink = page.locator('a[href="#main-content"]');
      await expect(skipLink).toBeAttached();

      // Verify page title
      await expect(page).toHaveTitle(/SSN ACM-W/);

      // Verify main content container
      const main = page.locator("#main-content");
      await expect(main).toBeAttached();

      if (route.heading) {
        await expect(page.locator("h1")).toContainText(route.heading);
      }
    });
  }
});

test.describe("The Thread We Carry & Terminal Fork Journey", () => {
  test("native scroll journey advances forward and reverses cleanly", async ({ page }) => {
    await page.goto("/");
    const journeyPage = page.locator('[data-testid="journey-page"]');
    await expect(journeyPage).toBeVisible();

    // Verify initial state
    await expect(journeyPage).toHaveAttribute("data-history-progress", /^0(\.0+)?$/);

    // Verify presence of spark bead, rotating helix canvas, and living atmosphere
    const spark = page.locator('[data-testid="travelling-golden-bead"]');
    await expect(spark).toBeAttached();
    await expect(page.locator('[data-testid="living-helix-overlay"]')).toBeAttached();
    await expect(page.locator('[data-testid="timeline-living-atmosphere"]')).toBeAttached();
    await page.waitForTimeout(600);

    // Scroll down to mid-timeline
    await page.evaluate(() => window.scrollTo({ top: 3000, behavior: "instant" }));
    await page.waitForTimeout(600);

    // Progress should have updated
    const midProgress = await journeyPage.getAttribute("data-history-progress");
    expect(Number(midProgress)).toBeGreaterThan(0);

    // Scroll down to Terminal Fork
    await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
    await page.waitForTimeout(500);

    const forkProgress = await journeyPage.getAttribute("data-fork-progress");
    expect(Number(forkProgress)).toBeGreaterThan(0);

    // Scroll backwards to verify reverse uncurling and stability
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForTimeout(500);

    const resetProgress = await journeyPage.getAttribute("data-history-progress");
    expect(Number(resetProgress)).toBeLessThan(0.1);
  });

  test("reloading page resets scroll to origin and maintains clean void initial presentation", async ({ page }) => {
    await page.goto("/");
    await page.waitForTimeout(400);

    // Scroll to mid-timeline
    await page.evaluate(() => window.scrollTo({ top: 1800, behavior: "instant" }));
    await page.waitForTimeout(300);

    // Reload page
    await page.reload();
    await page.waitForTimeout(400);

    // Assert scroll position was cleanly reset by manual scroll restoration
    const scrollY = await page.evaluate(() => window.scrollY);
    expect(scrollY).toBeLessThanOrEqual(50);

    // Assert frame trace has 0 opacity initially
    const frameTrace = page.locator('#frame-trace-PION-01');
    if ((await frameTrace.count()) > 0) {
      const opacity = await frameTrace.evaluate((el) => window.getComputedStyle(el).opacity);
      expect(Number(opacity)).toBe(0);
    }
  });

  test("terminal fork enables selecting a facet strand and navigating", async ({ page }) => {
    await page.goto("/");
    const journeyPage = page.locator('[data-testid="journey-page"]');
    await expect(journeyPage).toBeVisible();
    await page.waitForTimeout(600);

    // Scroll to bottom and ensure fork progress is fully active
    await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
    await page.waitForTimeout(800);

    const aboutBranch = page.locator('[data-testid="fork-branch-about"]').or(
      page.locator('[data-testid="mobile-fork-branch-about"]')
    );
    await expect(aboutBranch.first()).toBeAttached();
    await aboutBranch.first().click({ force: true });

    // Verifies navigation to /about
    await expect(page).toHaveURL(/\/about$/, { timeout: 10000 });
    await expect(page.getByRole("heading", { name: "About ACM-W" })).toBeVisible();
  });
});

test.describe("Living Mosaic Homepage & Interactive Exploration", () => {
  test("renders 7 organic regions and allows navigation to facet pages", async ({ page }) => {
    await page.goto("/home");
    await expect(page.locator("h1")).toContainText("The Living World of SSN ACM-W");

    // Verify SVG Mosaic container
    const mosaicSvg = page.locator('[data-testid="mosaic-svg"]');
    await expect(mosaicSvg).toBeVisible();

    // Verify regions
    const regions = ["about", "editorial", "events", "projects", "outreach", "team", "join-us"];
    for (const r of regions) {
      await expect(page.locator(`[data-testid="mosaic-region-${r}"]`)).toBeAttached();
    }

    // Return to timeline link works
    const timelineLink = page.getByRole("button", { name: /Back to Timeline Story/i });
    await expect(timelineLink).toBeVisible();
    await timelineLink.click();
    await expect(page).toHaveURL(/\/$/, { timeout: 10000 });
  });
});

test.describe("Responsive Viewport & Reduced Motion Adaptability", () => {
  test("renders gracefully on mobile viewport (375x667)", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto("/");

    const journeyPage = page.locator('[data-testid="journey-page"]');
    await expect(journeyPage).toBeVisible();

    // Navigate to /about
    await page.goto("/about");
    await expect(page.locator("h1")).toContainText("About ACM-W");

    // Horizontal overflow check
    const hasHorizontalOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth;
    });
    expect(hasHorizontalOverflow).toBe(false);
  });

  test("respects prefers-reduced-motion media query without crashing", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");

    const journeyPage = page.locator('[data-testid="journey-page"]');
    await expect(journeyPage).toBeVisible();

    await page.goto("/home");
    await expect(page.locator("h1")).toContainText("The Living World of SSN ACM-W");
  });
});

test.describe("Governance, Safety & Quarantine Invariants", () => {
  test("strictly excludes PION-07, Anita Borg, and gated student officer names across public DOM", async ({
    page,
  }) => {
    for (const route of ["/", "/home", "/about", "/team", "/events"]) {
      await page.goto(route);
      const content = await page.content();

      // Zero Anita Borg
      expect(content).not.toContain("Anita Borg");

      // Zero PION-07 draft milestone card
      expect(content).not.toContain('data-testid="milestone-PION-07"');
      expect(content).not.toContain("The Legacy Horizon");

      // Zero gated student officer names
      expect(content).not.toContain("Ankitha Reddy");
      expect(content).not.toContain("Akshayalakshmi S");
      expect(content).not.toContain("Oviasree Sampath");
      expect(content).not.toContain("SSN ACM-W Team.pdf");
    }
  });

  test("activates exactly one timeline presentation across 1023px–1200px breakpoint boundary", async ({
    page,
  }) => {
    const widths = [1023, 1024, 1100, 1199, 1200];

    for (const width of widths) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/", { waitUntil: "networkidle" });
      await page.waitForTimeout(250);

      const state = await page.evaluate(() => {
        const fo = document.querySelector("foreignObject");
        const mobileLane = document.querySelector('[data-testid="mobile-milestone-lane"]');
        const frameTrace = document.querySelector("#frame-trace-PION-01");
        const desktopCard = document.querySelector('[data-testid="milestone-PION-01"]');
        const mobileCard = document.querySelector('[data-testid="mobile-milestone-PION-01"]');
        const foVisible = fo ? getComputedStyle(fo).display !== "none" : false;
        const mobileLaneVisible = mobileLane ? getComputedStyle(mobileLane).display !== "none" : false;
        const frameTraceVisible = frameTrace ? getComputedStyle(frameTrace).display !== "none" : false;
        return {
          foVisible,
          mobileLaneVisible,
          frameTraceVisible,
          desktopCardRectW: desktopCard ? desktopCard.getBoundingClientRect().width : 0,
          mobileCardRectW: mobileCard ? mobileCard.getBoundingClientRect().width : 0,
          overflowX: document.documentElement.scrollWidth > window.innerWidth,
        };
      });

      expect(state.overflowX, `Horizontal overflow at ${width}px`).toBe(false);

      if (width < 1024) {
        expect(state.foVisible).toBe(false);
        expect(state.frameTraceVisible).toBe(false);
        expect(state.mobileLaneVisible).toBe(true);
        expect(state.desktopCardRectW).toBe(0);
        expect(state.mobileCardRectW).toBeGreaterThan(0);
      } else {
        expect(state.foVisible).toBe(true);
        expect(state.frameTraceVisible).toBe(true);
        expect(state.mobileLaneVisible).toBe(false);
        expect(state.desktopCardRectW).toBeGreaterThan(0);
        expect(state.mobileCardRectW).toBe(0);
      }
    }
  });

  test("fits short-wide desktop exhibition without mobile fallback, clipping, or nav overlap", async ({
    page,
  }) => {
    for (const vp of [
      { width: 1024, height: 480 },
      { width: 1440, height: 600 },
    ]) {
      await page.setViewportSize(vp);
      await page.goto("/", { waitUntil: "networkidle" });
      await page.waitForTimeout(450);

      const closed = await page.evaluate(() => {
        const aw = document.querySelector('[data-exhibit-id="PION-01"] .obsidian-artifact-root > div');
        const mobileLane = document.querySelector('[data-testid="mobile-milestone-lane"]');
        return {
          exhibitCount: document.querySelectorAll('[data-layout="immersive-split-exhibition"]').length,
          mobileVisible: mobileLane ? getComputedStyle(mobileLane).display !== "none" : false,
          awHeight: aw ? aw.getBoundingClientRect().height : 999,
          overflowX: document.documentElement.scrollWidth > window.innerWidth,
        };
      });

      expect(closed.exhibitCount).toBe(6);
      expect(closed.mobileVisible).toBe(false);
      expect(closed.overflowX).toBe(false);
      expect(closed.awHeight).toBeLessThan(vp.height);

      // Scroll PION-01 to its first dwell arrival window and confirm open state fits cleanly
      const targetAnchorY = Math.round((72 + (vp.height - 16)) / 2);
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), 2200);
      await page.waitForTimeout(300);

      const maxScroll = await page.evaluate(
        () => document.documentElement.scrollHeight - window.innerHeight
      );
      let lo = 0;
      let hi = maxScroll;
      for (let i = 0; i < 12; i++) {
        const mid = Math.round((lo + hi) / 2);
        await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), mid);
        await page.waitForTimeout(250);
        const anchorY = await page.evaluate(() => {
          const circle = document.querySelector('[data-testid="station-anchor-PION-01"] circle');
          if (!circle) return null;
          const r = circle.getBoundingClientRect();
          return r.top + r.height / 2;
        });
        if (anchorY === null) break;
        if (Math.abs(anchorY - targetAnchorY) <= 12) break;
        if (anchorY > targetAnchorY) lo = mid;
        else hi = mid;
      }

      await expect
        .poll(
          () =>
            page.evaluate(() =>
              document
                .querySelector('[data-exhibit-id="PION-01"]')
                ?.getAttribute("data-exhibit-state")
            ),
          { timeout: 6000 }
        )
        .toBe("open");

      const openMetrics = await page.evaluate(() => {
        const navRects = Array.from(document.querySelectorAll("header a, header button, nav a, nav button"))
          .map((el) => el.getBoundingClientRect())
          .filter((r) => r.width > 0 && r.height > 0);
        const ex = document.querySelector('[data-exhibit-id="PION-01"]');
        const exR = ex?.getBoundingClientRect();
        const overlap = (a: DOMRect, b: DOMRect) =>
          a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
        return {
          exTop: exR ? exR.top : -1,
          exBottom: exR ? exR.bottom : 9999,
          navOverlap: exR ? navRects.some((nr) => overlap(exR, nr)) : true,
          overflowX: document.documentElement.scrollWidth > window.innerWidth,
        };
      });

      expect(openMetrics.navOverlap).toBe(false);
      expect(openMetrics.overflowX).toBe(false);
      expect(openMetrics.exTop).toBeGreaterThanOrEqual(60);
      expect(openMetrics.exBottom).toBeLessThanOrEqual(vp.height);
    }
  });

  test("supports direct Skip to Fork, Living Mosaic navigation, and interactive atmosphere without errors", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });
    await page.waitForTimeout(300);

    // Interactive pointermove + background pointerdown ripples should not error
    await page.mouse.move(720, 420);
    await page.mouse.click(240, 420);
    await page.waitForTimeout(150);

    // Direct Skip to Fork jumps straight to Terminal Fork without snapping back
    const skipForkBtn = page.getByTestId("skip-to-fork-button");
    await expect(skipForkBtn).toBeVisible();
    await skipForkBtn.click();
    await expect
      .poll(
        () => page.locator('[data-testid="journey-page"]').getAttribute("data-fork-progress"),
        { timeout: 6000 }
      )
      .not.toBe("0.0000");

    // Living Mosaic button navigates directly to /home
    const mosaicBtn = page.getByTestId("skip-to-mosaic-button");
    await expect(mosaicBtn).toBeVisible();
    await mosaicBtn.click();
    await expect(page).toHaveURL(/\/home$/, { timeout: 10000 });
    expect(errors).toEqual([]);
  });
});
