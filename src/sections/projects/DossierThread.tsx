"use client";

import { useEffect, useRef } from "react";

export default function DossierThread() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const light = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = canvas.current;
    const spill = light.current;
    const root = element?.parentElement;
    if (!element || !spill || !root) return;
    const context = element.getContext("2d");
    if (!context) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let width = 0, height = 0;
    let threadColor: CanvasGradient;
    // Cache the light once; scrolling only moves and composites this sprite.
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 384;
    const glow = sprite.getContext("2d")!;
    const halo = glow.createRadialGradient(192, 192, 0, 192, 192, 192);
    halo.addColorStop(0, "#e6bfe475"); halo.addColorStop(0.12, "#1595d04a"); halo.addColorStop(0.48, "#1595d014"); halo.addColorStop(1, "#1595d000");
    glow.fillStyle = halo; glow.fillRect(0, 0, 384, 384);
    function draw() {
      frame = 0;
      if (!context || motion.matches) { context?.clearRect(0, 0, width, height); spill!.style.opacity = "0"; return; }
      const rect = root!.getBoundingClientRect();
      const start = rect.top + scrollY + 120;
      const end = rect.bottom + scrollY - 70;
      const tip = Math.max(start, Math.min(end, scrollY + height * 0.46));
      const xAt = (y: number) => width * (0.5 + 0.34 * Math.sin((y - start) / 470 - 0.8));
      const tipX = xAt(tip), tipY = tip - scrollY;
      context.clearRect(0, 0, width, height);
      const from = Math.max(start, scrollY - 80), to = Math.min(end, scrollY + height + 80);
      const path = (first: number, last: number, offset: number) => {
        context.beginPath();
        for (let y = first; y <= last; y += 5) {
          const x = xAt(y) + offset * Math.sin((y - start) / 32);
          if (y === first) context.moveTo(x, y - scrollY); else context.lineTo(x, y - scrollY);
        }
      };
      context.lineCap = "round";
      path(from, to, 0); context.strokeStyle = "#55799b24"; context.lineWidth = 1; context.stroke();
      if (tip >= from) {
        const last = Math.min(tip, to);
        path(from, last, 4); context.strokeStyle = "#1595d086"; context.lineWidth = 1.5; context.stroke();
        path(from, last, -4); context.strokeStyle = "#ed247a66"; context.lineWidth = 1; context.stroke();
        const trail = Math.max(from, tip - 150);
        path(trail, last, 0); context.strokeStyle = threadColor; context.lineWidth = 2; context.stroke();
      }
      context.drawImage(sprite, tipX - 192, tipY - 192);
      context.beginPath(); context.arc(tipX, tipY, 3, 0, Math.PI * 2); context.fillStyle = "#fff1cb"; context.fill();
      context.beginPath(); context.arc(tipX, tipY, 7, 0, Math.PI * 2); context.strokeStyle = "#f3cbd180"; context.lineWidth = 1; context.stroke();
      spill!.style.opacity = "1";
      spill!.style.transform = `translate3d(${tipX - 190}px,${tipY - 190}px,0)`;
      element!.dataset.progress = String(Math.max(0, Math.min(1, (tip - start) / Math.max(1, end - start))));
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(draw); };
    const resize = () => {
      width = innerWidth; height = innerHeight;
      const ratio = Math.min(devicePixelRatio, 1.5);
      element.width = Math.round(width * ratio); element.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      threadColor = context.createLinearGradient(0, height * 0.46 - 150, 0, height * 0.46);
      threadColor.addColorStop(0, "#1595d000"); threadColor.addColorStop(0.65, "#7ecff4aa"); threadColor.addColorStop(1, "#fff0cddd");
      schedule();
    };
    resize();
    const observer = new ResizeObserver(resize); observer.observe(root);
    addEventListener("scroll", schedule, { passive: true }); addEventListener("resize", resize);
    motion.addEventListener("change", schedule);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); removeEventListener("scroll", schedule); removeEventListener("resize", resize); motion.removeEventListener("change", schedule); };
  }, []);
  return <><canvas ref={canvas} className="dossier-thread" aria-hidden="true" data-testid="dossier-thread"/><div ref={light} className="dossier-thread-light" aria-hidden="true"/></>;
}
