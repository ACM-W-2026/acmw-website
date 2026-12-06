"use client";
import React, { useEffect, useRef } from "react";

interface PaletteColor {
  r: number;
  g: number;
  b: number;
  alpha: number;
  name: string;
}

const APPROVED_PALETTES: PaletteColor[] = [
  { r: 212, g: 163, b: 90, alpha: 0.22, name: "Champagne Gold" },
  { r: 244, g: 199, b: 121, alpha: 0.20, name: "Obsidian Amber" },
  { r: 39, g: 143, b: 155, alpha: 0.20, name: "Ocean Teal" },
  { r: 21, g: 149, b: 208, alpha: 0.20, name: "ACM-W Blue" },
  { r: 245, g: 248, b: 250, alpha: 0.15, name: "Soft Pearl" },
];

interface AirPocket {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  targetRadius: number;
  r: number;
  g: number;
  b: number;
  alpha: number;
  baseAlpha: number;
  mass: number;
  pulsePhase: number;
  pulseSpeed: number;
  mergeCooldown: number;
  coalescenceTimer: number;
  partnerId: number | null;
  scaleX: number;
  scaleY: number;
  rotation: number;
  burstFlash: number;
  opacityFactor: number;
  age: number;
  state: "emerging" | "floating" | "dissolving";
}

interface FluidFleck {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  maxAlpha: number;
  life: number;
  maxLife: number;
  r: number;
  g: number;
  b: number;
}

interface CelestialMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  baseAlpha: number;
  phase: number;
  speed: number;
  driftRange: number;
  r: number;
  g: number;
  b: number;
}

interface ClickRipple {
  active: boolean;
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  age: number;
  maxAge: number;
  r: number;
  g: number;
  b: number;
}

interface LivingFluidAtmosphereProps {
  prefersReducedMotion?: boolean;
  historyProgressRef?: React.MutableRefObject<number>;
}

/**
 * LivingFluidAtmosphere
 *
 * Implements organic fluid physics of buoyant air pockets suspended in deep water.
 * Features:
 * - Soft volumetric bioluminescent air pockets & ethereal Gaussian light auras
 * - Smooth radial luminous confluence blooms upon contact (zero polygon cuts or fan blades)
 * - Fluid drift, buoyancy, and laminar harmonic water currents
 * - Soft elastic collision deformation & surface tension coalescence (merging)
 * - Archival luminous fusion flash & radial wake bursts
 * - Continuous deep-water genesis (upwelling cycle) & gentle boundary dissolution
 * - Viscous wake flecks shedding into slipstreams
 * - Floating celestial micro-dust motes with Brownian drift and pointer repulsion
 * - Zero-allocation 60fps Canvas 2D composite with offscreen tab suspension
 */
export const LivingFluidAtmosphere: React.FC<LivingFluidAtmosphereProps> = ({
  prefersReducedMotion = false,
  historyProgressRef,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerPosRef = useRef<{ x: number; y: number; vx: number; vy: number; active: boolean }>({
    x: -1000,
    y: -1000,
    vx: 0,
    vy: 0,
    active: false,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const isMobile = window.innerWidth < 640;
    const SCALE = isMobile ? 0.5 : 0.6;
    const visualScale = SCALE / 0.8;
    let width = (canvas.width = Math.round(window.innerWidth * SCALE));
    let height = (canvas.height = Math.round(window.innerHeight * SCALE));
    let animFrame = 0;
    let nextId = 1;
    let isTabVisible = !document.hidden;

    // Cache radial-gradient offscreen sprites so runtime frames do zero createRadialGradient allocations
    const glowSpriteCache = new Map<string, HTMLCanvasElement>();
    const getGlowSprite = (
      r: number,
      g: number,
      b: number,
      variant: "pocket" | "confluence" | "core" | "pointer"
    ): HTMLCanvasElement => {
      const key = `${r},${g},${b},${variant}`;
      const existing = glowSpriteCache.get(key);
      if (existing) return existing;
      if (glowSpriteCache.size >= 64) {
        const firstKey = glowSpriteCache.keys().next().value;
        if (firstKey !== undefined) glowSpriteCache.delete(firstKey);
      }
      const size = 128;
      const half = size / 2;
      const off = document.createElement("canvas");
      off.width = size;
      off.height = size;
      const octx = off.getContext("2d");
      if (octx) {
        const grad = octx.createRadialGradient(half, half, 0, half, half, half);
        if (variant === "core") {
          grad.addColorStop(0, "rgba(255, 248, 235, 1)");
          grad.addColorStop(1, "rgba(255, 248, 235, 0)");
        } else if (variant === "pointer") {
          grad.addColorStop(0, "rgba(245, 248, 250, 0.95)");
          grad.addColorStop(0.28, "rgba(21, 149, 208, 0.72)");
          grad.addColorStop(0.62, "rgba(237, 36, 122, 0.28)");
          grad.addColorStop(1, "rgba(4, 7, 12, 0)");
        } else if (variant === "confluence") {
          grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 1)`);
          grad.addColorStop(0.35, `rgba(${r}, ${g}, ${b}, 0.55)`);
          grad.addColorStop(0.7, `rgba(${r}, ${g}, ${b}, 0.15)`);
          grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
        } else {
          grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 1)`);
          grad.addColorStop(0.26, `rgba(${r}, ${g}, ${b}, 0.68)`);
          grad.addColorStop(0.56, `rgba(${r}, ${g}, ${b}, 0.26)`);
          grad.addColorStop(0.82, `rgba(${r}, ${g}, ${b}, 0.06)`);
          grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
        }
        octx.fillStyle = grad;
        octx.fillRect(0, 0, size, size);
      }
      glowSpriteCache.set(key, off);
      return off;
    };

    const baseRadiusRange = isMobile
      ? { min: 70 * visualScale, max: 140 * visualScale }
      : { min: 140 * visualScale, max: 250 * visualScale };
    const maxPockets = isMobile ? 4 : 8;
    const minPockets = isMobile ? 3 : 5;
    const maxFlecks = isMobile ? 20 : 44;

    // Wake fleck pool
    const flecks: FluidFleck[] = [];

    // Pre-allocated click/tap ripple ring buffer (zero GC)
    const MAX_RIPPLES = 5;
    const ripples: ClickRipple[] = Array.from({ length: MAX_RIPPLES }, () => ({
      active: false,
      x: 0,
      y: 0,
      radius: 0,
      maxRadius: 160 * SCALE,
      age: 0,
      maxAge: 0.75,
      r: 21,
      g: 149,
      b: 208,
    }));
    let rippleCursor = 0;

    // Celestial starfield specks for deep-space opening clarity
    const celestialMotes: CelestialMote[] = [];
    const moteCount = isMobile ? 28 : 88;
    for (let i = 0; i < moteCount; i++) {
      const pal = APPROVED_PALETTES[i % APPROVED_PALETTES.length];
      celestialMotes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: 0,
        vy: 0,
        radius: (0.7 + Math.random() * 1.4) * visualScale,
        baseAlpha: 0.22 + Math.random() * 0.42,
        phase: Math.random() * Math.PI * 2,
        speed: 0.28 + Math.random() * 0.55,
        driftRange: 15 + Math.random() * 25,
        r: i % 3 === 0 ? 245 : pal.r,
        g: i % 3 === 0 ? 248 : pal.g,
        b: i % 3 === 0 ? 252 : pal.b,
      });
    }

    const spawnFleck = (
      x: number,
      y: number,
      vx: number,
      vy: number,
      r: number,
      g: number,
      b: number,
      radius: number,
      maxLife: number,
      maxAlpha: number
    ) => {
      if (flecks.length >= maxFlecks) {
        flecks.shift(); // Recycle oldest fleck
      }
      flecks.push({
        x,
        y,
        vx,
        vy,
        radius,
        maxAlpha,
        life: 0,
        maxLife,
        r,
        g,
        b,
      });
    };

    // Initialize canonical balanced air pockets
    const initialConfigs = [
      { x: width * 0.82, y: height * 0.15, palette: APPROVED_PALETTES[0], radius: baseRadiusRange.max * 0.95 },
      { x: width * 0.14, y: height * 0.35, palette: APPROVED_PALETTES[1], radius: baseRadiusRange.max * 1.05 },
      { x: width * 0.88, y: height * 0.65, palette: APPROVED_PALETTES[2], radius: baseRadiusRange.max * 0.98 },
      { x: width * 0.28, y: height * 0.85, palette: APPROVED_PALETTES[4], radius: baseRadiusRange.max * 1.10 },
      { x: width * 0.55, y: height * 0.45, palette: APPROVED_PALETTES[3], radius: baseRadiusRange.min * 1.25 },
    ];

    const pockets: AirPocket[] = initialConfigs.map((cfg) => {
      const radius = Math.min(cfg.radius, width * 0.45);
      return {
        id: nextId++,
        x: cfg.x,
        y: cfg.y,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        radius,
        targetRadius: radius,
        r: cfg.palette.r,
        g: cfg.palette.g,
        b: cfg.palette.b,
        alpha: cfg.palette.alpha,
        baseAlpha: cfg.palette.alpha,
        mass: (radius * radius) / 1000,
        pulsePhase: Math.random() * Math.PI * 2,
        pulseSpeed: 0.0012 + Math.random() * 0.0008,
        mergeCooldown: 2.5,
        coalescenceTimer: 0,
        partnerId: null,
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        burstFlash: 0,
        opacityFactor: 1,
        age: 0,
        state: "floating",
      };
    });

    // Resize handler
    const handleResize = () => {
      width = canvas.width = Math.round(window.innerWidth * SCALE);
      height = canvas.height = Math.round(window.innerHeight * SCALE);
    };
    window.addEventListener("resize", handleResize);

    // Pointer tracking for fluid wake disturbance
    let lastPointerX = -1000;
    let lastPointerY = -1000;
    let lastPointerTime = performance.now();

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return; // Touch relies on smooth native scroll
      const now = performance.now();
      const dt = Math.max(0.001, (now - lastPointerTime) / 1000);
      const vx = (e.clientX - lastPointerX) / dt;
      const vy = (e.clientY - lastPointerY) / dt;

      pointerPosRef.current = {
        x: e.clientX * SCALE,
        y: e.clientY * SCALE,
        vx: Math.max(-200, Math.min(200, (vx * SCALE) * 0.04)),
        vy: Math.max(-200, Math.min(200, (vy * SCALE) * 0.04)),
        active: true,
      };
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      lastPointerTime = now;
    };

    const handlePointerLeave = () => {
      pointerPosRef.current.active = false;
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (prefersReducedMotion || e.button > 0) return;
      const targetEl = e.target as Element | null;
      if (targetEl?.closest("button, a, [role='button'], input, [data-testid^='fork-branch-']")) {
        return;
      }
      const rx = e.clientX * SCALE;
      const ry = e.clientY * SCALE;

      // Activate pooled ripple ring
      const slot = ripples[rippleCursor];
      rippleCursor = (rippleCursor + 1) % MAX_RIPPLES;
      const isPinkAccent = rippleCursor % 2 === 0;
      slot.active = true;
      slot.x = rx;
      slot.y = ry;
      slot.radius = 6 * SCALE;
      slot.maxRadius = (isMobile ? 130 : 170) * SCALE;
      slot.age = 0;
      slot.maxAge = 0.72;
      slot.r = isPinkAccent ? 237 : 21;
      slot.g = isPinkAccent ? 36 : 149;
      slot.b = isPinkAccent ? 122 : 208;

      // Impart subtle outward fluid impulse & flash on intersecting pockets
      const pocketPushRadius = 150 * SCALE;
      for (let i = 0; i < pockets.length; i++) {
        const p = pockets[i];
        const dx = p.x - rx;
        const dy = p.y - ry;
        const dist = Math.hypot(dx, dy);
        if (dist < p.radius + pocketPushRadius && dist > 1) {
          const factor = 1 - dist / (p.radius + pocketPushRadius);
          p.vx += (dx / dist) * factor * 0.45;
          p.vy += (dy / dist) * factor * 0.45;
          p.burstFlash = Math.max(p.burstFlash, factor * 0.55);
        }
      }

      // Displace nearby micro-dust motes
      const motePushRadius = 140 * SCALE;
      const motePushSq = motePushRadius * motePushRadius;
      for (let i = 0; i < celestialMotes.length; i++) {
        const m = celestialMotes[i];
        const dx = m.x - rx;
        const dy = m.y - ry;
        const dSq = dx * dx + dy * dy;
        if (dSq < motePushSq && dSq > 1) {
          const d = Math.sqrt(dSq);
          const f = (1 - d / motePushRadius) * 2.2;
          m.vx += (dx / d) * f;
          m.vy += (dy / d) * f;
        }
      }

      // Emit bounded radial wake flecks
      for (let k = 0; k < 8; k++) {
        const ang = (Math.PI * 2 * k) / 8 + (Math.random() - 0.5) * 0.25;
        const spd = 0.55 + Math.random() * 0.65;
        spawnFleck(
          rx,
          ry,
          Math.cos(ang) * spd,
          Math.sin(ang) * spd,
          slot.r,
          slot.g,
          slot.b,
          (1.2 + Math.random() * 1.4) * visualScale,
          0.95,
          0.42
        );
      }
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    document.addEventListener("mouseleave", handlePointerLeave);

    // Scroll burst tracker: dampens heavy O(N^2) pairwise collisions during active scroll bursts
    let lastScrollTime = 0;
    const handleScroll = () => {
      lastScrollTime = performance.now();
    };
    window.addEventListener("scroll", handleScroll, { passive: true });

    // Visibility change handler (pauses RAF loop when tab is hidden)
    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible && !prefersReducedMotion) {
        lastTime = performance.now();
        animFrame = requestAnimationFrame(loop);
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    // Reduced motion static render
    if (prefersReducedMotion) {
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = "screen";
      celestialMotes.forEach((m) => {
        ctx.fillStyle = `rgba(${m.r}, ${m.g}, ${m.b}, ${m.baseAlpha * 0.7})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.radius, 0, Math.PI * 2);
        ctx.fill();
      });
      pockets.forEach((p) => {
        const sprite = getGlowSprite(p.r, p.g, p.b, "pocket");
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.drawImage(sprite, p.x - p.radius, p.y - p.radius, p.radius * 2, p.radius * 2);
        ctx.restore();
      });
      return () => {
        window.removeEventListener("resize", handleResize);
        window.removeEventListener("pointermove", handlePointerMove);
        document.removeEventListener("mouseleave", handlePointerLeave);
        document.removeEventListener("visibilitychange", handleVisibilityChange);
      };
    }

    let lastTime = performance.now();
    let genesisTimer = 0;
    const smoothPtr = { x: -1000, y: -1000, vx: 0, vy: 0, glowAlpha: 0, active: false };

    /**
     * Soft Ethereal Luminous Confluence Bloom
     * Renders a soft radial glowing light bridge when two buoyant fluid pockets touch or overlap.
     * Completely eliminates hard vector polygon edges, straight line cuts, and fan blades.
     */
    const renderLuminousConfluence = (
      pA: AirPocket,
      pB: AirPocket,
      currentRA: number,
      currentRB: number
    ) => {
      const dx = pB.x - pA.x;
      const dy = pB.y - pA.y;
      const d = Math.hypot(dx, dy);
      const contactDist = currentRA + currentRB;
      if (d > contactDist || d < 2) return;

      const overlap = Math.max(0, Math.min(1, 1 - d / contactDist));
      const midX = (pA.x + pB.x) * 0.5;
      const midY = (pA.y + pB.y) * 0.5;
      const bridgeRadius = Math.max(12, Math.min(currentRA, currentRB) * (0.65 + overlap * 0.45));

      const blendR = Math.round((pA.r + pB.r) * 0.5);
      const blendG = Math.round((pA.g + pB.g) * 0.5);
      const blendB = Math.round((pA.b + pB.b) * 0.5);
      const peakAlpha = Math.min(
        0.26,
        ((pA.alpha * pA.opacityFactor + pB.alpha * pB.opacityFactor) * 0.5) * (overlap * 0.85)
      );

      const gradSprite = getGlowSprite(blendR, blendG, blendB, "confluence");
      const prevAlpha = ctx.globalAlpha;
      ctx.globalAlpha = prevAlpha * peakAlpha;
      ctx.drawImage(
        gradSprite,
        midX - bridgeRadius,
        midY - bridgeRadius,
        bridgeRadius * 2,
        bridgeRadius * 2
      );
      ctx.globalAlpha = prevAlpha;
    };

    // Main 60fps Organic Physics Simulation Loop
    const loop = (currentTime: number) => {
      if (!isTabVisible) return;

      const rawDt = (currentTime - lastTime) / 1000;
      const dt = Math.min(0.04, Math.max(0.001, rawDt)); // Clamp dt to prevent teleportation on hitch
      lastTime = currentTime;

      const ptr = pointerPosRef.current;
      const ptrFollow = Math.min(1, dt * 12);
      if (ptr.active) {
        if (!smoothPtr.active) {
          smoothPtr.x = ptr.x;
          smoothPtr.y = ptr.y;
          smoothPtr.active = true;
        } else {
          smoothPtr.x += (ptr.x - smoothPtr.x) * ptrFollow;
          smoothPtr.y += (ptr.y - smoothPtr.y) * ptrFollow;
        }
        smoothPtr.vx += (ptr.vx - smoothPtr.vx) * ptrFollow;
        smoothPtr.vy += (ptr.vy - smoothPtr.vy) * ptrFollow;
        const sinceMoveSec = (currentTime - lastPointerTime) / 1000;
        const targetGlow = sinceMoveSec > 1.8 ? Math.max(0.25, 1 - (sinceMoveSec - 1.8) * 0.6) : 1;
        smoothPtr.glowAlpha += (targetGlow - smoothPtr.glowAlpha) * Math.min(1, dt * 5);
      } else {
        smoothPtr.glowAlpha = Math.max(0, smoothPtr.glowAlpha - dt * 2.5);
        if (smoothPtr.glowAlpha <= 0.01) smoothPtr.active = false;
      }
      genesisTimer += dt;

      // 1. Continuous Deep-Water Genesis (Upwelling Cycle)
      // Every 8s, if population allows, gently spawn a nascent micropocket from the bottom abyss
      if (genesisTimer > 8.0 && pockets.length < maxPockets) {
        genesisTimer = 0;
        const targetRadius = baseRadiusRange.min * (0.85 + Math.random() * 0.4);
        const palette = APPROVED_PALETTES[nextId % APPROVED_PALETTES.length];

        pockets.push({
          id: nextId++,
          x: width * (0.15 + Math.random() * 0.7),
          y: height + targetRadius * 0.6,
          vx: (Math.random() - 0.5) * 0.28,
          vy: -0.32 - Math.random() * 0.22,
          radius: targetRadius * 0.25,
          targetRadius,
          r: palette.r,
          g: palette.g,
          b: palette.b,
          alpha: palette.alpha,
          baseAlpha: palette.alpha,
          mass: (targetRadius * targetRadius) / 1000,
          pulsePhase: Math.random() * Math.PI * 2,
          pulseSpeed: 0.0012 + Math.random() * 0.0008,
          mergeCooldown: 3.5,
          coalescenceTimer: 0,
          partnerId: null,
          scaleX: 0.85,
          scaleY: 1.15,
          rotation: 0,
          burstFlash: 0.35,
          opacityFactor: 0.08,
          age: 0,
          state: "emerging",
        });
      }

      // Mitosis Fallback: If population drops below minPockets, split largest pocket
      if (pockets.length < minPockets) {
        let largest = pockets[0];
        pockets.forEach((p) => {
          if (p.radius > largest.radius) largest = p;
        });

        if (largest && largest.radius > baseRadiusRange.min * 1.1) {
          const daughterRadius = Math.max(baseRadiusRange.min * 0.75, largest.radius * 0.48);
          largest.targetRadius = Math.sqrt(Math.max(100, largest.radius * largest.radius - daughterRadius * daughterRadius));
          largest.mass = (largest.targetRadius * largest.targetRadius) / 1000;
          largest.mergeCooldown = 5.0;
          largest.burstFlash = 0.7;

          const angle = Math.random() * Math.PI * 2;
          const palette = APPROVED_PALETTES[nextId % APPROVED_PALETTES.length];

          pockets.push({
            id: nextId++,
            x: largest.x + Math.cos(angle) * (largest.radius * 0.5),
            y: largest.y + Math.sin(angle) * (largest.radius * 0.5),
            vx: largest.vx + Math.cos(angle) * 0.6,
            vy: largest.vy + Math.sin(angle) * 0.6,
            radius: daughterRadius * 0.7,
            targetRadius: daughterRadius,
            r: palette.r,
            g: palette.g,
            b: palette.b,
            alpha: palette.alpha,
            baseAlpha: palette.alpha,
            mass: (daughterRadius * daughterRadius) / 1000,
            pulsePhase: Math.random() * Math.PI * 2,
            pulseSpeed: 0.0014 + Math.random() * 0.0008,
            mergeCooldown: 4.5,
            coalescenceTimer: 0,
            partnerId: null,
            scaleX: 1,
            scaleY: 1,
            rotation: angle,
            burstFlash: 0.8,
            opacityFactor: 1,
            age: 0,
            state: "floating",
          });
        }
      }

      // 2. Physics & Fluid Drag Updates
      const deadIndices: number[] = [];

      for (let i = 0; i < pockets.length; i++) {
        const p = pockets[i];
        p.age += dt;

        // Smooth radius interpolation towards target
        p.radius += (p.targetRadius - p.radius) * (dt * 2.5);
        p.pulsePhase += p.pulseSpeed * dt * 60;
        p.mergeCooldown = Math.max(0, p.mergeCooldown - dt);
        p.burstFlash = Math.max(0, p.burstFlash - dt * 1.5);

        // State transitions for lifecycle
        if (p.state === "emerging") {
          p.opacityFactor = Math.min(1, p.opacityFactor + dt * 0.35);
          if (p.opacityFactor >= 0.98 && p.y < height - p.radius * 0.3) {
            p.state = "floating";
          }
        } else if (p.state === "floating") {
          // Check for upper boundary dissolution on mature pockets
          if (p.age > 16 && p.y < p.radius * 0.5) {
            p.state = "dissolving";
          }
        } else if (p.state === "dissolving") {
          p.opacityFactor = Math.max(0, p.opacityFactor - dt * 0.3);
          if (Math.random() < 0.25) {
            spawnFleck(
              p.x + (Math.random() - 0.5) * p.radius * 0.6,
              p.y + (Math.random() - 0.5) * p.radius * 0.6,
              (Math.random() - 0.5) * 0.4,
              -0.3 - Math.random() * 0.3,
              p.r,
              p.g,
              p.b,
              1.8 + Math.random() * 2.0,
              2.5,
              0.4
            );
          }
          if (p.opacityFactor <= 0.02) {
            deadIndices.push(i);
            continue;
          }
        }

        // Fluid buoyancy & laminar harmonic currents
        const currentX = Math.sin(currentTime * 0.00035 + p.id * 1.6) * 0.016;
        const buoyancyY = Math.cos(currentTime * 0.00028 + p.id * 2.2) * 0.014 - 0.004;

        p.vx = (p.vx + currentX) * 0.985;
        p.vy = (p.vy + buoyancyY) * 0.985;

        // Pointer fluid wake deflection
        if (ptr.active) {
          const dx = p.x - ptr.x;
          const dy = p.y - ptr.y;
          const dist = Math.hypot(dx, dy);
          const pushRadius = p.radius + 140;

          if (dist < pushRadius && dist > 1) {
            const force = (1 - dist / pushRadius) * 0.035;
            p.vx += (dx / dist) * force + ptr.vx * 0.008;
            p.vy += (dy / dist) * force + ptr.vy * 0.008;
          }
        }

        // Apply velocities
        p.x += p.vx * dt * 60;
        p.y += p.vy * dt * 60;

        // Shed subtle viscous wake flecks in slipstream
        if (p.state === "floating" && Math.random() < 0.06) {
          spawnFleck(
            p.x + (Math.random() - 0.5) * p.radius * 0.4,
            p.y + p.radius * 0.45,
            p.vx * 0.3 + (Math.random() - 0.5) * 0.15,
            p.vy * 0.2 - 0.12,
            p.r,
            p.g,
            p.b,
            1.5 + Math.random() * 1.8,
            2.8,
            0.35 * p.opacityFactor
          );
        }

        // Soft elastic screen boundaries (unless emerging from bottom or dissolving at top)
        const pad = p.radius * 0.6;
        if (p.x < pad) p.vx += (pad - p.x) * 0.008;
        if (p.x > width - pad) p.vx -= (p.x - (width - pad)) * 0.008;

        if (p.state !== "dissolving" && p.y < pad) {
          p.vy += (pad - p.y) * 0.008;
        }
        if (p.state !== "emerging" && p.y > height - pad) {
          p.vy -= (p.y - (height - pad)) * 0.008;
        }

        // Reset scale toward resting spherical form
        p.scaleX += (1 - p.scaleX) * (dt * 3.5);
        p.scaleY += (1 - p.scaleY) * (dt * 3.5);
      }

      // Remove dissolved pockets
      if (deadIndices.length > 0) {
        for (let k = deadIndices.length - 1; k >= 0; k--) {
          pockets.splice(deadIndices[k], 1);
        }
      }

      // 3. Collision, Soft Elastic Deformation & Coalescence (Merging)
      // Paused during active wheel/touch scroll bursts to guarantee pure 60fps main thread fluidity
      const isActivelyScrolling = performance.now() - lastScrollTime < 160;
      const mergedIndices: number[] = [];

      if (!isActivelyScrolling) {
        for (let i = 0; i < pockets.length; i++) {
        for (let j = i + 1; j < pockets.length; j++) {
          const pA = pockets[i];
          const pB = pockets[j];
          if (mergedIndices.includes(i) || mergedIndices.includes(j)) continue;

          const dx = pB.x - pA.x;
          const dy = pB.y - pA.y;
          const dist = Math.hypot(dx, dy);
          const contactDist = pA.radius + pB.radius;

          if (dist < contactDist && dist > 0.001) {
            const overlap = contactDist - dist;
            const nx = dx / dist;
            const ny = dy / dist;

            // Fluid squish: deform perpendicular to collision axis
            const deformAmount = Math.min(0.22, (overlap / contactDist) * 0.4);
            pA.scaleX = 1 - deformAmount * 0.6;
            pA.scaleY = 1 + deformAmount * 0.4;
            pA.rotation = Math.atan2(ny, nx);

            pB.scaleX = 1 - deformAmount * 0.6;
            pB.scaleY = 1 + deformAmount * 0.4;
            pB.rotation = Math.atan2(ny, nx);

            // Coalescence merging condition
            const canMerge =
              pockets.length > minPockets &&
              pA.state === "floating" &&
              pB.state === "floating" &&
              pA.mergeCooldown <= 0 &&
              pB.mergeCooldown <= 0 &&
              pA.radius + pB.radius < baseRadiusRange.max * 1.45;

            if (canMerge) {
              if (pA.partnerId === pB.id) {
                pA.coalescenceTimer += dt;
              } else {
                pA.partnerId = pB.id;
                pA.coalescenceTimer = 0;
              }

              // After 1.0s of sustained liquid bridge contact, merge into single larger bubble
              if (pA.coalescenceTimer > 1.0) {
                pA.targetRadius = Math.min(
                  baseRadiusRange.max * 1.35,
                  Math.sqrt(pA.radius * pA.radius + pB.radius * pB.radius) * 0.94
                );
                pA.mass = (pA.targetRadius * pA.targetRadius) / 1000;
                pA.vx = (pA.vx * pA.mass + pB.vx * pB.mass) / (pA.mass + pB.mass);
                pA.vy = (pA.vy * pA.mass + pB.vy * pB.mass) / (pA.mass + pB.mass);

                // Blend colors
                pA.r = Math.round((pA.r + pB.r) / 2);
                pA.g = Math.round((pA.g + pB.g) / 2);
                pA.b = Math.round((pA.b + pB.b) / 2);

                pA.burstFlash = 1.0;
                pA.mergeCooldown = 4.0;
                pA.coalescenceTimer = 0;
                pA.partnerId = null;

                // Luminous fusion fleck burst
                for (let k = 0; k < 6; k++) {
                  const burstAngle = (Math.PI * 2 * k) / 6 + (Math.random() - 0.5) * 0.3;
                  const speed = 0.4 + Math.random() * 0.6;
                  spawnFleck(
                    pA.x,
                    pA.y,
                    Math.cos(burstAngle) * speed,
                    Math.sin(burstAngle) * speed,
                    pA.r,
                    pA.g,
                    pA.b,
                    2.0 + Math.random() * 1.8,
                    2.2,
                    0.5
                  );
                }

                mergedIndices.push(j);
                continue;
              }
            } else {
              pA.partnerId = null;
              pA.coalescenceTimer = 0;
            }

            // Elastic surface repulsion pushes them gently apart
            const repulseForce = overlap * 0.015;
            pA.vx -= nx * (repulseForce / pA.mass);
            pA.vy -= ny * (repulseForce / pA.mass);
            pB.vx += nx * (repulseForce / pB.mass);
            pB.vy += ny * (repulseForce / pB.mass);
          } else {
            if (pA.partnerId === pB.id) {
              pA.partnerId = null;
              pA.coalescenceTimer = 0;
            }
          }
        }
      }
      }

      // Remove merged pockets
      if (mergedIndices.length > 0) {
        for (let k = mergedIndices.length - 1; k >= 0; k--) {
          pockets.splice(mergedIndices[k], 1);
        }
      }

      // 4. Large Bubble Mitosis (Split oversized bubbles to maintain equilibrium)
      if (pockets.length < maxPockets) {
        for (let i = 0; i < pockets.length; i++) {
          const p = pockets[i];
          if (p.radius > baseRadiusRange.max * 1.25 && p.mergeCooldown <= 0 && p.state === "floating") {
            const daughterR = p.radius * 0.52;
            p.targetRadius = Math.sqrt(p.radius * p.radius - daughterR * daughterR);
            p.mass = (p.targetRadius * p.targetRadius) / 1000;
            p.mergeCooldown = 5.0;
            p.burstFlash = 0.7;

            const splitAngle = Math.random() * Math.PI * 2;
            const pal = APPROVED_PALETTES[(p.id + 1) % APPROVED_PALETTES.length];

            pockets.push({
              id: nextId++,
              x: p.x + Math.cos(splitAngle) * (p.radius * 0.45),
              y: p.y + Math.sin(splitAngle) * (p.radius * 0.45),
              vx: p.vx + Math.cos(splitAngle) * 0.55,
              vy: p.vy + Math.sin(splitAngle) * 0.55,
              radius: daughterR * 0.75,
              targetRadius: daughterR,
              r: pal.r,
              g: pal.g,
              b: pal.b,
              alpha: pal.alpha,
              baseAlpha: pal.alpha,
              mass: (daughterR * daughterR) / 1000,
              pulsePhase: Math.random() * Math.PI * 2,
              pulseSpeed: 0.0013 + Math.random() * 0.0007,
              mergeCooldown: 4.0,
              coalescenceTimer: 0,
              partnerId: null,
              scaleX: 1,
              scaleY: 1,
              rotation: splitAngle,
              burstFlash: 0.75,
              opacityFactor: 1,
              age: 0,
              state: "floating",
            });
            break;
          }
        }
      }

      // 5. Update Flecks
      for (let i = flecks.length - 1; i >= 0; i--) {
        const f = flecks[i];
        f.life += dt;
        if (f.life >= f.maxLife) {
          flecks.splice(i, 1);
          continue;
        }
        f.x += f.vx * dt * 60;
        f.y += f.vy * dt * 60;
        f.vx *= 0.98;
        f.vy *= 0.98;
      }

      // 6. Composite Render (Clear and Set Screen Blend Mode)
      // At scrollY = 0, screen stays pure void space with only distant twinkling stars;
      // fluid air pockets fade in smoothly as the user starts scrolling.
      const currentP = historyProgressRef?.current ?? 0;
      const nebulaReveal = prefersReducedMotion
        ? 1
        : Math.min(1, Math.max(0, (currentP - 0.004) / 0.045));

      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = "screen";

      if (nebulaReveal > 0.01) {
        ctx.save();
        ctx.globalAlpha = nebulaReveal;

        // Render Soft Luminous Confluence Blooms First (Between In-Contact Air Pockets)
        for (let i = 0; i < pockets.length; i++) {
          for (let j = i + 1; j < pockets.length; j++) {
            const pA = pockets[i];
            const pB = pockets[j];
            const pulseA = 1 + Math.sin(pA.pulsePhase) * 0.06;
            const pulseB = 1 + Math.sin(pB.pulsePhase) * 0.06;
            renderLuminousConfluence(pA, pB, pA.radius * pulseA, pB.radius * pulseB);
          }
        }

        // Render Fluid Air Pockets (Soft Volumetric Bioluminescent Auras via Cached Gradient Sprites)
        for (let i = 0; i < pockets.length; i++) {
          const p = pockets[i];
          const pulse = 1 + Math.sin(p.pulsePhase) * 0.06;
          const currentR = Math.max(10, p.radius * pulse);
          const peakAlpha = Math.min(0.38, (p.alpha + p.burstFlash * 0.20) * p.opacityFactor);
          const pocketSprite = getGlowSprite(p.r, p.g, p.b, "pocket");

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.scale(p.scaleX, p.scaleY);
          ctx.globalAlpha = nebulaReveal * peakAlpha;
          ctx.drawImage(pocketSprite, -currentR, -currentR, currentR * 2, currentR * 2);

          // Delicate luminous core on fusion / split flash
          if (p.burstFlash > 0.05) {
            const coreR = currentR * 0.35;
            const coreSprite = getGlowSprite(255, 248, 235, "core");
            ctx.globalAlpha = nebulaReveal * p.burstFlash * 0.35 * p.opacityFactor;
            ctx.drawImage(coreSprite, -coreR, -coreR, coreR * 2, coreR * 2);
          }

          ctx.restore();
        }

        // Render Slipstream Flecks
        for (let i = 0; i < flecks.length; i++) {
          const f = flecks[i];
          const fleckProgress = f.life / f.maxLife;
          const currentAlpha = f.maxAlpha * (1 - fleckProgress);
          ctx.fillStyle = `rgba(${f.r}, ${f.g}, ${f.b}, ${currentAlpha})`;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.radius * (1 - fleckProgress * 0.3), 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      // 6b. Render Local Pointer Illumination & Click/Tap Ripples (Cached Sprite + Fixed Ring Buffer)
      if (smoothPtr.glowAlpha > 0.01) {
        const ptrGlowR = 135 * SCALE;
        const ptrSprite = getGlowSprite(21, 149, 208, "pointer");
        ctx.save();
        ctx.globalAlpha = 0.11 * smoothPtr.glowAlpha;
        ctx.drawImage(
          ptrSprite,
          smoothPtr.x - ptrGlowR,
          smoothPtr.y - ptrGlowR,
          ptrGlowR * 2,
          ptrGlowR * 2
        );
        ctx.restore();
      }

      for (let i = 0; i < MAX_RIPPLES; i++) {
        const rip = ripples[i];
        if (!rip.active) continue;
        rip.age += dt;
        if (rip.age >= rip.maxAge) {
          rip.active = false;
          continue;
        }
        const t = rip.age / rip.maxAge;
        const easeOut = 1 - Math.pow(1 - t, 2.2);
        rip.radius = (6 * SCALE) + (rip.maxRadius - 6 * SCALE) * easeOut;
        const ripAlpha = Math.pow(1 - t, 1.8) * 0.28;
        ctx.strokeStyle = `rgba(${rip.r}, ${rip.g}, ${rip.b}, ${ripAlpha.toFixed(3)})`;
        ctx.lineWidth = Math.max(0.75, 1.4 * visualScale * (1 - t * 0.5));
        ctx.beginPath();
        ctx.arc(rip.x, rip.y, rip.radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 7. Update & Render Celestial Micro-Dust Motes (Organic Suspended Particle Field)
      const ptrMoteRadius = 160 * SCALE;
      const ptrMoteRadiusSq = ptrMoteRadius * ptrMoteRadius;
      const focusBandY = height * (0.18 + 0.64 * ((currentP * 6) % 1));

      for (let i = 0; i < celestialMotes.length; i++) {
        const m = celestialMotes[i];
        m.phase += dt * m.speed * 1.2;
        // Gentle upward drift with harmonic lateral wave + damped velocity impulse
        m.y -= dt * 12 * m.speed - m.vy * dt * 60;
        m.x += Math.sin(m.phase) * (dt * 7) + m.vx * dt * 60;
        m.vx *= 0.92;
        m.vy *= 0.92;

        // Subtle pointer swirl, displacement, and local illumination
        let pointerLum = 0;
        if (smoothPtr.active && smoothPtr.glowAlpha > 0.02) {
          const pdx = m.x - smoothPtr.x;
          const pdy = m.y - smoothPtr.y;
          const pdistSq = pdx * pdx + pdy * pdy;
          if (pdistSq < ptrMoteRadiusSq && pdistSq > 1) {
            const pdist = Math.sqrt(pdistSq);
            const falloff = 1 - pdist / ptrMoteRadius;
            pointerLum = falloff * smoothPtr.glowAlpha;
            const push = falloff * dt * 28;
            const swirl = falloff * dt * 18;
            m.x += ((pdx / pdist) * push) + ((-pdy / pdist) * swirl);
            m.y += ((pdy / pdist) * push) + ((pdx / pdist) * swirl);
          }
        }

        // Screen wrap-around with randomized reinjection
        if (m.y < -10) {
          m.y = height + 10;
          m.x = Math.random() * width;
        }
        if (m.x < -10) m.x = width + 10;
        if (m.x > width + 10) m.x = -10;

        // Continuous narrative spark proximity luminescence along the thread
        const distY = Math.abs(m.y - focusBandY);
        const goldLum =
          currentP > 0.02 && distY < height * 0.22
            ? (1 - distY / (height * 0.22)) * 0.65
            : 0;

        const flicker = Math.sin(m.phase * 1.8) * 0.32 + 0.68;
        const alpha = Math.max(
          0.06,
          Math.min(0.82, m.baseAlpha * flicker + goldLum * 0.16 + pointerLum * 0.28)
        );

        if (pointerLum > 0.18) {
          ctx.fillStyle = i % 3 === 0 ? `rgba(237, 36, 122, ${alpha})` : `rgba(56, 189, 248, ${alpha})`;
        } else if (goldLum > 0.1) {
          ctx.fillStyle = `rgba(244, 199, 121, ${alpha})`;
        } else {
          ctx.fillStyle = `rgba(${m.r}, ${m.g}, ${m.b}, ${alpha})`;
        }
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.radius * (1 + pointerLum * 0.35), 0, Math.PI * 2);
        ctx.fill();
      }

      animFrame = requestAnimationFrame(loop);
    };

    animFrame = requestAnimationFrame(loop);

    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            if (canvas.width === 0 || canvas.height === 0) {
              handleResize();
            }
          })
        : null;
    ro?.observe(canvas);

    return () => {
      cancelAnimationFrame(animFrame);
      ro?.disconnect();
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("mouseleave", handlePointerLeave);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [prefersReducedMotion, historyProgressRef]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="living-fluid-canvas"
      className="absolute inset-0 h-full w-full pointer-events-none"
      style={{
        willChange: "transform",
        transform: "translate3d(0,0,0)",
      }}
      aria-hidden="true"
    />
  );
};
