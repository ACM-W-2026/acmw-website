import fs from "node:fs";
import path from "node:path";
import { execSync, spawn } from "node:child_process";
import { createRequire } from "node:module";

const REPO_ROOT = path.resolve(import.meta.dirname, "../..");
const require = createRequire(path.join(REPO_ROOT, "package.json"));
const { chromium } = require("playwright");

const TAG = process.env.STAGE_TAG || "base";
const OUT_DIR = process.env.BENCHMARK_OUT_DIR || path.join(REPO_ROOT, "benchmark-results", "local");
const ARTIFACT_DIR = OUT_DIR;
const QUERY_PERFETTO = path.join(import.meta.dirname, "query_perfetto.py");
const PERFETTO_PYTHON = process.env.PERFETTO_PYTHON || "python3";
const URL = process.env.TEST_URL || "http://127.0.0.1:3000";
const SERIAL = process.env.ADB_SERIAL || "";

function summarizeIntervals(intervals) {
  if (!intervals.length) return { n: 0 };
  const sorted = [...intervals].sort((a, b) => a - b);
  const sum = sorted.reduce((a, b) => a + b, 0);
  const mean = sum / sorted.length;
  const pct = (p) => sorted[Math.min(sorted.length - 1, Math.floor(p * (sorted.length - 1)))];
  const over20 = intervals.filter((v) => v > 20).length;
  const over34 = intervals.filter((v) => v > 34).length;
  return {
    n: intervals.length,
    fps: Math.round((1000 / mean) * 10) / 10,
    meanMs: Math.round(mean * 100) / 100,
    p50Ms: Math.round(pct(0.5) * 100) / 100,
    p95Ms: Math.round(pct(0.95) * 100) / 100,
    maxMs: Math.round(sorted[sorted.length - 1] * 100) / 100,
    pctOver20ms: Math.round((over20 / intervals.length) * 1000) / 10,
    pctOver34ms: Math.round((over34 / intervals.length) * 1000) / 10,
  };
}

function summarizeTraceEvents(events) {
  const namesOfInterest = new Set([
    "Paint",
    "RasterTask",
    "CompositeLayers",
    "Commit",
    "Layout",
    "UpdateLayoutTree",
    "FunctionCall",
    "RunTask",
    "FireAnimationFrame",
    "BeginFrame",
    "DrawFrame",
    "FinishPaintRenderPass",
    "DirectRenderer::DrawRenderPass",
  ]);
  const stats = {};
  for (const ev of events) {
    if (ev.ph !== "X" || typeof ev.dur !== "number") continue;
    const ms = ev.dur / 1000;
    const key = ev.name;
    if (!namesOfInterest.has(key) && ms < 8) continue;
    if (!stats[key]) stats[key] = { count: 0, sumMs: 0, maxMs: 0 };
    stats[key].count++;
    stats[key].sumMs += ms;
    if (ms > stats[key].maxMs) stats[key].maxMs = ms;
  }
  return Object.entries(stats)
    .sort((a, b) => b[1].sumMs - a[1].sumMs)
    .slice(0, 15)
    .map(([name, s]) => ({
      name,
      count: s.count,
      sumMs: Math.round(s.sumMs * 10) / 10,
      maxMs: Math.round(s.maxMs * 10) / 10,
    }));
}

async function measureRafInPage(evalFn, durationMs) {
  return evalFn(
    (dur) =>
      new Promise((resolve) => {
        const stamps = [];
        const longTasks = [];
        let po = null;
        try {
          po = new PerformanceObserver((list) => {
            for (const e of list.getEntries()) longTasks.push(Math.round(e.duration * 10) / 10);
          });
          po.observe({ entryTypes: ["longtask"] });
        } catch {}
        const start = performance.now();
        function step(ts) {
          stamps.push(ts);
          if (ts - start < dur) {
            requestAnimationFrame(step);
          } else {
            try { po?.disconnect(); } catch {}
            const intervals = [];
            for (let i = 1; i < stamps.length; i++) intervals.push(stamps[i] - stamps[i - 1]);
            resolve({
              intervals,
              longTasks,
              scrollY: Math.round(window.scrollY),
            });
          }
        }
        requestAnimationFrame(step);
      }),
    durationMs
  );
}

class RawCDP {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.listeners = new Map();
  }
  async connect() {
    await new Promise((res, rej) => {
      this.ws.onopen = res;
      this.ws.onerror = rej;
    });
    this.ws.onmessage = (msg) => {
      const data = JSON.parse(msg.data);
      if (data.id && this.pending.has(data.id)) {
        const { res, rej } = this.pending.get(data.id);
        this.pending.delete(data.id);
        if (data.error) rej(new Error(data.error.message));
        else res(data.result);
      } else if (data.method && this.listeners.has(data.method)) {
        for (const fn of this.listeners.get(data.method)) fn(data.params);
      }
    };
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((res, rej) => {
      this.pending.set(id, { res, rej });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  on(method, fn) {
    if (!this.listeners.has(method)) this.listeners.set(method, []);
    this.listeners.get(method).push(fn);
  }
  async evalJson(fnOrStr, arg) {
    const expression =
      typeof fnOrStr === "function"
        ? `(${fnOrStr.toString()})(${arg === undefined ? "" : JSON.stringify(arg)})`
        : fnOrStr;
    const res = await this.send("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (res.exceptionDetails) {
      throw new Error(JSON.stringify(res.exceptionDetails));
    }
    return res.result?.value;
  }
  close() {
    this.ws.close();
  }
}

const SITE_ROUTES = ["/", "/home", "/about", "/events", "/projects", "/outreach", "/team", "/editorial"];

async function measurePointerSweepRaf(page, targetBox, durationMs = 1000, pressDown = false) {
  if (!targetBox || targetBox.width < 4 || targetBox.height < 4) return { skipped: true };
  const rafPromise = measureRafInPage((fn, dur) => page.evaluate(fn, dur), durationMs);
  const startX = targetBox.x + targetBox.width * 0.25;
  const endX = targetBox.x + targetBox.width * 0.75;
  const midY = targetBox.y + targetBox.height * 0.45;
  await page.mouse.move(startX, midY);
  if (pressDown) await page.mouse.down();
  const steps = Math.max(12, Math.floor(durationMs / 24));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = startX + (endX - startX) * (0.5 - 0.5 * Math.cos(t * Math.PI * 2));
    const y = midY + Math.sin(t * Math.PI * 3) * (targetBox.height * 0.16);
    await page.mouse.move(x, y);
    await page.waitForTimeout(16);
  }
  if (pressDown) await page.mouse.up();
  const raw = await rafPromise;
  return {
    raf: summarizeIntervals(raw.intervals),
    longTasks: raw.longTasks,
  };
}

async function benchmarkRoutesSweep(page, cdp, baseUrl, routes, isTouch = false) {
  const results = [];
  for (const route of routes) {
    const pageErrors = [];
    const onErr = (err) => pageErrors.push(err.message);
    page.on("pageerror", onErr);
    const navStart = Date.now();
    await page.goto(`${baseUrl}${route}`, { waitUntil: "domcontentloaded", timeout: 45000 });
    await page.waitForTimeout(route === "/projects" ? 1600 : 700);
    const loadMs = Date.now() - navStart;

    const layoutCheck = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      scrollHeight: document.documentElement.scrollHeight,
    }));

    const scrollPromise = measureRafInPage((fn, dur) => page.evaluate(fn, dur), 1200);
    const startT = Date.now();
    while (Date.now() - startT < 1100) {
      if (isTouch) {
        const cx = Math.round(layoutCheck.innerWidth * 0.5);
        await cdp.send("Input.dispatchTouchEvent", {
          type: "touchStart",
          touchPoints: [{ x: cx, y: 620, radiusX: 12, radiusY: 12, id: 1 }],
        });
        await cdp.send("Input.dispatchTouchEvent", {
          type: "touchMove",
          touchPoints: [{ x: cx, y: 360, radiusX: 12, radiusY: 12, id: 1 }],
        });
        await cdp.send("Input.dispatchTouchEvent", {
          type: "touchEnd",
          touchPoints: [],
        });
        await page.waitForTimeout(180);
      } else {
        await cdp.send("Input.dispatchMouseEvent", {
          type: "mouseWheel",
          x: 720,
          y: 450,
          deltaX: 0,
          deltaY: 180,
        });
        await page.waitForTimeout(24);
      }
    }
    const scrollRaw = await scrollPromise;
    const perf = await cdp.send("Performance.getMetrics");
    const heapBytes = perf.metrics.find((m) => m.name === "JSHeapUsedSize")?.value ?? 0;
    page.off("pageerror", onErr);

    results.push({
      route,
      loadMs,
      overflowX: layoutCheck.scrollWidth > layoutCheck.innerWidth,
      scrollRaf: summarizeIntervals(scrollRaw.intervals),
      longTasks: scrollRaw.longTasks,
      jsHeapMB: Math.round((heapBytes / 1048576) * 10) / 10,
      pageErrors,
    });
  }
  return results;
}

async function runDesktopBenchmark() {
  const browser = await chromium.launch({
    executablePath: "/usr/bin/google-chrome",
    headless: false,
    args: [
      "--window-size=1440,950",
      "--disable-background-timer-throttling",
      "--disable-renderer-backgrounding",
      "--enable-gpu-rasterization",
    ],
  });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send("Performance.enable");
  await page.goto(URL, { waitUntil: "networkidle" });
  await page.waitForTimeout(1500);

  const gpuInfo = await page.evaluate(() => {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl");
    const dbg = gl?.getExtension("WEBGL_debug_renderer_info");
    return {
      vendor: dbg ? gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL) : "unknown",
      renderer: dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : "unknown",
      dpr: window.devicePixelRatio,
      vw: window.innerWidth,
      vh: window.innerHeight,
    };
  });

  // 1. Visual Captures (Desktop)
  await page.screenshot({ path: `${ARTIFACT_DIR}/phase2a_${TAG}_desktop_01_emblem.png` });

  const scrollBounds = await page.evaluate(() => {
    const maxS = document.documentElement.scrollHeight - window.innerHeight;
    const hEl = document.getElementById("thread-timeline");
    const fEl = document.getElementById("terminal-fork");
    return {
      maxS,
      hHeight: hEl?.getBoundingClientRect().height || 0,
      fTop: fEl ? fEl.getBoundingClientRect().top + window.scrollY : 0,
      fHeight: fEl?.getBoundingClientRect().height || 0,
    };
  });

  const settleScroll = async (y, waitMs = 750) => {
    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
    await page.waitForTimeout(waitMs);
  };

  // Between PION-01 and PION-02 (~scroll 3400): helix + strobes + rays + fluid + grain + orbs
  await settleScroll(3400, 800);
  await page.screenshot({ path: `${ARTIFACT_DIR}/phase2a_${TAG}_desktop_02_helix_strobe_fluid.png` });

  // Find PION-01 open position cleanly
  const findAnchorYScroll = async (pid, desiredY) => {
    let lo = 0;
    let hi = scrollBounds.maxS;
    for (let i = 0; i <= 14; i++) {
      const s = Math.round((i / 14) * scrollBounds.maxS);
      await settleScroll(s, 220);
      const y = await page.evaluate((id) => {
        const c = document.querySelector(`[data-testid="station-anchor-${id}"] circle`)?.getBoundingClientRect();
        return c ? c.top + c.height / 2 : null;
      }, pid);
      if (y !== null && y <= desiredY) {
        hi = s;
        lo = Math.round(((i - 1) / 14) * scrollBounds.maxS);
        break;
      }
    }
    for (let it = 0; it < 10; it++) {
      const mid = Math.round((lo + hi) / 2);
      await settleScroll(mid, 220);
      const y = await page.evaluate((id) => {
        const c = document.querySelector(`[data-testid="station-anchor-${id}"] circle`)?.getBoundingClientRect();
        return c ? c.top + c.height / 2 : null;
      }, pid);
      if (y === null || Math.abs(y - desiredY) <= 5) break;
      if (y > desiredY) lo = mid;
      else hi = mid;
    }
    return page.evaluate(() => Math.round(window.scrollY));
  };

  // Reveal & open PION-01
  const pion1Y = await findAnchorYScroll("PION-01", 396);
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${ARTIFACT_DIR}/phase2a_${TAG}_desktop_03_pion01_reveal.png` });
  await page.waitForTimeout(3000);
  await page.screenshot({ path: `${ARTIFACT_DIR}/phase2a_${TAG}_desktop_04_pion01_open.png` });

  // PION-04 open
  await findAnchorYScroll("PION-04", 396);
  await page.waitForTimeout(3600);
  await page.screenshot({ path: `${ARTIFACT_DIR}/phase2a_${TAG}_desktop_05_pion04_open.png` });

  // Terminal fork
  await settleScroll(Math.max(0, scrollBounds.maxS - 950), 1400);
  await page.screenshot({ path: `${ARTIFACT_DIR}/phase2a_${TAG}_desktop_06_fork.png` });

  // 2. Idle & Active Scroll Telemetry (start back at y=0, settled)
  await settleScroll(0, 1200);
  const idleRaw = await measureRafInPage((fn, dur) => page.evaluate(fn, dur), 2000);

  const traceEvents = [];
  cdp.on("Tracing.dataCollected", (p) => traceEvents.push(...p.value));
  const traceDone = new Promise((res) => cdp.on("Tracing.tracingComplete", res));
  await cdp.send("Tracing.start", {
    categories: "viz,cc,gpu,benchmark,devtools.timeline",
    transferMode: "ReportEvents",
  });

  const scrollPromise = measureRafInPage((fn, dur) => page.evaluate(fn, dur), 3500);
  const scrollStart = Date.now();
  while (Date.now() - scrollStart < 3400) {
    await cdp.send("Input.dispatchMouseEvent", {
      type: "mouseWheel",
      x: 720,
      y: 450,
      deltaX: 0,
      deltaY: 160,
    });
    await page.waitForTimeout(16);
  }
  const scrollRaw = await scrollPromise;
  await cdp.send("Tracing.end");
  await traceDone;
  const metricsAfter = await cdp.send("Performance.getMetrics");

  const getMetric = (m, name) => m.metrics.find((x) => x.name === name)?.value ?? 0;

  // 3. Interactive HD Emblem, Silk Cloth & Dot-Matrix Portrait FPS (Desktop)
  await settleScroll(0, 800);
  const emblemHoverStats = await measurePointerSweepRaf(
    page,
    { x: 560, y: 120, width: 320, height: 260 },
    1000,
    false
  );
  await settleScroll(700, 350);
  await settleScroll(1360, 1200);
  await page.locator('[data-exhibit-id="PION-01"][data-exhibit-state="open"]').waitFor({ timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(300);
  const sheetBox = await page.locator('[data-exhibit-id="PION-01"] .obsidian-sheet').boundingBox();
  const clothDragStats = await measurePointerSweepRaf(page, sheetBox, 1100, true);
  const portraitBox = await page.locator('[data-testid="milestone-PION-01"] [data-testid="dot-matrix-portrait"]').boundingBox();
  const portraitHoverStats = await measurePointerSweepRaf(page, portraitBox, 1000, false);

  // 4. Full-Site Multi-Route Scroll Benchmark
  const routeBenchmarks = await benchmarkRoutesSweep(
    page,
    cdp,
    URL,
    SITE_ROUTES.filter((r) => r !== "/"),
    false
  );

  await browser.close();
  return {
    gpuInfo,
    pion1Y,
    idleRaf: summarizeIntervals(idleRaw.intervals),
    idleLongTasks: idleRaw.longTasks,
    scrollRaf: summarizeIntervals(scrollRaw.intervals),
    scrollEndY: scrollRaw.scrollY,
    scrollLongTasks: scrollRaw.longTasks,
    emblemHoverStats,
    clothDragStats,
    portraitHoverStats,
    routeBenchmarks,
    jsHeapUsedMB: Math.round((getMetric(metricsAfter, "JSHeapUsedSize") / 1048576) * 10) / 10,
    tracingTop: summarizeTraceEvents(traceEvents),
  };
}

async function runEmulatedMobileBenchmark() {
  const cpuRate = Number(process.env.MOBILE_CPU_THROTTLE || 2);
  const browser = await chromium.launch({
    executablePath: "/usr/bin/google-chrome",
    headless: false,
    args: [
      "--window-size=430,900",
      "--disable-background-timer-throttling",
      "--disable-renderer-backgrounding",
      "--enable-gpu-rasterization",
    ],
  });
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    hasTouch: true,
    isMobile: true,
  });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send("Performance.enable");
  if (cpuRate > 1) {
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpuRate });
  }
  await page.goto(URL, { waitUntil: "networkidle" });
  await page.waitForTimeout(1200);

  const idleRaw = await measureRafInPage((fn, dur) => page.evaluate(fn, dur), 1800);
  const scrollPromise = measureRafInPage((fn, dur) => page.evaluate(fn, dur), 3200);
  const start = Date.now();
  while (Date.now() - start < 3000) {
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x: 195, y: 660, radiusX: 12, radiusY: 12, id: 1 }],
    });
    for (let k = 1; k <= 12; k++) {
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ x: 195, y: Math.round(660 - k * 34), radiusX: 12, radiusY: 12, id: 1 }],
      });
      await new Promise((r) => setTimeout(r, 16));
    }
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await new Promise((r) => setTimeout(r, 220));
  }
  const touchRaw = await scrollPromise;
  const routeBenchmarks = await benchmarkRoutesSweep(
    page,
    cdp,
    URL,
    SITE_ROUTES.filter((r) => r !== "/"),
    true
  );
  const perf = await cdp.send("Performance.getMetrics");
  const heapBytes = perf.metrics.find((m) => m.name === "JSHeapUsedSize")?.value ?? 0;
  await browser.close();

  return {
    cpuThrottleRate: cpuRate,
    viewport: { width: 390, height: 844 },
    idleRaf: summarizeIntervals(idleRaw.intervals),
    idleLongTasks: idleRaw.longTasks,
    touchScrollRaf: summarizeIntervals(touchRaw.intervals),
    touchScrollEndY: touchRaw.scrollY,
    touchLongTasks: touchRaw.longTasks,
    routeBenchmarks,
    jsHeapUsedMB: Math.round((heapBytes / 1048576) * 10) / 10,
  };
}

function getRedmiThermalAndMem() {
  const out = execSync(
    `adb -s ${SERIAL} shell "cat /proc/meminfo | grep -E 'MemTotal|MemAvailable'; for z in /sys/class/thermal/thermal_zone*; do t=\\$(cat \\$z/type 2>/dev/null); v=\\$(cat \\$z/temp 2>/dev/null); echo \\$t:\\$v; done | grep -iE 'soc|cpu|gpu|skin|battery' | head -n 10"`,
    { encoding: "utf8" }
  );
  return out.trim().split("\n");
}

async function runRedmiBenchmark() {
  const targets = await fetch("http://127.0.0.1:9222/json/list").then((r) => r.json());
  let pageTarget = targets.find((t) => t.type === "page" && t.url.startsWith(URL));
  if (!pageTarget) {
    pageTarget = targets.find((t) => t.type === "page");
  }
  if (!pageTarget) throw new Error("No Redmi Chrome page target found on port 9222");

  const cdp = new RawCDP(pageTarget.webSocketDebuggerUrl);
  await cdp.connect();
  console.error("  [redmi] connected WS:", pageTarget.id);
  await cdp.send("Page.enable");
  await cdp.send("Page.bringToFront");
  await cdp.send("Performance.enable");

  console.error("  [redmi] navigating...");
  const loadDone = new Promise((res) => {
    let settled = false;
    cdp.on("Page.loadEventFired", () => {
      if (!settled) { settled = true; res(); }
    });
    setTimeout(() => { if (!settled) { settled = true; res(); } }, 6000);
  });
  await cdp.send("Page.navigate", { url: URL });
  await loadDone;
  await new Promise((r) => setTimeout(r, 1500));

  console.error("  [redmi] evaluating envInfo...");
  const envInfo = await cdp.evalJson(() => ({
    vw: window.innerWidth,
    vh: window.innerHeight,
    dpr: window.devicePixelRatio,
    maxScroll: document.documentElement.scrollHeight - window.innerHeight,
    ua: navigator.userAgent,
  }));
  console.error("  [redmi] envInfo:", envInfo.vw + "x" + envInfo.vh, "maxScroll:", envInfo.maxScroll);

  const saveCdpShot = async (filename) => {
    const { data } = await cdp.send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(`${ARTIFACT_DIR}/${filename}`, Buffer.from(data, "base64"));
  };

  // 1. Visual Captures (Redmi 13 5G)
  console.error("  [redmi] capturing shots 01..04...");
  await cdp.evalJson(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await new Promise((r) => setTimeout(r, 1200));
  await saveCdpShot(`phase2a_${TAG}_redmi_01_emblem.png`);

  // Find PION-01 mobile card position & intermediate helix position
  await cdp.evalJson(() => window.scrollTo({ top: 2400, behavior: "instant" }));
  await new Promise((r) => setTimeout(r, 900));
  await saveCdpShot(`phase2a_${TAG}_redmi_02_helix_fluid_orbs.png`);

  // Scroll to PION-01 mobile milestone centered
  for (let s = 1000; s < envInfo.maxScroll; s += 300) {
    await cdp.evalJson((y) => window.scrollTo({ top: y, behavior: "instant" }), s);
    await new Promise((r) => setTimeout(r, 220));
    const vis = await cdp.evalJson(() => {
      const el = document.querySelector('[data-testid="mobile-milestone-PION-01"]');
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const op = parseFloat(getComputedStyle(el).opacity || "0");
      return { top: r.top, height: r.height, op };
    });
    if (vis && vis.op > 0.8 && vis.top < envInfo.vh * 0.45) break;
  }
  await new Promise((r) => setTimeout(r, 400));
  await saveCdpShot(`phase2a_${TAG}_redmi_03_milestone_mobile.png`);

  // Terminal Fork on mobile
  await cdp.evalJson((top) => window.scrollTo({ top, behavior: "instant" }), Math.max(0, envInfo.maxScroll - 900));
  await new Promise((r) => setTimeout(r, 1200));
  await saveCdpShot(`phase2a_${TAG}_redmi_04_fork.png`);

  // 2. Idle Telemetry (y=0, settled)
  await cdp.evalJson(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await new Promise((r) => setTimeout(r, 1200));

  console.error("  [redmi] running idleRaf 3s...");
  const thermalBefore = getRedmiThermalAndMem();
  const idleRaw = await measureRafInPage((fn, dur) => cdp.evalJson(fn, dur), 3000);

  // 3. Touch Scroll + Perfetto FrameTimeline + Chrome Tracing + gfxinfo
  console.error("  [redmi] running touch scroll + Perfetto FrameTimeline...");
  execSync(`adb -s ${SERIAL} shell dumpsys gfxinfo com.android.chrome reset`, { stdio: "ignore" });

  const traceEvents = [];
  cdp.on("Tracing.dataCollected", (p) => traceEvents.push(...p.value));
  const traceDone = new Promise((res) => {
    let done = false;
    cdp.on("Tracing.tracingComplete", () => { if (!done) { done = true; res(); } });
    setTimeout(() => { if (!done) { done = true; res(); } }, 6000);
  });
  await cdp.send("Tracing.start", {
    categories: "cc,gpu,input,viz",
    transferMode: "ReportEvents",
  });

  // Start Perfetto on phone for 5.8s
  const perfettoProc = spawn("adb", [
    "-s", SERIAL, "shell",
    `cat << 'EOF' | perfetto --txt -c - -o /data/misc/perfetto-traces/acmw_${TAG}.pftrace
buffers: { size_kb: 16384 fill_policy: DISCARD }
duration_ms: 5800
data_sources: {
  config { name: "android.surfaceflinger.frametimeline" }
}
EOF`
  ], { stdio: ["ignore", "pipe", "pipe"] });
  const perfettoDone = new Promise((res) => {
    perfettoProc.on("close", res);
    perfettoProc.on("error", res);
  });
  await new Promise((r) => setTimeout(r, 350));

  const touchPromise = measureRafInPage((fn, dur) => cdp.evalJson(fn, dur), 5200);
  const cx = Math.round(envInfo.vw / 2);
  const startY = Math.round(envInfo.vh * 0.78);
  const endY = Math.round(envInfo.vh * 0.25);

  for (let swipe = 0; swipe < 8; swipe++) {
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x: cx, y: startY, radiusX: 12, radiusY: 12, id: 1 }],
    });
    const steps = 14;
    for (let k = 1; k <= steps; k++) {
      const y = Math.round(startY + ((endY - startY) * k) / steps);
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ x: cx, y, radiusX: 12, radiusY: 12, id: 1 }],
      });
      await new Promise((r) => setTimeout(r, 16));
    }
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await new Promise((r) => setTimeout(r, 380));
  }

  console.error("  [redmi] waiting touchRaf & Tracing.end...");
  const touchRaw = await touchPromise;
  await Promise.race([cdp.send("Tracing.end"), new Promise((r) => setTimeout(r, 4000))]);
  await traceDone;
  await Promise.race([perfettoDone, new Promise((r) => setTimeout(r, 4000))]);
  console.error("  [redmi] pulling FrameTimeline & gfxinfo...");

  const gfxOut = execSync(
    `adb -s ${SERIAL} shell dumpsys gfxinfo com.android.chrome | grep -E "Total frames|Janky frames|percentile" | head -n 10`,
    { encoding: "utf8" }
  ).trim().split("\n");
  const thermalAfter = getRedmiThermalAndMem();

  execSync(`adb -s ${SERIAL} pull /data/misc/perfetto-traces/acmw_${TAG}.pftrace /tmp/acmw_${TAG}.pftrace`, { stdio: "ignore" });
  const ftJson = execSync(`${PERFETTO_PYTHON} ${QUERY_PERFETTO} /tmp/acmw_${TAG}.pftrace`, {
    encoding: "utf8",
  });

  const cdpMetrics = await cdp.send("Performance.getMetrics");
  const getMetric = (m, name) => m.metrics.find((x) => x.name === name)?.value ?? 0;

  cdp.close();
  return {
    envInfo,
    thermalBefore,
    thermalAfter,
    idleRaf: summarizeIntervals(idleRaw.intervals),
    idleLongTasks: idleRaw.longTasks,
    touchScrollRaf: summarizeIntervals(touchRaw.intervals),
    touchScrollEndY: touchRaw.scrollY,
    touchLongTasks: touchRaw.longTasks,
    jsHeapUsedMB: Math.round((getMetric(cdpMetrics, "JSHeapUsedSize") / 1048576) * 10) / 10,
    gfxinfo: gfxOut,
    perfettoFrameTimeline: JSON.parse(ftJson),
    tracingTop: summarizeTraceEvents(traceEvents),
  };
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  console.error(`[${TAG}] Running Desktop GPU benchmark...`);
  const desktop = await runDesktopBenchmark();
  console.error(`[${TAG}] Running Emulated Mobile (390x844) benchmark...`);
  const mobileEmulated = await runEmulatedMobileBenchmark();
  let redmi = null;
  const skipRedmi = process.env.SKIP_REDMI === "1" || !SERIAL;
  let adbConnected = false;
  if (!skipRedmi) {
    try {
      execSync(`adb -s ${SERIAL} get-state`, { stdio: "ignore" });
      adbConnected = true;
    } catch {
      adbConnected = false;
    }
  }
  if (adbConnected) {
    console.error(`[${TAG}] Running Redmi benchmark (${SERIAL})...`);
    redmi = await runRedmiBenchmark();
  } else {
    const reason = process.env.SKIP_REDMI === "1"
      ? "SKIP_REDMI=1"
      : !SERIAL
        ? "ADB_SERIAL not set"
        : `adb device ${SERIAL} not connected`;
    console.error(`[${TAG}] Skipping Android benchmark (${reason}).`);
    redmi = { skipped: true, reason };
  }
  const report = { tag: TAG, capturedAt: new Date().toISOString(), desktop, mobileEmulated, redmi };
  fs.writeFileSync(path.join(OUT_DIR, `perf_${TAG}.json`), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
